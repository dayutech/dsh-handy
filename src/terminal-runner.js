/**
 * Run commands in DSH's own right-sidebar terminal tabs.
 *
 * - File-browser context menus get "Open in terminal": the terminal opens in
 *   the clicked directory, or in the parent directory of a clicked file.
 * - Markdown code fences typed as PowerShell / pwsh / cmd / bash get a Run
 *   button that opens the matching shell in the right sidebar and types the
 *   command without pressing Enter; the person decides when to execute it.
 */
import { h, NS } from "./runtime.js";

/** Error carrying a message key from the plugin dictionaries. */
export class TerminalActionError extends Error {
  constructor(key, vars, cause) {
    super(key, cause === undefined ? undefined : { cause });
    this.name = "TerminalActionError";
    this.i18nKey = key;
    this.i18nVars = vars;
  }
}

/** Map a Markdown fence info language to the terminal family it needs. */
export function shellFamilyForLang(lang) {
  switch (String(lang ?? "").toLowerCase()) {
    case "powershell":
      return "powershell";
    case "pwsh":
    case "ps1":
      return "pwsh";
    case "cmd":
    case "bat":
    case "batch":
      return "cmd";
    case "bash":
    case "sh":
    case "shell":
    case "shellscript":
    case "zsh":
      return "bash";
    default:
      return undefined;
  }
}

/** Human shell kind from a DSH TerminalShell `{ name, path }`. */
export function shellKindOf(shell) {
  const raw =
    typeof shell?.name === "string" && shell.name !== ""
      ? shell.name
      : String(shell?.path ?? "").split(/[\\/]/).pop() ?? "";
  return raw.toLowerCase().replace(/\.exe$/u, "");
}

/** Choose the terminal shell matching a fence language from DSH's verified shells. */
export function pickShellForLang(lang, shells) {
  const family = shellFamilyForLang(lang);
  if (family === undefined) return undefined;
  const list = Array.isArray(shells) ? shells : [];
  const byKind = (kind) => list.find((shell) => shellKindOf(shell) === kind);
  if (family === "powershell") return byKind("powershell") ?? byKind("pwsh");
  if (family === "pwsh") return byKind("pwsh") ?? byKind("powershell");
  if (family === "cmd") return byKind("cmd");
  if (family === "bash") {
    // Prefer a real Git for Windows Bash wherever it sits in DSH's verified list.
    const gitBash =
      list.find(
        (shell) => shellKindOf(shell) === "bash" && /git/iu.test(String(shell.path ?? "")),
      ) ?? list.find((shell) => /git-?bash/iu.test(shellKindOf(shell)));
    if (gitBash !== undefined) return gitBash;
    const plain = byKind("bash");
    if (plain === undefined) return undefined;
    const plainPath = String(plain.path ?? "");
    // On Windows a non-Git bash (for example WSL's System32 bash.exe) is not
    // the Git Bash this action promises; report it as missing there instead.
    if (/^[A-Za-z]:[\\/]/u.test(plainPath) || plainPath.startsWith("\\\\")) return undefined;
    return plain;
  }
  return undefined;
}

export function missingShellKeyForLang(lang) {
  const family = shellFamilyForLang(lang);
  if (family === "bash") return "terminal.bashMissing";
  if (family === "cmd") return "terminal.cmdMissing";
  return "terminal.powershellMissing";
}

/** Read a Cordis service without letting a missing service throw. */
function safeGet(ctx, name) {
  try {
    const value = ctx?.get?.(name);
    if (value !== undefined && value !== null) return value;
  } catch {
    // Service lookup on a partially mounted context can throw; fall through.
  }
  try {
    return ctx?.[name];
  } catch {
    return undefined;
  }
}

/** Read the Session's current working directory from the sessions list snapshot. */
export function resolveSessionDirectory(ctx, sessionId) {
  try {
    const sessions = safeGet(ctx, "sessions");
    const state = sessions?.list?.getSnapshot?.();
    if (state === undefined || state === null) return undefined;
    const projected = state.projectionsBySession?.[sessionId]?.values?.workingDirectory;
    if (typeof projected === "string" && projected !== "") return projected;
    const row = state.byId?.[sessionId];
    const legacy = row?.projectionValues?.workingDirectory;
    if (typeof legacy === "string" && legacy !== "") return legacy;
    if (typeof row?.cwd === "string" && row.cwd !== "") return row.cwd;
  } catch {
    // Unavailable session state is reported by the caller as a missing cwd.
  }
  return undefined;
}

export function isAbsoluteWorkspacePath(value) {
  return (
    typeof value === "string" &&
    (value.startsWith("/") ||
      /^[A-Za-z]:[\\/]/u.test(value) ||
      value.startsWith("\\\\"))
  );
}

/** Resolve an entry path from the file browser against the Session cwd. */
export function resolveEntryPath(cwd, entryPath) {
  if (typeof entryPath !== "string" || entryPath === "") return undefined;
  if (isAbsoluteWorkspacePath(entryPath)) return entryPath;
  if (typeof cwd !== "string" || cwd === "") return undefined;
  const windowsSpelling = /^[A-Za-z]:/u.test(cwd) || cwd.startsWith("\\\\");
  const separator = windowsSpelling || cwd.includes("\\") ? "\\" : "/";
  const base = cwd.replace(/[/\\]+$/u, "");
  const relative = entryPath.replace(/^(?:\.?[\\/])+/u, "");
  return `${base}${separator}${relative}`;
}

/** Parent directory of an absolute file path, preserving its separator style. */
export function directoryOfPath(absolutePath) {
  const trimmed = String(absolutePath ?? "").replace(/[/\\]+$/u, "");
  if (trimmed === "") return undefined;
  const cut = Math.max(trimmed.lastIndexOf("/"), trimmed.lastIndexOf("\\"));
  if (cut < 0) return undefined;
  if (cut === 0) return trimmed.slice(0, 1);
  const directory = trimmed.slice(0, cut);
  if (/^[A-Za-z]:$/u.test(directory)) return `${directory}${trimmed[cut]}`;
  return directory;
}

/** Translate a Windows path to the MSYS/Git Bash spelling. */
export function toPosixPath(value) {
  const path = String(value ?? "");
  if (/^[A-Za-z]:[\\/]/u.test(path)) {
    const drive = path[0].toLowerCase();
    const rest = path.slice(2).replace(/\\/gu, "/").replace(/^\/+/u, "");
    return `/${drive}/${rest}`;
  }
  if (path.startsWith("\\\\")) return `//${path.slice(2).replace(/\\/gu, "/")}`;
  return path.replace(/\\/gu, "/");
}

function shellQuotePosix(value) {
  return `'${String(value).replace(/'/gu, "'\\''")}'`;
}

/** Normalize a directory path to the spelling the target shell expects. */
export function normalizeDirectoryForKind(kind, directory) {
  const raw = String(directory ?? "");
  if (kind === "bash" || kind === "sh" || kind === "zsh" || kind === "fish")
    return toPosixPath(raw);
  if (kind === "cmd" || kind === "powershell" || kind === "pwsh") {
    if (/^[A-Za-z]:[\\/]*$/u.test(raw)) return `${raw[0]}:\\`;
    const trimmed = raw.replace(/[/\\]+$/u, "");
    return trimmed.replace(/\//gu, "\\");
  }
  return raw;
}

/** Build the `cd` command (with Enter) that puts a fresh terminal in `directory`. */
export function cdCommandForKind(kind, directory) {
  const normalized = normalizeDirectoryForKind(kind, directory);
  if (kind === "cmd") return `cd /d "${normalized}"\r`;
  if (kind === "powershell" || kind === "pwsh") {
    return `Set-Location -LiteralPath '${String(normalized).replace(/'/gu, "''")}'\r`;
  }
  return `cd -- ${shellQuotePosix(normalized)}\r`;
}

/**
 * Prepare the text typed into a terminal for one shell. The result never ends
 * with Enter, so the command stays on the prompt until the person submits it.
 */
export function prepareCommandInput(kind, code) {
  const source = String(code ?? "").replace(/\r\n?/gu, "\n").replace(/\n+$/u, "");
  if (source.trim() === "") return { ok: false, errorKey: "terminal.empty" };
  if (!source.includes("\n")) return { ok: true, data: source };
  if (kind === "cmd") return { ok: false, errorKey: "terminal.multilineCmd" };
  if (kind === "bash" || kind === "sh" || kind === "zsh" || kind === "fish") {
    // Bracketed paste inserts embedded newlines as literal editing input instead
    // of submitting each line.
    return { ok: true, data: `\x1b[200~${source}\x1b[201~` };
  }
  if (kind === "powershell" || kind === "pwsh") {
    // An Enter after a trailing backtick opens a continuation line in
    // PSReadLine; the final line has no Enter so execution waits for the user.
    return { ok: true, data: source.split("\n").join("`\r") };
  }
  return { ok: true, data: source };
}

function sleep(ms) {
  return new Promise((resolve) => globalThis.setTimeout(resolve, ms));
}

/** Wait until a terminal view accepts input (or fail on a terminal error). */
export function waitForWritable(view, timeoutMs = 15000) {
  return new Promise((resolve, reject) => {
    let settled = false;
    let unsubscribe = () => {};
    const finish = (error) => {
      if (settled) return;
      settled = true;
      globalThis.clearTimeout(timer);
      try {
        unsubscribe();
      } catch {
        // Subscriptions may already be torn down with the view.
      }
      if (error !== undefined) reject(error);
      else resolve();
    };
    const check = () => {
      let state;
      try {
        state = view.state.getSnapshot();
      } catch (error) {
        finish(error);
        return;
      }
      if (state.writable === true && state.info !== undefined) {
        finish();
        return;
      }
      if (state.phase === "failed" || state.phase === "closed" || state.phase === "closing") {
        finish(
          new TerminalActionError("terminal.openFailed", {
            message: state.error ?? state.phase,
          }),
        );
      }
    };
    const timer = globalThis.setTimeout(() => {
      finish(new TerminalActionError("terminal.timeout"));
    }, timeoutMs);
    try {
      const maybe = view.state.subscribe(check);
      if (typeof maybe === "function") unsubscribe = maybe;
    } catch {
      // A snapshot store without subscribe is checked once below.
    }
    check();
  });
}

function openTerminalTab(ctx, sessionId, shellPath) {
  const sidebarRight = safeGet(ctx, "sidebarRight");
  if (
    sidebarRight === undefined ||
    typeof sidebarRight.openTabIn !== "function" ||
    typeof sidebarRight.tabsIn !== "function"
  )
    throw new TerminalActionError("terminal.noSidebar");
  const before = new Set((sidebarRight.tabsIn(sessionId) ?? []).map((tab) => tab.id));
  try {
    sidebarRight.openTabIn(
      sessionId,
      "terminal",
      shellPath === undefined ? {} : { params: { shellPath } },
    );
  } catch (error) {
    throw new TerminalActionError(
      "terminal.openFailed",
      { message: error?.message ?? String(error) },
      error,
    );
  }
  const opened = (sidebarRight.tabsIn(sessionId) ?? []).find(
    (tab) => tab.kind === "terminal" && !before.has(tab.id),
  );
  if (opened === undefined) throw new TerminalActionError("terminal.noSidebar");
  return opened;
}

function viewForOpenedTab(ctx, sessionId, opened, shellPath) {
  const webTerminals = safeGet(ctx, "webTerminals");
  const sidebarRight = safeGet(ctx, "sidebarRight");
  if (webTerminals === undefined || typeof webTerminals.view !== "function")
    throw new TerminalActionError("terminal.unavailable");
  let contentId = opened.contentId;
  let effectiveShell = shellPath;
  try {
    const navigation = sidebarRight?.tabDomain
      ?.occurrence?.(sessionId, { id: opened.id })
      ?.navigation?.getSnapshot?.();
    if (typeof navigation?.address === "string" && navigation.address !== "")
      contentId = navigation.address;
    if (navigation?.params !== undefined && "shellPath" in navigation.params)
      effectiveShell = navigation.params.shellPath;
  } catch {
    // Fall back to the tab record's content id when the occurrence is not exposed.
  }
  return webTerminals.view(sessionId, opened.id, contentId, undefined, effectiveShell);
}

async function launchShells(ctx, sessionId) {
  const webTerminals = safeGet(ctx, "webTerminals");
  if (
    webTerminals === undefined ||
    typeof webTerminals.launchShells !== "function" ||
    typeof webTerminals.view !== "function"
  )
    throw new TerminalActionError("terminal.unavailable");
  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), 12000);
  try {
    const result = await webTerminals.launchShells(sessionId, controller.signal);
    return Array.isArray(result?.shells) ? result : { shells: [], selectedShell: undefined };
  } catch (error) {
    throw new TerminalActionError(
      "terminal.openFailed",
      { message: error?.message ?? String(error) },
      error,
    );
  } finally {
    globalThis.clearTimeout(timer);
  }
}

/**
 * Open a right-sidebar terminal for a Markdown fence and type its command.
 * @returns identifies the opened terminal tab and shell.
 */
export async function runCodeInTerminal(
  ctx,
  { sessionId, lang, code, directory, settleMs = 220, cdSettleMs = 200 },
) {
  const family = shellFamilyForLang(lang);
  if (family === undefined)
    throw new TerminalActionError("terminal.unsupportedLang", { lang: String(lang ?? "") });
  const launched = await launchShells(ctx, sessionId);
  const shell = pickShellForLang(lang, launched.shells);
  if (shell === undefined) throw new TerminalActionError(missingShellKeyForLang(lang));
  const kind = shellKindOf(shell);
  const prepared = prepareCommandInput(kind, code);
  if (!prepared.ok) throw new TerminalActionError(prepared.errorKey);
  const opened = openTerminalTab(ctx, sessionId, shell.path);
  const view = viewForOpenedTab(ctx, sessionId, opened, shell.path);
  await waitForWritable(view);
  if (settleMs > 0) await sleep(settleMs);
  const targetDirectory =
    typeof directory === "string" && directory !== "" ? directory : undefined;
  if (targetDirectory !== undefined) {
    // DSH opens the terminal at the Session directory; switch it to the
    // document's own directory first so the command runs from there by default.
    view.write(cdCommandForKind(kind, targetDirectory));
    if (cdSettleMs > 0) await sleep(cdSettleMs);
  }
  try {
    view.write(prepared.data);
  } catch (error) {
    throw new TerminalActionError(
      "terminal.openFailed",
      { message: error?.message ?? String(error) },
      error,
    );
  }
  return { tabId: opened.id, shell, family, directory: targetDirectory };
}

/**
 * Open the default right-sidebar terminal and immediately `cd` into `directory`.
 */
export async function openTerminalHere(ctx, { sessionId, directory, settleMs = 220 }) {
  if (typeof directory !== "string" || directory === "")
    throw new TerminalActionError("terminal.noWorkspace");
  const launched = await launchShells(ctx, sessionId);
  const shell =
    launched.shells.find((candidate) => candidate.path === launched.selectedShell) ??
    launched.shells[0];
  if (shell === undefined) throw new TerminalActionError("terminal.noShells");
  const kind = shellKindOf(shell);
  const opened = openTerminalTab(ctx, sessionId, shell.path);
  const view = viewForOpenedTab(ctx, sessionId, opened, shell.path);
  await waitForWritable(view);
  if (settleMs > 0) await sleep(settleMs);
  view.write(cdCommandForKind(kind, directory));
  return { tabId: opened.id, shell };
}

/** Show an action error through the plugin toast. */
export function reportTerminalError(actions, error) {
  if (error !== null && typeof error === "object" && typeof error.i18nKey === "string") {
    actions?.say?.(error.i18nKey, error.i18nVars, "error");
    return;
  }
  actions?.say?.(
    "terminal.openFailed",
    { message: error?.message ?? String(error) },
    "error",
  );
}

function TerminalMenuIcon() {
  return h(
    "svg",
    {
      width: 14,
      height: 14,
      viewBox: "0 0 16 16",
      fill: "none",
      "aria-hidden": "true",
    },
    h("rect", {
      x: 1.8,
      y: 2.8,
      width: 12.4,
      height: 10.4,
      rx: 2,
      stroke: "currentColor",
      strokeWidth: 1.2,
    }),
    h("path", {
      d: "M4.5 6.2 6.8 8 4.5 9.8M8 10h3.2",
      stroke: "currentColor",
      strokeWidth: 1.2,
      strokeLinecap: "round",
      strokeLinejoin: "round",
    }),
  );
}

/**
 * Register the file-browser context menu items ("Open in terminal").
 * @param ctx - Client root context.
 * @param actions - plugin actions providing `say`.
 * @param t - dictionary-bound translator.
 */
export function installTerminalActions(ctx, actions, t) {
  // Small terminal glyph for our context menu entry.
  try {
    ctx.effect(
      () =>
        ctx.slots.inject("contextMenu.icon", () =>
          ctx.slots.register(
            { name: "contextMenu.icon", key: "handy.terminal" },
            TerminalMenuIcon,
          ),
        ),
      "dsh-handy: terminal menu icon",
    );
  } catch {
    // Older hosts without the icon seat still show the menu item without a glyph.
  }
  ctx.inject(["contextMenus"], (menuCtx) => {
    menuCtx.effect(() => {
      const contextMenus = menuCtx.get("contextMenus");
      if (typeof contextMenus?.register !== "function") return () => {};
      const register = (target) =>
        contextMenus.register({
          id: `handy.openInTerminal.${target}`,
          target,
          order: 150,
          resolve: (value) => {
            const { sessionId, path: entryPath } = value;
            return [
              {
                id: "handy-open-in-terminal",
                label: t("terminal.openHere"),
                icon: { key: "handy.terminal" },
                run: async () => {
                  try {
                    const cwd = resolveSessionDirectory(ctx, sessionId);
                    const absolutePath = resolveEntryPath(cwd, entryPath);
                    if (absolutePath === undefined) {
                      actions.say("terminal.noWorkspace", undefined, "error");
                      return;
                    }
                    const directory =
                      target === "file" ? directoryOfPath(absolutePath) : absolutePath;
                    if (directory === undefined) {
                      actions.say("terminal.noWorkspace", undefined, "error");
                      return;
                    }
                    await openTerminalHere(ctx, { sessionId, directory });
                  } catch (error) {
                    reportTerminalError(actions, error);
                  }
                },
              },
            ];
          },
        });
      const disposers = [register("directory"), register("file")];
      return () => {
        for (const dispose of disposers) {
          try {
            dispose?.();
          } catch {
            // Already disposed by the registry on plugin teardown.
          }
        }
      };
    }, "dsh-handy: open in terminal menu items");
  });
}

export { NS };
