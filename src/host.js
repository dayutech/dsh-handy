/**
 * dsh-handy host half.
 *
 * The browser half owns all user-facing behaviour. This half mounts the
 * profile row and registers the authenticated HTTP bridge used by the
 * browser Skills manager (see skills-host.js).
 */
import { installSkillsHost } from "./skills-host.js";
import { installTerminalShellSupport } from "./terminal-shells-host.js";

export const name = "dsh-handy";

export function apply(ctx) {
  ctx.logger?.debug?.("dsh-handy: host half loaded");
  try {
    installSkillsHost(ctx);
  } catch (error) {
    ctx.logger?.warn?.(
      `dsh-handy: skills management unavailable: ${error?.message ?? String(error)}`,
    );
  }
  try {
    installTerminalShellSupport(ctx);
  } catch (error) {
    ctx.logger?.warn?.(
      `dsh-handy: terminal shell discovery failed: ${error?.message ?? String(error)}`,
    );
  }
}
