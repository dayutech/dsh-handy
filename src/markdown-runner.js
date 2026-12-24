/**
 * Markdown document preview with runnable shell fences.
 *
 * Registered as an extension document implementation for `.md` / `.markdown`
 * (external implementations win over the builtin one). It renders through
 * DSH's own MarkdownText/CodeBlock primitives so styling and highlighting stay
 * identical, and adds a "Run" button to fences whose info string names a
 * supported shell: powershell, pwsh/ps1, cmd/bat, bash/sh/shell/zsh.
 */
import {
  h,
  createPortal,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  primitives,
} from "./runtime.js";
import {
  directoryOfPath,
  reportTerminalError,
  runCodeInTerminal,
  shellFamilyForLang,
} from "./terminal-runner.js";

/** Implementation identity shared by the registry metadata and document slot. */
export const HANDY_MARKDOWN_ID = "dsh-handy.markdown";

const FRONTMATTER =
  /^\uFEFF?---[ \t]*\r?\n(?:([\s\S]*?)\r?\n)??(?:---|\.\.\.)[ \t]*(?:\r?\n|$)/u;

function splitFrontmatter(text) {
  const match = FRONTMATTER.exec(String(text ?? ""));
  if (match === null) return undefined;
  return { source: match[1] ?? "", body: String(text).slice(match[0].length) };
}

function isAbsolutePath(value) {
  return (
    value.startsWith("/") ||
    /^[a-z]:[/\\]/iu.test(value) ||
    value.startsWith("\\\\")
  );
}

function pathPartsOf(value) {
  const trimmed = value.replace(/[/\\]+$/u, "");
  if (trimmed === "") return { directory: "", name: value };
  const cut = Math.max(trimmed.lastIndexOf("/"), trimmed.lastIndexOf("\\")) + 1;
  return { directory: trimmed.slice(0, cut), name: trimmed.slice(cut) };
}

/** Mirror DSH's local Markdown image URL resolution for relative/absolute paths. */
export function localImageUrl(base, documentPath, destination) {
  const suffix = destination.search(/[?#]/u);
  let path;
  try {
    path = decodeURIComponent(suffix === -1 ? destination : destination.slice(0, suffix));
  } catch {
    return undefined;
  }
  if (path.length === 0) return undefined;
  const windowsDrive = /^[a-z]:[/\\]/iu.test(path);
  if (!windowsDrive && /^[a-z][a-z\d+.-]*:/iu.test(path)) return undefined;
  if (!isAbsolutePath(path)) {
    if (documentPath === undefined) return undefined;
    path = pathPartsOf(documentPath).directory + path;
  }
  if (
    (!/^https?:/u.test(base) && !base.startsWith("dsh-app://app/")) ||
    !isAbsolutePath(path) ||
    /^[/\\]{2}/u.test(path) ||
    /[\u0000-\u001f\u007f]/u.test(path)
  )
    return undefined;
  try {
    return new URL(`api/file?path=${encodeURIComponent(path)}`, base).href;
  } catch {
    return undefined;
  }
}

function PlayGlyph() {
  return h(
    "svg",
    {
      width: 14,
      height: 14,
      viewBox: "0 0 16 16",
      fill: "none",
      "aria-hidden": "true",
    },
    h("path", {
      d: "M5.2 3.6v8.8a.6.6 0 0 0 .92.5l6.7-4.4a.6.6 0 0 0 0-1l-6.7-4.4a.6.6 0 0 0-.92.5Z",
      stroke: "currentColor",
      strokeWidth: 1.25,
      strokeLinejoin: "round",
    }),
  );
}

/**
 * Icon-only ghost button matching DSH's own code-card toolbar actions
 * (24×24 transparent button, secondary label color, hover from the alias token).
 */
function RunCodeButton({ lang, code, sessionId, runtime, directory }) {
  const { t, ctx, actions } = runtime;
  const [busy, setBusy] = useState(false);
  const run = async (event) => {
    event?.preventDefault?.();
    event?.stopPropagation?.();
    if (busy) return;
    setBusy(true);
    try {
      await runCodeInTerminal(ctx, { sessionId, lang, code, directory });
    } catch (error) {
      reportTerminalError(actions, error);
    } finally {
      setBusy(false);
    }
  };
  const NativeIcon = primitives.IconPlayOutlineRegular;
  const glyph =
    typeof NativeIcon === "function"
      ? h(NativeIcon, { size: 14 })
      : h(PlayGlyph);
  const label = t(busy ? "terminal.running" : "terminal.run");
  const button = h(
    "button",
    {
      type: "button",
      className: "hy-md-run",
      "data-markdown-run": lang,
      disabled: busy,
      "aria-busy": busy ? "true" : undefined,
      "aria-label": label,
      onClick: run,
    },
    h("span", { className: "hy-md-run-icon", "aria-hidden": "true" }, glyph),
  );
  // Native toolbar actions are wrapped in Tooltip(label, side="top", portal).
  const Tooltip = primitives.Tooltip;
  return typeof Tooltip === "function"
    ? h(Tooltip, { label, side: "top", portal: true }, button)
    : button;
}

function HandyFence({
  lang,
  code,
  streaming,
  labels,
  sessionId,
  runtime,
  directory,
}) {
  const { CodeBlock, FenceMathBlock } = primitives;
  const runnable = shellFamilyForLang(lang) !== undefined && streaming !== true;
  const rootRef = useRef(null);
  const [slot, setSlot] = useState(null);

  // Put the Run button inside DSH's own code-card action group (next to the
  // native wrap/copy icon buttons) so its placement, hover halo and sticky
  // header behaviour are identical to the renderer's own controls.
  useEffect(() => {
    if (!runnable) {
      setSlot(null);
      return undefined;
    }
    const root = rootRef.current;
    const banner = root?.querySelector?.("[data-code-block-banner]");
    const actions = banner?.lastElementChild;
    if (actions === null || actions === undefined || typeof document === "undefined") {
      setSlot(null);
      return undefined;
    }
    const host = document.createElement("span");
    host.className = "hy-md-run-host";
    host.setAttribute("data-handy-run-host", "true");
    actions.insertBefore(host, actions.firstChild);
    setSlot(host);
    return () => {
      host.remove();
    };
  }, [runnable, lang]);

  if (lang === "math" && !streaming) return h(FenceMathBlock, { code });
  const block = h(CodeBlock, {
    code: `${code}\n`,
    lang,
    streaming,
    copyLabel: labels.copyLabel,
    copiedLabel: labels.copiedLabel,
    toolbarLabels: labels.toolbarLabels,
  });
  if (!runnable) return block;
  return h(
    "div",
    { ref: rootRef, className: "hy-md-code", "data-handy-runnable": lang },
    block,
    slot === null
      ? null
      : createPortal(
          h(RunCodeButton, { lang, code, sessionId, runtime, directory }),
          slot,
        ),
  );
}

/**
 * Document body component for `.md` / `.markdown` files.
 * @param props - standard document preview props plus `handyMarkdown` runtime.
 */
export function HandyMarkdownBody(props) {
  const { content, resourceAddress, useResource, sessionId, handyMarkdown } = props;
  const { t, ctx, actions } = handyMarkdown;
  const resource =
    typeof useResource === "function" ? useResource(resourceAddress) : undefined;
  const absolutePath = resource?.value?.absolutePath;
  const labels = useMemo(
    () => ({
      code: {
        copyLabel: t("markdown.copy"),
        copiedLabel: t("markdown.copied"),
        toolbarLabels: {
          codeLabel: t("markdown.codeBlock"),
          wrapLabel: t("markdown.wrap"),
          unwrapLabel: t("markdown.unwrap"),
        },
      },
      footnotes: t("markdown.footnotes"),
    }),
    [t],
  );
  const pathImages = useMemo(
    () => ({
      resolve: (value) =>
        localImageUrl(
          typeof document !== "undefined" ? document.baseURI : "http://localhost/",
          absolutePath,
          value,
        ),
    }),
    [absolutePath],
  );
  const documentDirectory = useMemo(
    () =>
      typeof absolutePath === "string" && absolutePath !== ""
        ? directoryOfPath(absolutePath)
        : undefined,
    [absolutePath],
  );
  const runtime = useMemo(
    () => ({ t, ctx, actions }),
    [t, ctx, actions],
  );
  const renderCode = useCallback(
    (fence) =>
      h(HandyFence, {
        lang: fence.lang,
        code: fence.code,
        streaming: fence.streaming,
        labels: labels.code,
        sessionId,
        runtime,
        directory: documentDirectory,
      }),
    [labels, sessionId, runtime, documentDirectory],
  );
  if (content === undefined || content === null || content.kind !== "text") return null;
  const text = content.text;
  const split = splitFrontmatter(text);
  return h(
    "div",
    { className: "hy-md-document", "data-handy-markdown": "true" },
    split === undefined
      ? null
      : h(
          "details",
          { className: "hy-md-frontmatter" },
          h("summary", null, t("markdown.frontmatter")),
          h("pre", null, split.source),
        ),
    h(
      primitives.MarkdownDelegateProvider,
      { renderCode },
      h(primitives.MarkdownText, {
        text: split === undefined ? text : split.body,
        streaming: false,
        labels,
        pathImages,
      }),
    ),
  );
}

/**
 * Register the custom Markdown document implementation and its body slot.
 * @param ctx - Client root context.
 * @param actions - plugin actions providing toast feedback.
 * @param t - dictionary-bound translator.
 */
export function installMarkdownRenderer(ctx, actions, t) {
  const runtime = { ctx, actions, t };
  const BoundMarkdownBody = (props) =>
    h(HandyMarkdownBody, { ...props, handyMarkdown: runtime });

  // Body slot: the document owner dispatches by the selected implementation id.
  ctx.effect(
    () =>
      ctx.slots.inject("sidebar.right.tab.document", () =>
        ctx.slots.register(
          { name: "sidebar.right.tab.document", key: HANDY_MARKDOWN_ID },
          BoundMarkdownBody,
        ),
      ),
    "dsh-handy: markdown document body",
  );

  // Metadata registry is reflect-provided by the document preview plugin. It is
  // loaded before us through dsh.client.inject; retry briefly if an older host
  // publishes it late, and unregister cleanly on plugin unload.
  ctx.effect(() => {
    let disposed = false;
    let disposeRegistration;
    let timer;
    const tryRegister = () => {
      try {
        if (disposed || disposeRegistration !== undefined) return true;
        let registry;
        try {
          registry = ctx.get?.("documentPreviews");
        } catch {
          registry = undefined;
        }
        if (typeof registry?.register !== "function") return false;
        try {
          disposeRegistration = registry.register({
            id: HANDY_MARKDOWN_ID,
            extensions: ["md", "markdown"],
            priority: "extension",
            title: () => t("markdown.viewer"),
            loading: "text-pages",
            wrap: false,
          });
        } catch (error) {
          console.warn("dsh-handy: markdown renderer registration failed", error);
          disposeRegistration = () => {};
        }
        if (timer !== undefined) {
          globalThis.clearInterval(timer);
          timer = undefined;
        }
        return true;
      } catch (error) {
        console.warn("dsh-handy: markdown renderer registration retry failed", error);
        return false;
      }
    };
    if (!tryRegister()) {
      timer = globalThis.setInterval(() => {
        tryRegister();
      }, 100);
      if (typeof timer?.unref === "function") timer.unref();
    }
    return () => {
      disposed = true;
      if (timer !== undefined) globalThis.clearInterval(timer);
      try {
        disposeRegistration?.();
      } catch {
        // The registry may already be torn down with its owning plugin.
      }
    };
  }, "dsh-handy: markdown document renderer");
}
