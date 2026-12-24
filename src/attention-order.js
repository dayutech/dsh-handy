/**
 * Task attention priority for sidebar ordering.
 *
 * A Session stays promoted while its work runs, while its completion is
 * unread, and after it was read but before the user leaves that Session.
 * Everything here is pure so the lifecycle can be exercised without a DOM.
 */
import { currentSessionId } from "./session.js";

/** Running direct children in the loaded subagent catalog. */
function runningSubagentCount(sessionId, list, statuses) {
  const children =
    list?.projectionsBySession?.[sessionId]?.values?.subagentCatalog;
  if (!Array.isArray(children)) return 0;
  return children.reduce(
    (count, child) =>
      count +
      (statuses?.get?.(child.id)?.running === true ||
      list?.byId?.[child.id]?.running === true
        ? 1
        : 0),
    0,
  );
}

/** Whether a Session itself or one of its loaded subagents is running. */
function isSessionRunning(sessionId, list, statuses) {
  return (
    statuses?.get?.(sessionId)?.running === true ||
    list?.byId?.[sessionId]?.running === true ||
    runningSubagentCount(sessionId, list, statuses) > 0
  );
}

/**
 * Track which Sessions should stay at the top of the sidebar.
 *
 * Native status hides `completionUnread` immediately while its Session is the
 * visible main view, before the user leaves it. A native-only ordering rule
 * would drop the row as soon as it is opened. This tracker remembers the
 * promoted Session through that gap and releases it only after it is no longer
 * running or unread and is no longer the current Session.
 * @returns tracker with `update`, `has`, `ids` and `clear`.
 */
function createSessionAttention() {
  const held = new Map();

  return {
    /**
     * Fold the latest snapshots into the held set.
     * @param list - Session list snapshot.
     * @param statuses - `uiSession.sessionStatus` snapshot.
     */
    update(list, statuses) {
      const current = currentSessionId(list);
      const ids = new Set([
        ...Object.keys(list?.byId ?? {}),
        ...(statuses?.keys?.() ?? []),
        ...held.keys(),
      ]);
      for (const sessionId of ids) {
        const running = isSessionRunning(sessionId, list, statuses);
        const unread =
          statuses?.get?.(sessionId)?.completionUnread === true;
        const existing = held.get(sessionId);
        if (running) {
          // New work starts a fresh cycle: the eventual result is not read yet.
          if (existing === undefined)
            held.set(sessionId, { readInView: false });
          else existing.readInView = false;
          continue;
        }
        if (unread) {
          if (existing === undefined)
            held.set(sessionId, { readInView: false });
          continue;
        }
        if (existing === undefined) continue;
        if (sessionId === current) {
          // Native status suppresses unread while the Session is being viewed.
          // Keep it promoted until the user actually leaves this Session.
          existing.readInView = true;
          continue;
        }
        // Not running, no unread reminder, and not the active Session: the
        // result has been read (or explicitly marked read) and left behind.
        held.delete(sessionId);
      }
      return this;
    },
    /** Whether the Session currently earns a leading position. */
    has(sessionId) {
      return held.has(sessionId);
    },
    /** Snapshot of held Session ids, useful for tests and diagnostics. */
    ids() {
      return [...held.keys()];
    },
    /** Forget all runtime holds, e.g. when the plugin unloads. */
    clear() {
      held.clear();
    },
  };
}

/**
 * Workspace ids in priority order: promoted Workspaces first (their native
 * order preserved), then the remaining Workspaces in native order.
 *
 * A Workspace is promoted when it has a Session that is running, unread, held
 * after reading, manually pinned in this plugin, or natively pinned in DSH.
 * @param workspaceItems - authoritative Workspace rows in native order.
 * @param options - promoted Session ids and pin sources.
 * @returns Workspace ids in display priority order.
 */
function prioritizedWorkspaceIds(
  workspaceItems,
  { attended = new Set(), pinnedSessionIds = [], pinnedWorkspaces = [] } = {},
) {
  const pinnedSessions = new Set(pinnedSessionIds);
  const manualPins = new Set(pinnedWorkspaces);
  const promoted = [];
  const ordinary = [];
  for (const workspace of workspaceItems ?? []) {
    const id = workspace.workspaceId;
    const isPromoted =
      manualPins.has(id) ||
      workspace.sessionIds.some(
        (sessionId) =>
          attended.has(sessionId) || pinnedSessions.has(sessionId),
      );
    (isPromoted ? promoted : ordinary).push(id);
  }
  return [...promoted, ...ordinary];
}

export {
  isSessionRunning,
  runningSubagentCount,
  createSessionAttention,
  prioritizedWorkspaceIds,
};
