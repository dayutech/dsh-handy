# dsh-handy

A DeepSeek Harness Web plugin that adds per-session notes, a draggable key-information panel, turn-level forks with notebook/key-information inheritance, workspace-scoped session groups, session highlighting, active/unread session and workspace prioritization, workspace pinning, composer history, in-session message search, and bulk close actions for every right-sidebar tab.

[中文](README.md)

## Features

- **Per-session notebook** — a `对话 / 轨迹 / 笔记本` view with auto-saved local notes.
- **Key-information panel** — a draggable per-session panel for targets, SSH/Web/database credentials, and free-form notes. It stays inside the conversation column, follows the column when the right sidebar opens, supports per-item injection, and keeps inject/copy/delete actions visible when an item is collapsed. The collapsed badge can be right-dragged.
- **Fork inheritance** — native fork and `/fork` copy the source session's notebook and key information, including collapsed-item and panel-position state.
- **Composer history** — `↑` in an empty composer recalls sent messages of the current session; `↓` walks forward and restores the pre-history draft. Editing leaves history mode.
- **In-session message search** — press `Ctrl+F` (`⌘F` on macOS; changeable in Settings → Shortcuts) on the chat page or use the header search button to find user prompts and AI replies (reasoning excluded), then jump to the matching turn; folded reply groups open automatically.
- **Workspace session groups** — logical folders under a workspace, with up to three levels of nesting and drag-to-group support.
- **Session highlighting** — star important sessions from the row or the row menu.
- **Active/unread priority and workspace pinning** — a running, unread-completed, or just-read-but-still-open session leads its workspace, and that workspace moves to the top; pinning a session natively also pins its workspace. A manual pin/unpin workspace action is available in the workspace menu; pinned workspace headers carry a soft brand-tinted background.
- **Right-sidebar tab bulk close** — close current, left, right, or all tabs for every tab kind; the dock's built-in close menu row is hidden in favor of the plugin action.

## Feature details

### Per-session notebook

The notebook is a third conversation view tab next to the conversation and trajectory views. Every session has its own text area. Edits are saved locally after roughly 250 ms, flushed on blur and view changes, and restored after a reload. The view includes a character count, copy, and clear actions. Notes are browser-local and are not sent to the model unless you do so yourself.

### Key-information panel

The key-information panel is hidden behind a key badge in the session header. It stores name/value/note items for targets, SSH, web, and database credentials, plus arbitrary custom items. Items can be collapsed individually or all at once; a collapsed item keeps its inject, copy, and delete actions. Each item has its own inject action, while the footer still injects all items with values.

The expanded panel can be dragged from its header. When collapsed, the badge can be right-dragged to move within the conversation column. Position is remembered per session, follows the column when the right sidebar opens, and resets on title double-click.

Per-item or footer injection sends the selected item(s) and notes to the end of the current session queue; empty values are skipped. If another DSH process owns the session write handle, injection reports that the session is in use instead of failing silently. Values are plain local storage data and are only sent when you click inject.

### Fork inheritance

`/fork` lists user turns from the loaded history and creates a child at the selected boundary. The native Fork action and `/fork` both copy the source notebook and key-information state into the child, including item collapsed state and panel position. Workspace membership, groups, highlight stars, and model settings are not copied. A running turn is cut at its current boundary by the host.

### Workspace session groups

Groups are logical folders under one workspace, not real directories. They support up to three nesting levels, adding sessions, starting sessions inside a group, and dragging session cards onto a group. Groups and membership stay in local browser state and are rejected when they would cross workspaces.

### Session highlighting

A row star or the row menu's "mark as important" action adds a colored gradient surface and left edge bar to a session. The state is local and synchronized between browser windows. It does not alter session content or archive status.

### Active/unread priority, workspace pinning, and green running indicator

A running session or one of its running subagents, and a session with an unread completion, lead their workspace; a workspace containing any of them is promoted to the top of the sidebar. When a run finishes, the session and its workspace stay promoted while the result is unread. They also stay promoted while the user reads the result in the current view, and return to their original positions after the user leaves that session.

Using DSH's native session pin also promotes the session's workspace to the top. Unpinning the session lets the workspace fall back to its normal order unless it is still active, unread, or manually pinned. The workspace row's `…` or right-click menu offers "Pin workspace" / "Unpin workspace"; manual pins are browser-local and independent of native session pins.

Pinned workspaces (manual pins, or workspaces containing a natively pinned session) show a soft brand-tinted gradient on the workspace header row, distinguishing them from ordinary workspaces and from workspaces promoted only temporarily by running/unread activity. Unpinning restores the plain appearance.

Multiple promoted workspaces keep the host's relative order, and ordinary sessions keep DSH's order. The running spinner is green with a small glow; this is a display change only.

### Right-sidebar tab close

Right-click any dock tab for close current, close left, close right, or close all. The actions are attached to the dock tab menu rather than to a file-only path, so file, preview, terminal, and future dock tab kinds use the same actions. The dock's built-in close menu row is hidden to avoid two close-current entries; the tab's own X control remains available.

### Composer history

With the composer focused and empty, `↑` recalls the previous user message sent in the current session; `↓` walks forward again. The recalled text lands in the composer and stays editable. In a multi-line message the arrows first move the caret between lines and only switch history at the first or last line. Pressing `↓` past the newest message, or `Esc`, restores the draft that was there before history browsing started. Typing, pasting, or an IME burst leaves history mode so the edit is never overwritten, and a draft carrying attachments or references is not treated as an empty prompt. History comes from the session event log, so it survives a reload; only real user prompts are included, consecutive duplicates collapse, and the newest 100 are kept.

### In-session message search

On the chat page, `Ctrl+F` (`⌘F` on macOS) or the header search button opens a search panel for the current session. The search covers user prompts and AI reply text only; reasoning, tool calls, and system context are excluded, and matching is case-insensitive literal text.

The search command is registered with DSH's shortcut manager and appears in Settings → Shortcuts as "Search messages in this session", where it can be viewed, rebound, cleared, or reset to default; the header button tooltip reflects the currently effective keys. Desktop defaults are `Ctrl+F` / `⌘F`. Web profiles stay unbound by default because DSH rejects single-modifier browser shortcuts; assign an allowed combination in the shortcut settings or use the header search button.

The panel appears immediately, right-aligned just below the header search button; indexing and older-history loading run in the background without blocking typing.

Results are listed in conversation order with the role (You / AI), turn, and a highlighted snippet. `Enter` moves to the next result, `Shift+Enter` to the previous one, clicking a result jumps directly, and `Esc` or the close button dismisses the panel. Navigation uses DSH's turn navigator, automatically opens a folded reply group, and highlights the target message and occurrences. Earlier history is loaded as needed while the panel shows progress. Search reads the current session log without changing it or writing persistent state.

## Screenshots

![Per-session notebook](assets/screenshot-notebook.png)

![Key-information panel](assets/screenshot-key-info.png)

## Install

From npm (recommended: a prebuilt tarball, no build step on install):

```powershell
dsh plugin --profile desktop add dsh-handy
```

From the GitHub source:

```powershell
dsh plugin --profile desktop add https://github.com/dayutech/dsh-handy
```

Or from a local checkout:

```powershell
dsh plugin --profile desktop add D:\path\to\dsh-handy
```

Restart the matching DSH process and refresh the Web page.

## Compatibility

- DSH Web client.
- `engines.dsh`: `^0.3.0-rc.4`; verified on DSH `0.3.0-rc.4` (React 19 runtime, separate `uiSession.sessionStatus` service, `popupSelect` without `searchMode`).
- DSH decides third-party compatibility from `engines.dsh`; when the range misses the running version it skips the whole bundle layer and marks the plugin row incompatible, which looks like "installed, but nothing happens".
- Host half: `dsh.bundle.patch`; browser half: `dsh.client.platform: "web"`.

## Data and security

- Notebook, key information, and manual workspace pins are stored in the browser's `localStorage` under `dsh.handy.v1`.
- Key-information values are **plain text** and may contain credentials. Do not use a shared browser profile for secrets.
- "Inject again" sends the values as a user message into the current session; only do this in an environment allowed to handle them.
- Fork inheritance wraps `sessions.fork` to copy local notebook/key-information state into the child session.
- The plugin does not send this local state over its own network requests.

## Development

```powershell
npm install
npm run build
npm run check
npm run pack:dry
```

Market metadata and the upstream submission draft live in `market/dayutech__dsh-handy.yml`. Follow the [awesome-dsh-plugin contribution rules](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/blob/main/contributing.md) when submitting.

## License

MIT
