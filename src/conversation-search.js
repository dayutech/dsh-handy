/**
 * Current-Session conversation search (Ctrl/Cmd+F) with message-level results
 * and turn navigation through DSH's native turn navigator.
 */
import {
  h,
  createPortal,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "./runtime.js";
import { fmt } from "./i18n.js";
import { currentSessionId, readEntries } from "./session.js";
import {
  collectSearchableMessages,
  searchMessages,
} from "./search-model.js";

const HIGHLIGHT_NAME = "handy-conversation-search";
const HIT_CLASS = "hy-search-hit";
const PANEL_WIDTH = 430;
/** Editable shortcut command id visible in DSH Settings → Shortcuts. */
const SEARCH_SHORTCUT_ID = "handy.conversationSearch";

const INITIAL_SEARCH = Object.freeze({
  open: false,
  sessionId: undefined,
  query: "",
  activeIndex: 0,
  results: [],
  totalMatches: 0,
  searched: false,
  loading: false,
  historyError: false,
  focusToken: 0,
});
let searchState = INITIAL_SEARCH;
const searchListeners = new Set();
const searchOpeners = new Map();

function getSearchState() {
  return searchState;
}
function subscribeSearch(listener) {
  searchListeners.add(listener);
  return () => searchListeners.delete(listener);
}
function setSearchState(patch) {
  searchState = { ...searchState, ...patch };
  for (const listener of [...searchListeners]) {
    try {
      listener();
    } catch {
      // A broken subscriber must not stop the search state update.
    }
  }
}
function openConversationSearch(sessionId) {
  if (typeof sessionId !== "string" || sessionId === "") return;
  const fromState = searchState;
  const sameSession = fromState.sessionId === sessionId;
  setSearchState({
    open: true,
    sessionId,
    query: sameSession ? fromState.query : "",
    activeIndex: sameSession ? fromState.activeIndex : 0,
    results: sameSession ? fromState.results : [],
    totalMatches: sameSession ? fromState.totalMatches : 0,
    searched: sameSession ? fromState.searched : false,
    loading: false,
    historyError: false,
    focusToken: (fromState.focusToken ?? 0) + 1,
  });
}
function closeConversationSearch() {
  if (!searchState.open) return;
  activeJump += 1;
  clearSearchTarget();
  setSearchState({ open: false, loading: false });
}

let activeJump = 0;
let targetTimer = null;

function clearSearchTarget() {
  if (typeof document !== "undefined") {
    for (const node of document.querySelectorAll(`.${HIT_CLASS}`)) {
      node.classList.remove(HIT_CLASS);
    }
  }
  if (targetTimer !== null) {
    globalThis.clearTimeout?.(targetTimer);
    targetTimer = null;
  }
  try {
    globalThis.CSS?.highlights?.delete?.(HIGHLIGHT_NAME);
  } catch {
    // The Custom Highlight API is optional.
  }
}

function delay(ms) {
  return new Promise((resolve) => globalThis.setTimeout(resolve, ms));
}

function normalizeText(text) {
  return String(text ?? "").replace(/\s+/g, " ").trim();
}

function messageVisible(element) {
  if (element === null || !element.isConnected) return false;
  if (element.closest("[hidden]") !== null) return false;
  try {
    if (element.getClientRects().length === 0) return false;
    return window.getComputedStyle(element).visibility !== "hidden";
  } catch {
    return true;
  }
}

function findTurnNavButton(turn) {
  if (typeof document === "undefined") return null;
  for (const button of document.querySelectorAll("nav button[data-index]")) {
    const label = button.getAttribute("aria-label") ?? "";
    const numbers = label.match(/\d+/g) ?? [];
    if (numbers.some((number) => Number(number) === turn)) return button;
  }
  return null;
}

function messageElements(turn, role) {
  const all =
    role === "user"
      ? [
          ...document.querySelectorAll(
            `[data-chat-turn="${turn}"][data-chat-flow-kind="user"], [data-chat-turn="${turn}"][data-chat-flow-kind="steering"]`,
          ),
        ]
      : [
          ...document.querySelectorAll(
            `[data-chat-turn="${turn}"][data-chat-flow-kind="assistant-step"]`,
          ),
        ];
  if (role === "user") return all;
  // Reasoning nodes are explicitly separate flow parts. Searchable assistant
  // text lives in the response part (or an ungrouped assistant node).
  return all.filter((node) => {
    const part = node.getAttribute("data-chat-group-part");
    return part === null || part === "" || part === "response";
  });
}

function chooseMessageElement(turn, role, text, query) {
  const candidates = messageElements(turn, role);
  if (candidates.length === 0) return null;
  const needle = normalizeText(query).toLocaleLowerCase();
  const sample = normalizeText(text).toLocaleLowerCase().slice(0, 80);
  let best = candidates[0];
  let bestScore = -1;
  for (const node of candidates) {
    const rendered = normalizeText(node.textContent).toLocaleLowerCase();
    let score = 0;
    if (needle !== "" && rendered.includes(needle)) score += 6;
    if (sample !== "" && rendered.includes(sample)) score += 3;
    if (messageVisible(node)) score += 1;
    if (role === "assistant" && node.getAttribute("data-chat-group-part") === "response") score += 1;
    if (score > bestScore) {
      best = node;
      bestScore = score;
    }
  }
  return best;
}

async function revealMessage(element, token) {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    if (token !== activeJump) return false;
    if (messageVisible(element)) return true;
    const hidden = [];
    let node = element;
    while (node !== null && node !== document.body) {
      if (node.hasAttribute?.("hidden")) hidden.push(node);
      node = node.parentElement;
    }
    for (const ancestor of hidden) {
      try {
        ancestor.dispatchEvent(new Event("beforematch", { bubbles: true }));
      } catch {
        // The hidden attribute may be removed by the next render.
      }
    }
    const group = element.closest("[data-chat-group-key]");
    if (group !== null) {
      const collapsed = group.querySelector('button[aria-expanded="false"]');
      collapsed?.click?.();
    }
    await delay(80);
  }
  return messageVisible(element);
}

function applyTextHighlight(element, query) {
  const registry = globalThis.CSS?.highlights;
  const HighlightCtor = globalThis.Highlight;
  if (registry === undefined || typeof HighlightCtor !== "function") return;
  const needle = normalizeText(query).toLocaleLowerCase();
  if (needle === "") return;
  const walker = document.createTreeWalker(element, 4);
  const ranges = [];
  let node = walker.nextNode();
  while (node !== null) {
    const parent = node.parentElement;
    const excluded =
      parent !== null &&
      parent.closest(
        '[data-chat-group-part="reasoning"], [data-turn-process-inline], [data-turn-process-hidden], [aria-hidden="true"]',
      ) !== null;
    if (!excluded) {
      const text = node.nodeValue ?? "";
      const lower = text.toLocaleLowerCase();
      let from = 0;
      for (;;) {
        const index = lower.indexOf(needle, from);
        if (index < 0) break;
        const range = document.createRange();
        range.setStart(node, index);
        range.setEnd(node, index + query.trim().length);
        ranges.push(range);
        from = index + Math.max(1, needle.length);
      }
    }
    node = walker.nextNode();
  }
  try {
    if (ranges.length > 0) {
      registry.set(HIGHLIGHT_NAME, new HighlightCtor(...ranges));
    }
  } catch {
    // Keep the row highlight when the browser has no usable range highlight.
  }
}

function markMessage(element, query, token) {
  if (token !== activeJump) return;
  element.scrollIntoView({ block: "center", behavior: "smooth" });
  for (const old of document.querySelectorAll(`.${HIT_CLASS}`)) {
    old.classList.remove(HIT_CLASS);
  }
  element.classList.add(HIT_CLASS);
  applyTextHighlight(element, query);
  if (targetTimer !== null) globalThis.clearTimeout(targetTimer);
  targetTimer = globalThis.setTimeout(() => {
    targetTimer = null;
    element.classList.remove(HIT_CLASS);
    try {
      globalThis.CSS?.highlights?.delete?.(HIGHLIGHT_NAME);
    } catch {
      // Ignore unsupported highlight cleanup.
    }
  }, 3200);
}

async function jumpToResult(result, query) {
  const token = ++activeJump;
  clearSearchTarget();
  try {
    const navButton = findTurnNavButton(result.turn);
    if (navButton !== null) navButton.click();
  } catch {
    // Fall back to finding the mounted row directly below.
  }
  const deadline = Date.now() + 8000;
  let element = null;
  while (token === activeJump && Date.now() < deadline) {
    element = chooseMessageElement(
      result.turn,
      result.role,
      result.text,
      query,
    );
    if (element !== null) {
      const visible = await revealMessage(element, token);
      if (token !== activeJump) return;
      if (visible) {
        markMessage(element, query, token);
        return;
      }
    }
    await delay(90);
  }
  if (token !== activeJump || element === null) return;
  markMessage(element, query, token);
}

let cachedMessages = { entries: null, messages: [] };

function messagesFor(entries) {
  const list = entries ?? [];
  if (cachedMessages.entries === list) return cachedMessages.messages;
  const messages = collectSearchableMessages(list);
  cachedMessages = { entries: list, messages };
  return messages;
}

function visibleSearchTrigger() {
  if (typeof document === "undefined") return null;
  for (const element of document.querySelectorAll(".hy-search-trigger")) {
    if (
      typeof element.getClientRects === "function" &&
      element.getClientRects().length === 0
    )
      continue;
    return element;
  }
  return null;
}

function panelPlacement(trigger) {
  const viewportWidth = globalThis.innerWidth ?? 1200;
  const viewportHeight = globalThis.innerHeight ?? 800;
  const width = Math.min(
    PANEL_WIDTH,
    Math.max(280, viewportWidth - 24),
  );
  const rect = trigger?.getBoundingClientRect?.();
  if (rect !== undefined && rect.width > 0 && rect.height > 0) {
    const left = Math.min(
      Math.max(12, rect.right - width),
      Math.max(12, viewportWidth - width - 12),
    );
    const top = Math.min(
      Math.max(12, rect.bottom + 8),
      Math.max(12, viewportHeight - 150),
    );
    return { left, top, width };
  }
  return {
    left: Math.max(12, viewportWidth - width - 18),
    top: 64,
    width,
  };
}

function chatViewVisible() {
  if (typeof document === "undefined") return false;
  const candidates = document.querySelectorAll(
    "[data-conversation-overscroll], [data-chat-flow]",
  );
  for (const element of candidates) {
    if (element.closest?.("[data-step-process-content]")) continue;
    if (
      typeof element.getClientRects === "function" &&
      element.getClientRects().length === 0
    )
      continue;
    try {
      if (window.getComputedStyle(element).visibility === "hidden") continue;
    } catch {
      // Keep going with the geometry check.
    }
    return true;
  }
  return false;
}

function visibleTriggerSessionId(ctx) {
  for (const entry of searchOpeners.values()) {
    const trigger = entry.getTrigger?.();
    if (
      trigger !== null &&
      trigger !== undefined &&
      (typeof trigger.getClientRects !== "function" ||
        trigger.getClientRects().length > 0)
    ) {
      const id = entry.getSessionId?.();
      if (typeof id === "string" && id !== "") return id;
    }
  }
  return currentSessionId(ctx.get("sessions")?.list?.getSnapshot?.());
}

function SearchIcon() {
  return h(
    "svg",
    {
      width: 14,
      height: 14,
      viewBox: "0 0 16 16",
      fill: "none",
      "aria-hidden": "true",
    },
    h("circle", {
      cx: 7,
      cy: 7,
      r: 4.5,
      stroke: "currentColor",
      strokeWidth: 1.4,
    }),
    h("path", {
      d: "m10.5 10.5 3.2 3.2",
      stroke: "currentColor",
      strokeWidth: 1.4,
      strokeLinecap: "round",
    }),
  );
}

function ArrowIcon({ up }) {
  return h(
    "svg",
    {
      width: 13,
      height: 13,
      viewBox: "0 0 16 16",
      fill: "none",
      "aria-hidden": "true",
    },
    h("path", {
      d: up ? "m3.5 10 4.5-4.5L12.5 10" : "m3.5 6 4.5 4.5L12.5 6",
      stroke: "currentColor",
      strokeWidth: 1.5,
      strokeLinecap: "round",
      strokeLinejoin: "round",
    }),
  );
}

function CloseIcon() {
  return h(
    "svg",
    {
      width: 13,
      height: 13,
      viewBox: "0 0 16 16",
      fill: "none",
      "aria-hidden": "true",
    },
    h("path", {
      d: "m4 4 8 8m0-8-8 8",
      stroke: "currentColor",
      strokeWidth: 1.5,
      strokeLinecap: "round",
    }),
  );
}

/**
 * Register the conversation-search command with DSH's shortcut service so it
 * appears in Settings → Shortcuts and follows the user's keybinding edits.
 *
 * Desktop defaults use Ctrl+F (⌘F on macOS). Web profiles stay unbound by
 * default because DSH rejects single-modifier browser shortcuts such as
 * Ctrl+F as editable web bindings; users can assign an allowed combination
 * in the shortcut settings or use the header search button.
 * @param ctx - plugin client context.
 * @param t - plugin localized translator.
 * @returns injection disposer.
 */
function installConversationSearch(ctx, t) {
  return ctx.inject(["shortcuts"], (shortcutCtx) => {
    shortcutCtx.effect(() => {
      const shortcuts = shortcutCtx.get("shortcuts");
      if (typeof shortcuts?.register !== "function") return () => {};
      try {
        return shortcuts.register({
          id: SEARCH_SHORTCUT_ID,
          label: () => t("search.shortcutLabel"),
          aliases: [
            "搜索当前会话",
            "搜索消息",
            "search messages",
            "find in conversation",
            "conversation search",
          ],
          defaults: {
            "desktop:macos": { code: "KeyF", modifiers: ["primary"] },
            "desktop:windows": { code: "KeyF", modifiers: ["primary"] },
            "desktop:linux": { code: "KeyF", modifiers: ["primary"] },
          },
          regions: ["page", "editable"],
          modals: [],
          resolve: (context) => {
            // Keep native browser find for modals, terminals, and the right
            // sidebar (document preview / terminal). Desktop bindings are
            // dispatched with priority, so check the context explicitly.
            if (context?.modal !== null && context?.modal !== undefined)
              return { status: "pass" };
            if (context?.region === "terminal") return { status: "pass" };
            const target = context?.target;
            if (target?.closest?.(".xterm, [data-sidebar-right-session]"))
              return { status: "pass" };
            // Leave the shortcut native outside the chat transcript (notebook).
            if (!chatViewVisible()) return { status: "pass" };
            const sessionId = visibleTriggerSessionId(ctx);
            if (typeof sessionId !== "string" || sessionId === "")
              return { status: "pass" };
            return {
              status: "handled",
              run: () => openConversationSearch(sessionId),
            };
          },
        });
      } catch (error) {
        console.warn("dsh-handy: search shortcut registration failed", error);
        return () => {};
      }
    }, "dsh-handy: conversation search shortcut");
  });
}

/**
 * Header search trigger and the floating search panel (portaled to body).
 * @param props - session id, plugin context, and translate function.
 */
function ConversationSearchPanel({ handySearchContext, t }) {
  const search = useSyncExternalStore(
    subscribeSearch,
    getSearchState,
    getSearchState,
  );
  const active = search.open;
  const sessionId = search.sessionId;
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const hasNavigated = useRef(false);
  const [placement, setPlacement] = useState(() => panelPlacement(null));
  const ctx = handySearchContext;

  useEffect(() => {
    hasNavigated.current = false;
  }, [search.query, sessionId]);

  useEffect(() => {
    if (!active) return undefined;
    let cancelled = false;
    const query = search.query.trim();
    if (query === "") {
      return () => {
        cancelled = true;
      };
    }
    const binding = ctx.get("sessions")?.binding?.(sessionId);
    const session = binding?.session;
    const publish = (loading, historyError = false) => {
      if (cancelled) return;
      const current = getSearchState();
      if (
        !current.open ||
        current.sessionId !== sessionId ||
        current.query.trim() !== query
      )
        return;
      const entries = readEntries(ctx, sessionId) ?? [];
      const { results, totalMatches } = searchMessages(
        messagesFor(entries),
        query,
      );
      setSearchState({
        results,
        totalMatches,
        searched: true,
        loading,
        historyError,
        activeIndex:
          results.length === 0
            ? 0
            : Math.min(current.activeIndex, results.length - 1),
      });
    };
    publish(Boolean(session?.getSnapshot?.().hasMore), false);
    let noProgress = 0;
    void (async () => {
      if (session === undefined) {
        publish(false, false);
        return;
      }
      // Let the panel paint and accept keystrokes before paging older history.
      await delay(200);
      if (cancelled) return;
      while (!cancelled) {
        const snapshot = session.getSnapshot?.();
        if (
          snapshot === undefined ||
          snapshot.openState !== "open" ||
          !snapshot.hasMore
        ) {
          publish(false, snapshot?.historyLoadStatus === "error");
          return;
        }
        if (snapshot.historyLoadStatus === "error") {
          publish(false, true);
          return;
        }
        if (snapshot.loadingOlder) {
          await delay(120);
          continue;
        }
        const before = (readEntries(ctx, sessionId) ?? []).length;
        try {
          await session.loadOlder();
        } catch {
          publish(false, true);
          return;
        }
        if (cancelled) return;
        const after = session.getSnapshot?.();
        if (after === undefined) return;
        const error = after.historyLoadStatus === "error";
        const more = !error && after.hasMore;
        publish(more, error);
        if (error || !more) return;
        const now = (readEntries(ctx, sessionId) ?? []).length;
        if (now <= before) {
          noProgress += 1;
          if (noProgress >= 4) return;
          await delay(150);
        } else {
          noProgress = 0;
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [active, sessionId, search.query, ctx]);

  useEffect(() => {
    if (!active) return undefined;
    const input = inputRef.current;
    if (input !== null) {
      input.focus({ preventScroll: true });
      input.select?.();
    }
    return undefined;
  }, [active, search.focusToken]);

  useEffect(() => {
    if (!active) return undefined;
    const update = () => setPlacement(panelPlacement(visibleSearchTrigger()));
    update();
    const trigger = visibleSearchTrigger();
    let observer = null;
    if (typeof ResizeObserver === "function" && trigger !== null) {
      observer = new ResizeObserver(update);
      observer.observe(trigger);
    }
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [active, search.focusToken, search.sessionId]);

  useEffect(() => {
    if (!active) return undefined;
    const row = listRef.current?.querySelector(
      `[data-search-index="${search.activeIndex}"]`,
    );
    row?.scrollIntoView?.({ block: "nearest" });
    return undefined;
  }, [active, search.activeIndex, search.results]);

  useEffect(
    () => () => {
      activeJump += 1;
      clearSearchTarget();
    },
    [],
  );

  const query = search.query;
  const hasQuery = query.trim() !== "";
  let status = "";
  if (hasQuery) {
    if (!search.searched && search.loading) status = t("search.loading");
    else if (search.results.length === 0 && search.searched)
      status = t("search.noResults");
    else if (search.results.length > 0)
      status = fmt(t, "search.position", {
        n: search.activeIndex + 1,
        total: search.results.length,
      });
  }

  const move = (direction) => {
    const current = getSearchState();
    const total = current.results.length;
    if (total === 0) return;
    let index;
    if (!hasNavigated.current) {
      index = direction < 0 ? total - 1 : 0;
      hasNavigated.current = true;
    } else {
      index = (current.activeIndex + direction + total) % total;
    }
    setSearchState({ activeIndex: index });
    void jumpToResult(current.results[index], current.query.trim());
  };
  const select = (index) => {
    const current = getSearchState();
    const result = current.results[index];
    if (result === undefined) return;
    hasNavigated.current = true;
    setSearchState({ activeIndex: index });
    void jumpToResult(result, current.query.trim());
  };

  if (!active || typeof document === "undefined") return null;

  const width = placement.width;
  const left = placement.left;
  const top = placement.top;

  const panel = h(
    "div",
    {
      className: "hy-search-panel",
      "data-handy-search": "true",
      role: "search",
      "aria-label": t("search.title"),
      style: {
        left: `${left}px`,
        top: `${top}px`,
        width: `${width}px`,
      },
    },
    h(
      "div",
      { className: "hy-search-row" },
      h("span", { className: "hy-search-icon" }, h(SearchIcon)),
      h("input", {
        ref: inputRef,
        className: "hy-search-input",
        type: "search",
        value: query,
        placeholder: t("search.placeholder"),
        "aria-label": t("search.placeholder"),
        autoComplete: "off",
        spellCheck: false,
        onChange: (event) => {
          hasNavigated.current = false;
          setSearchState({
            query: event.target.value,
            activeIndex: 0,
            results: [],
            totalMatches: 0,
            searched: false,
            loading: false,
            historyError: false,
          });
        },
        onKeyDown: (event) => {
          if (event.isComposing || event.keyCode === 229) return;
          if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            closeConversationSearch();
            return;
          }
          if (event.key === "Enter") {
            event.preventDefault();
            event.stopPropagation();
            move(event.shiftKey ? -1 : 1);
          }
        },
      }),
      h(
        "span",
        {
          className: "hy-search-status",
          role: "status",
          "aria-live": "polite",
          "data-loading": search.loading ? "true" : "false",
        },
        status,
        search.loading && search.searched
          ? h("span", { className: "hy-search-spinner", "aria-hidden": "true" })
          : null,
      ),
      h(
        "button",
        {
          type: "button",
          className: "hy-search-nav",
          title: t("search.prev"),
          "aria-label": t("search.prev"),
          disabled: search.results.length === 0,
          onMouseDown: (event) => event.preventDefault(),
          onClick: () => move(-1),
        },
        h(ArrowIcon, { up: true }),
      ),
      h(
        "button",
        {
          type: "button",
          className: "hy-search-nav",
          title: t("search.next"),
          "aria-label": t("search.next"),
          disabled: search.results.length === 0,
          onMouseDown: (event) => event.preventDefault(),
          onClick: () => move(1),
        },
        h(ArrowIcon, { up: false }),
      ),
      h(
        "button",
        {
          type: "button",
          className: "hy-search-nav hy-search-close",
          title: t("search.close"),
          "aria-label": t("search.close"),
          onMouseDown: (event) => event.preventDefault(),
          onClick: () => closeConversationSearch(),
        },
        h(CloseIcon),
      ),
    ),
    hasQuery && search.results.length > 0
      ? h(
          "div",
          {
            ref: listRef,
            className: "hy-search-results",
            role: "listbox",
            "aria-label": t("search.results"),
          },
          search.results.map((result, index) =>
            h(
              "button",
              {
                key: result.id,
                type: "button",
                className: "hy-search-result",
                role: "option",
                "aria-selected": index === search.activeIndex,
                "data-active": index === search.activeIndex ? "true" : "false",
                "data-search-index": index,
                onMouseDown: (event) => event.preventDefault(),
                onClick: () => select(index),
              },
              h(
                "span",
                { className: "hy-search-result-head" },
                h(
                  "span",
                  {
                    className: "hy-search-role",
                    "data-role": result.role,
                  },
                  result.role === "user"
                    ? t("search.user")
                    : t("search.assistant"),
                ),
                h(
                  "span",
                  { className: "hy-search-turn" },
                  fmt(t, "search.turn", { turn: result.turn }),
                ),
                result.matchCount > 1
                  ? h(
                      "span",
                      { className: "hy-search-count" },
                      fmt(t, "search.matches", { n: result.matchCount }),
                    )
                  : null,
              ),
              h(
                "span",
                { className: "hy-search-snippet" },
                result.snippet.before,
                h("mark", null, result.snippet.match),
                result.snippet.after,
              ),
            ),
          ),
        )
      : null,
    h(
      "div",
      { className: "hy-search-foot" },
      h(
        "span",
        { className: "hy-search-hint" },
        hasQuery
          ? t("search.footer")
          : t("search.emptyHint"),
      ),
      search.historyError
        ? h(
            "span",
            { className: "hy-search-warning" },
            t("search.historyError"),
          )
        : search.totalMatches > 0
          ? h(
              "span",
              { className: "hy-search-total" },
              fmt(t, "search.total", { n: search.totalMatches }),
            )
          : null,
    ),
  );

  return typeof createPortal === "function"
    ? createPortal(panel, document.body)
    : panel;
}

/**
 * Current keycap label of the search command from the shortcut catalog.
 * Empty when the command is unbound (for example on Web by default).
 * @param ctx - plugin client context.
 * @returns formatted shortcut keys such as "Ctrl+F" or "⌘F".
 */
function useSearchShortcutKeys(ctx) {
  const subscribeRef = useRef(null);
  if (subscribeRef.current === null) {
    subscribeRef.current = (listener) => {
      const catalog = ctx?.get?.("shortcuts")?.catalog;
      return typeof catalog?.subscribe === "function"
        ? catalog.subscribe(listener)
        : () => {};
    };
  }
  return useSyncExternalStore(
    subscribeRef.current,
    () => {
      const rows = ctx?.get?.("shortcuts")?.catalog?.getSnapshot?.();
      const row = Array.isArray(rows)
        ? rows.find((candidate) => candidate.id === SEARCH_SHORTCUT_ID)
        : undefined;
      return Array.isArray(row?.keys) ? row.keys.join("") : "";
    },
    () => "",
  );
}

/**
 * Compact header trigger. The panel itself lives in `shell.overlay` (see
 * ConversationSearchPanel) so it can open in any session and is positioned
 * next to this button instead of inside the clipped header.
 */
function ConversationSearch({ sessionId, handySearchContext, t }) {
  const search = useSyncExternalStore(
    subscribeSearch,
    getSearchState,
    getSearchState,
  );
  const ctx = handySearchContext;
  const resolvedSessionId =
    typeof sessionId === "string" && sessionId !== ""
      ? sessionId
      : currentSessionId(ctx?.get?.("sessions")?.list?.getSnapshot?.());
  const active = search.open && search.sessionId === resolvedSessionId;
  const triggerRef = useRef(null);
  const tokenRef = useRef(null);
  const shortcutKeys = useSearchShortcutKeys(ctx);
  const triggerLabel =
    shortcutKeys === ""
      ? t("search.trigger")
      : fmt(t, "search.triggerWithKeys", { keys: shortcutKeys });
  if (tokenRef.current === null) tokenRef.current = {};

  useEffect(() => {
    const token = tokenRef.current;
    searchOpeners.set(token, {
      getSessionId: () => resolvedSessionId,
      getTrigger: () => triggerRef.current,
    });
    return () => {
      searchOpeners.delete(token);
    };
  }, [resolvedSessionId]);

  return h(
    "button",
    {
      ref: triggerRef,
      type: "button",
      className: "hy-search-trigger",
      "data-handy-search-trigger": "true",
      title: triggerLabel,
      "aria-label": triggerLabel,
      "aria-expanded": active,
      onClick: () => openConversationSearch(resolvedSessionId),
    },
    h(SearchIcon),
  );
}

export {
  installConversationSearch,
  ConversationSearch,
  ConversationSearchPanel,
  getSearchState,
  openConversationSearch,
  closeConversationSearch,
  jumpToResult,
  SEARCH_SHORTCUT_ID,
};
