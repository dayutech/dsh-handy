/**
 * Host-side shell discovery helper for the Markdown "Run" button.
 *
 * DSH discovers terminals from `shellCandidates` (bare PATH names by default).
 * Git for Windows usually installs `bash.exe` outside PATH, so we locate a
 * standard Git Bash installation and add it to the live terminal controller's
 * candidate list. This keeps the actual terminal process managed by DSH in
 * its right-sidebar terminal tab; no separate console window is spawned.
 */
import { existsSync } from "node:fs";
import path from "node:path";

function uniqueExisting(paths) {
  const out = [];
  const seen = new Set();
  for (const candidate of paths) {
    if (typeof candidate !== "string" || candidate === "") continue;
    const key = process.platform === "win32" ? candidate.toLowerCase() : candidate;
    if (seen.has(key)) continue;
    seen.add(key);
    try {
      if (existsSync(candidate)) out.push(candidate);
    } catch {
      // Ignore unreadable candidates and continue discovery.
    }
  }
  return out;
}

/**
 * Locate Git Bash executables on this machine, most preferred first.
 * Windows only: other platforms use the system-path `bash` DSH already sees.
 * @returns absolute paths to existing `bash.exe` candidates.
 */
export function detectGitBash() {
  if (process.platform !== "win32") return [];
  const candidates = [];
  const env = process.env;
  const programFiles = [env.ProgramFiles, env["ProgramFiles(x86)"]].filter(Boolean);
  for (const root of programFiles) {
    candidates.push(
      path.join(root, "Git", "bin", "bash.exe"),
      path.join(root, "Git", "usr", "bin", "bash.exe"),
    );
  }
  if (env.LOCALAPPDATA) {
    candidates.push(
      path.join(env.LOCALAPPDATA, "Programs", "Git", "bin", "bash.exe"),
      path.join(env.LOCALAPPDATA, "Programs", "Git", "usr", "bin", "bash.exe"),
    );
  }
  if (env.USERPROFILE) {
    candidates.push(
      path.join(env.USERPROFILE, "scoop", "apps", "git", "current", "bin", "bash.exe"),
      path.join(env.USERPROFILE, "scoop", "apps", "git", "current", "usr", "bin", "bash.exe"),
    );
  }
  // PATH entries: a Git installation often exposes `<Git>\cmd\git.exe` (or
  // `<Git>\bin\git.exe`) without its own bash directory on PATH.
  const pathEntries = String(env.PATH ?? "").split(path.delimiter).filter(Boolean);
  for (const dir of pathEntries) {
    try {
      if (existsSync(path.join(dir, "git.exe"))) {
        const root = path.basename(dir).toLowerCase() === "cmd"
          ? path.dirname(dir)
          : dir;
        candidates.push(
          path.join(root, "bin", "bash.exe"),
          path.join(root, "usr", "bin", "bash.exe"),
        );
      }
      if (/git/i.test(dir) && existsSync(path.join(dir, "bash.exe")))
        candidates.push(path.join(dir, "bash.exe"));
    } catch {
      // Ignore unreadable PATH entries.
    }
  }
  return uniqueExisting(candidates).slice(0, 1);
}

/**
 * Add detected Git Bash to the live DSH terminal controller's shell
 * candidates so its verified shell list (and right-sidebar terminal tab) can
 * launch it. The insertion is reverted when the plugin unloads.
 * @param ctx - Host Cordis context.
 */
export function installTerminalShellSupport(ctx) {
  const found = detectGitBash();
  if (found.length === 0) return;
  ctx.inject(["terminalController"], (scope) => {
    const controller = scope.get?.("terminalController") ?? scope.terminalController;
    const candidates = controller?.config?.shellCandidates;
    if (!Array.isArray(candidates)) return;
    scope.effect(() => {
      const added = [];
      for (const candidate of found.slice().reverse()) {
        if (!candidates.includes(candidate)) {
          candidates.unshift(candidate);
          added.push(candidate);
        }
      }
      return () => {
        for (const candidate of added) {
          const index = candidates.indexOf(candidate);
          if (index >= 0) candidates.splice(index, 1);
        }
      };
    }, "dsh-handy: Git Bash terminal candidate");
  });
}
