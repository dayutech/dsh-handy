/** Keep active, unread, and pinned Sessions/Workspaces at the top. */
import {
  createSessionAttention,
  isSessionRunning,
  prioritizedWorkspaceIds,
} from "./attention-order.js";
import { state, store } from "./state.js";

export function installWorkspaceSort(ctx) {
  return ctx.effect(() => {
    if (typeof document === "undefined") return () => {};
    let scheduled = false;
    const attention = createSessionAttention();
    const sessionBaselines = new Map();
    const previousAttended = new Map();

    // DSH 0.3 wraps each session row in a HoverCard <span>. DSH 0.2 had no
    // wrapper. Return both the element to move/reorder and the real section
    // container so ordering works in either layout.
    const rowSlot = (row) => {
      const parent = row.parentElement;
      if (parent === null) return null;
      const wrapped =
        String(parent.tagName).toLowerCase() === "span" &&
        parent.children?.length === 1 &&
        parent.children[0] === row;
      return {
        item: wrapped ? parent : row,
        container: wrapped ? parent.parentElement : parent,
      };
    };

    const workspaceSlot = (row) => {
      const slot = rowSlot(row);
      if (slot === null || slot.container === null) return null;
      // The row slot's container is the groupSection holding the workspace
      // header, its hover wrapper, custom group layers and session rows.
      return { section: slot.container, parent: slot.container.parentElement };
    };

    const readSnapshots = () => {
      const sessions = ctx.get("sessions");
      const workspaces = ctx.get("workspaces");
      const statusSource = ctx.get("uiSession.sessionStatus");
      const statuses = statusSource?.getSnapshot?.() ?? new Map();
      return {
        list: sessions?.list?.getSnapshot?.(),
        workspaces: workspaces?.list?.getSnapshot?.(),
        statuses,
      };
    };

    const syncSessionRows = (list, statuses, nativePinned) => {
      const groups = new Map();
      for (const row of document.querySelectorAll(
        '[data-row-key^="session:"]',
      )) {
        const sessionId = row
          .getAttribute("data-row-key")
          ?.slice("session:".length);
        if (typeof sessionId !== "string" || sessionId === "") continue;
        if (isSessionRunning(sessionId, list, statuses)) {
          row.setAttribute("data-handy-running", "true");
        } else {
          row.removeAttribute("data-handy-running");
        }
        const slot = rowSlot(row);
        if (slot === null || slot.container === null) continue;
        const parent = slot.container;
        const entries = groups.get(parent) ?? [];
        entries.push({
          item: slot.item,
          row,
          sessionId,
          attended: attention.has(sessionId),
          pinned: nativePinned.has(sessionId),
        });
        groups.set(parent, entries);
      }

      for (const [parent, entries] of groups) {
        const present = new Set(entries.map((entry) => entry.sessionId));
        const known = sessionBaselines.has(parent);
        let baseline = known
          ? sessionBaselines.get(parent).filter((id) => present.has(id))
          : entries.map((entry) => entry.sessionId);
        if (known) {
          // Insert Sessions discovered after installation next to their native
          // non-attended neighbours instead of always appending them.
          for (let index = 0; index < entries.length; index += 1) {
            const sessionId = entries[index].sessionId;
            if (baseline.includes(sessionId)) continue;
            let insertAt = -1;
            for (let next = index + 1; next < entries.length; next += 1) {
              if (entries[next].attended) continue;
              const at = baseline.indexOf(entries[next].sessionId);
              if (at >= 0) {
                insertAt = at;
                break;
              }
            }
            if (insertAt < 0) {
              for (let previous = index - 1; previous >= 0; previous -= 1) {
                if (entries[previous].attended) continue;
                const at = baseline.indexOf(entries[previous].sessionId);
                if (at >= 0) {
                  insertAt = at + 1;
                  break;
                }
              }
            }
            if (insertAt < 0) insertAt = baseline.length;
            baseline.splice(insertAt, 0, sessionId);
          }

          // Baseline order is kept independently of our DOM moves so a
          // released Session returns to its native position.
        }

        if (known) {
          // Honour native pinned/manual row reorders while ignoring rows we
          // moved. A just-released row keeps its remembered baseline slot.
          const stable = entries
            .filter(
              (entry) =>
                !entry.attended &&
                previousAttended.get(entry.sessionId) === false,
            )
            .map((entry) => entry.sessionId);
          const stableSet = new Set(stable);
          const baselineStable = baseline.filter((id) => stableSet.has(id));
          if (
            baselineStable.length === stable.length &&
            baselineStable.some((id, index) => id !== stable[index])
          ) {
            let cursor = 0;
            baseline = baseline.map((id) =>
              stableSet.has(id) ? stable[cursor++] : id,
            );
          }
        }
        sessionBaselines.set(parent, baseline);
        for (const entry of entries) {
          previousAttended.set(entry.sessionId, entry.attended);
        }

        const rank = new Map(
          baseline.map((sessionId, index) => [sessionId, index]),
        );
        const sorted = entries
          .slice()
          .sort(
            (left, right) =>
              Number(left.attended ? 0 : left.pinned ? 1 : 2) -
                Number(right.attended ? 0 : right.pinned ? 1 : 2) ||
              (rank.get(left.sessionId) ?? 0) -
                (rank.get(right.sessionId) ?? 0),
          );
        if (entries.every((entry, position) => entry === sorted[position])) {
          continue;
        }
        const anchor = document.createComment("dsh-handy-session-order");
        parent.insertBefore(anchor, entries[0].item);
        for (const entry of sorted) parent.insertBefore(entry.item, anchor);
        anchor.remove();
      }

      for (const parent of [...sessionBaselines.keys()]) {
        if (!parent.isConnected) sessionBaselines.delete(parent);
      }
      const presentSessions = new Set();
      for (const entries of groups.values()) {
        for (const entry of entries) presentSessions.add(entry.sessionId);
      }
      for (const sessionId of [...previousAttended.keys()]) {
        if (!presentSessions.has(sessionId)) previousAttended.delete(sessionId);
      }
    };

    const syncWorkspaces = (workspaces) => {
      const workspaceItems = workspaces?.items ?? [];
      const pinnedSessionIds = workspaces?.pinnedSessionIds ?? [];
      const manualPinned = Object.keys(state.pinnedWorkspaces ?? {});
      const pinnedSessionSet = new Set(pinnedSessionIds);
      const manualPinnedSet = new Set(manualPinned);
      const pinnedWorkspaceIds = new Set();
      for (const workspace of workspaceItems) {
        if (
          manualPinnedSet.has(workspace.workspaceId) ||
          workspace.sessionIds.some((sessionId) =>
            pinnedSessionSet.has(sessionId),
          )
        ) {
          pinnedWorkspaceIds.add(workspace.workspaceId);
        }
      }
      const target = prioritizedWorkspaceIds(workspaceItems, {
        attended: new Set(attention.ids()),
        pinnedSessionIds,
        pinnedWorkspaces: manualPinned,
      });
      const rank = new Map(target.map((id, index) => [id, index]));
      const groups = new Map();
      let fallbackIndex = 0;
      for (const row of document.querySelectorAll(
        '[data-row-key^="workspace:"]',
      )) {
        const workspaceId = row
          .getAttribute("data-row-key")
          ?.slice("workspace:".length);
        if (typeof workspaceId === "string" && workspaceId !== "") {
          if (pinnedWorkspaceIds.has(workspaceId)) {
            row.setAttribute("data-handy-workspace-pinned", "true");
          } else {
            row.removeAttribute("data-handy-workspace-pinned");
          }
        }
        const slot = workspaceSlot(row);
        const section = slot?.section;
        const parent = slot?.parent;
        if (
          typeof workspaceId !== "string" ||
          workspaceId === "" ||
          section === null ||
          section === undefined ||
          parent === null ||
          parent === undefined
        ) {
          fallbackIndex += 1;
          continue;
        }
        const entries = groups.get(parent) ?? [];
        entries.push({
          section,
          index: rank.get(workspaceId) ?? target.length + fallbackIndex,
        });
        groups.set(parent, entries);
        fallbackIndex += 1;
      }

      for (const entries of groups.values()) {
        const sorted = entries
          .slice()
          .sort((left, right) => left.index - right.index);
        if (entries.every((entry, position) => entry === sorted[position])) {
          continue;
        }
        const parent = entries[0].section.parentElement;
        if (parent === null) continue;
        const anchor = document.createComment("dsh-handy-workspace-order");
        parent.insertBefore(anchor, entries[0].section);
        for (const entry of sorted) parent.insertBefore(entry.section, anchor);
        anchor.remove();
      }
    };

    const sync = () => {
      const { list, workspaces, statuses } = readSnapshots();
      attention.update(list, statuses);
      syncSessionRows(
        list,
        statuses,
        new Set(workspaces?.pinnedSessionIds ?? []),
      );
      syncWorkspaces(workspaces);
    };

    const schedule = () => {
      if (scheduled) return;
      scheduled = true;
      const run = () => {
        scheduled = false;
        sync();
      };
      if (typeof requestAnimationFrame === "function") {
        requestAnimationFrame(run);
      } else {
        globalThis.setTimeout(run, 16);
      }
    };

    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { childList: true, subtree: true });
    const sessions = ctx.get("sessions");
    const workspaces = ctx.get("workspaces");
    const statusSource = ctx.get("uiSession.sessionStatus");
    const disposers = [
      sessions?.list?.subscribe?.(schedule),
      workspaces?.list?.subscribe?.(schedule),
      statusSource?.subscribe?.(schedule),
      store.subscribe(schedule),
    ];
    schedule();

    return () => {
      observer.disconnect();
      for (const dispose of disposers) dispose?.();
      attention.clear();
      sessionBaselines.clear();
      previousAttended.clear();
      for (const row of document.querySelectorAll("[data-handy-running]")) {
        row.removeAttribute("data-handy-running");
      }
      for (const row of document.querySelectorAll(
        "[data-handy-workspace-pinned]",
      )) {
        row.removeAttribute("data-handy-workspace-pinned");
      }
    };
  }, "dsh-handy: active and pinned sidebar order");
}
