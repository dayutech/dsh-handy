# dsh-handy

A DeepSeek Harness Web plugin that adds per-session notes, a key-information entry anchored in the top-right session toolbar, prompt template management and injection, turn-level forks with notebook/key-information inheritance, workspace-scoped session groups, session highlighting, active/unread session and workspace prioritization, workspace pinning, composer history, in-session message search, skills management, open-in-terminal from the file browser, Markdown code-fence Run buttons, and bulk close actions for every right-sidebar tab.

[中文](README.md)

## Features

- **Per-session notebook** — a `对话 / 轨迹 / 笔记本` view with auto-saved local notes.
- **Key information** — integrated into the "Key information" group in the left column of the prompt-template center (no separate header button any more). Edit name/value/note in the right column, copy, delete, add presets, and use "Inject this item" / "Inject all" in started sessions.
- **Prompt templates** — the trigger sits above the composer beside the mode selector on a new session and moves to a sparkle icon in the top-right toolbar of a started session (visually distinct from the page icon used for Skills). It opens a large centered modal with two columns: template names and key-information items on the left, content on the right. The injection working copy can be fine-tuned without changing the stored template and optionally saved as a new template.
- **Fork inheritance** — native fork and `/fork` copy the source session's notebook and key information, including collapsed-item state.
- **Composer history** — `↑` in an empty composer recalls sent messages of the current session; `↓` walks forward and restores the pre-history draft. Editing leaves history mode.
- **In-session message search** — press `Ctrl+F` (`⌘F` on macOS; changeable in Settings → Shortcuts) on the chat page or use the header search button to find user prompts and AI replies (reasoning excluded), then jump to the matching turn; folded reply groups open automatically.
- **Skills management** — open the skills button in the session header to list, inspect, create, edit, delete, and toggle user, project, built-in, and custom-provider skills.
- **Open in terminal from the file browser** — right-click a file or folder in the right-sidebar file browser and choose "Open in terminal"; a right-sidebar terminal tab opens and changes into that folder (for a file: into its parent folder).
- **Run commands from Markdown code blocks** — `powershell`, `pwsh`, `ps1`, `cmd`, `bat`, `batch`, `bash`, `sh`, and `shell` code fences in right-sidebar Markdown previews get a native-style icon button beside the built-in wrap/copy actions; it opens the matching terminal in the current document's folder, pre-fills the command and waits for the user to press Enter.
- **Workspace session groups** — logical folders under a workspace, with up to three levels of nesting and drag-to-group support.
- **Session highlighting** — star important sessions from the row or the row menu.
- **Active/unread priority and workspace pinning** — a running, unread-completed, or just-read-but-still-open session leads its workspace, and that workspace moves to the top; pinning a session natively also pins its workspace. A manual pin/unpin workspace action is available in the workspace menu; pinned workspace headers carry a soft brand-tinted background.
- **Right-sidebar tab bulk close** — close current, left, right, or all tabs for every tab kind; the dock's built-in close menu row is hidden in favor of the plugin action.

## Feature details

### Per-session notebook

The notebook is a third conversation view tab next to the conversation and trajectory views. Every session has its own text area. Edits are saved locally after roughly 250 ms, flushed on blur and view changes, and restored after a reload. The view includes a character count, copy, and clear actions. Notes are browser-local and are not sent to the model unless you do so yourself.

### Key-information panel

Key information is no longer a separate header popover; it lives inside the prompt-template center (see "Prompt templates" below). Open the center and use the "Key information" group in the lower left column: its header shows the item count and a + button that creates a blank item; clicking a listed item switches the right column to its editor.

Each item stores a name, value, and optional note for targets, SSH, web, and database credentials, plus arbitrary custom items. The right editor exposes those three fields and writes changes into per-session state immediately; its header offers Copy and Delete (click twice to confirm). Quick-add presets below the fields create a new item of that kind and select it.

In started sessions the editor footer offers "Inject this item" (only the selected item) and "Inject all (n)" (all items with values); in a new blank session key information can still be edited, saved, and extended with presets, but injection buttons stay hidden until the session starts. Injection sends the selected item(s) and notes to the end of the current session queue; empty values are skipped. If another DSH process owns the session write handle, injection reports that the session is in use instead of failing silently. Values are plain local storage data and are only sent when you click inject. Legacy panel-position and per-item collapsed fields remain in stored state for compatibility but are no longer used by the UI.

### Prompt templates

On a new (blank) session, a "Prompt templates" chip is rendered above the composer beside the workspace and mode selectors; once the session has started, the entry moves to a sparkle icon in the session header's top-right utilities (left of the skills and search icons; the Skills entry keeps its page/lines glyph, so the two icons are distinct). The header icon shows a count badge when templates exist. Both locations open the same large modal, centered on screen over a dim backdrop with a maximum width of 980px and a maximum height of 680px. It closes via ×, Escape, clicking the backdrop, or clicking the trigger again.

The modal always has two columns. The left column (~250px) lists searchable template names only (no content mixing) and, below them, the current session's key-information items with a count and a + button. The right column shows the selected template's content or the selected key-information editor; with nothing selected it shows a placeholder and a "New template" button.

Templates: the + next to the left column's "Prompt templates" header opens a create form; "Edit original" in the right column opens the edit form for the stored template's title and content; "Delete template" requires a second confirming click. Both title and content are required.

Fine-tuning before injection: selecting a template shows a large editor containing a working copy of the template. Edits update only this working copy — the stored template stays untouched — and a "Tweaked" badge with a "Restore original" button appears. "Fill" writes the current working copy into the current session's composer draft (replacing an empty draft or appending with a newline when text already exists) and focuses the input; "Send" (started sessions only) injects the working copy as a user message into the session queue. Only "Edit original" changes the stored template. "Save as new template" expands a title input (default: the original title plus "copy") with confirm/cancel; confirming stores the current working copy as an independent new template and selects it while the original title and content stay unchanged. It also works without tweaks to duplicate a template. New sessions offer management, tweaking, save-as-new, and Fill; only started sessions offer Send and key-information injection, to avoid accidental sends. Failures such as a busy session are reported by toast. Templates are stored in the plugin's local `dsh.handy.v1` state under `promptTemplates` and sync across tabs of the same browser; forks do not duplicate the template list.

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

### Skills management

The skills button in the session header opens a modal listing the skills visible to the current session, separated into **User**, **Project**, and **Built-in** tabs with per-tab counts so user skills are never mixed with built-in skills; search filters within the active tab. Sources include user skills (`~/.dsh/skills`, `~/.agents/skills`), project skills (`.dsh/skills` and `.agents/skills` under the nearest `.git` root), and registry-provided built-in/custom/runtime skills.

Selecting a skill loads its whole directory as a file tree (folders first, multi-level hierarchy preserved). Folders can be clicked to expand or collapse (`▾` / `▸`). Every text document inside the directory can be viewed and edited — not only `SKILL.md`: `references/guide.md`, `references/deep/notes.txt`, `scripts/run.sh`, and so on. Save writes back to the original file; Revert discards unsaved edits.

Tree actions live in a right-click context menu, not a top toolbar. Right-click a folder to create a document or subfolder inside it, or delete that folder; right-click a file to create a document or folder beside it in the same directory, or delete that file; right-click the blank tree area or its title to create at the skill root. Creating only asks for a name in a small prompt (no full path needed). A document name without an extension gets `.md`; the new document is created empty, opens in the right editor, and receives focus so you can type immediately and hit Save. New folders appear under the level where they were created. Deleting a folder, document, or skill requires a second confirming click on the menu item (folder deletion is recursive). `SKILL.md` can be edited but not deleted as a regular document; right-clicking it offers "Delete skill". Binary files (images, archives, executables) and documents over 1 MB are listed by name only and are not editable as text.

Creating a skill only asks for the scope (user or project), a kebab-case name, and a description. On creation DSH generates `SKILL.md`, selects the new skill, and opens `SKILL.md` in the right editor with focus, ready for you to type the body and Save. Folders and reference documents are then added from the directory tree with the right-click flow above.

For writable skills the right editor shows one action row: "Revert", "Save", "Delete document", and "Delete skill". These are not duplicates: "Delete document" removes only the currently open non-`SKILL.md` document, while "Delete skill" deletes the entire skill (directory, all reference documents, and `SKILL.md`). Revert and Save affect only the open document. Built-in/custom provider skills are read-only: these actions are hidden and their documents cannot be edited.

The "Import .zip" button in the skills modal header is separate from new-skill creation. The archive must be created by packing a whole skill directory — one top-level folder (for example `my-skill/SKILL.md`) that may carry `references/`, `scripts/`, `assets/` and other resources with their directory hierarchy and binary contents preserved. An archive that only packs the standalone `SKILL.md` file (SKILL.md at the archive root) is rejected. Import validates frontmatter, skill name, and path safety (rejecting traversal, symlinks, encrypted or corrupt entries), never overwrites an existing same-name skill, and installs into the scope selected in the import pane (user or project). Archive size limit is 8 MB.

The detail view toggles "Model can auto-invoke" (`disable-model-invocation` frontmatter) and "User can invoke (/name)" (`user-invocable`). Same-name skills shadowed by another source are marked, and invalid frontmatter reports the specific error.

The browser half talks to an authenticated owner-only `/handy-skills` route registered on DSH's local web server by the plugin's Host half.

### Open in terminal and runnable Markdown code blocks

Right-click a directory or file in DSH's right-sidebar file browser to find "Open in terminal". A directory opens a terminal already inside that directory; a file is resolved to its absolute path and the terminal enters the file's parent directory. The terminal is DSH's own right-sidebar terminal tab (no separate console window) using DSH's currently selected default shell (for example PowerShell 7, Windows PowerShell, or cmd).

When a `.md` or `.markdown` document is opened through the right-sidebar file preview, code fences typed as `powershell`, `pwsh`, `ps1`, `cmd`, `bat`, `batch`, `bash`, `sh`, or `shell` get an extra icon button inside the block's own toolbar, placed left of the renderer's built-in Wrap and Copy icon buttons and styled with the same geometry and tokens (14 px play icon, 24×24 transparent ghost button, native secondary label colour, native hover background, native Tooltip with the short title "Run" / "Starting…", inside the same sticky header). PowerShell fences use Windows PowerShell, `pwsh` uses PowerShell 7 (falling back to the other if missing), `cmd` uses cmd, and bash-family fences use Git Bash or another detected bash; other languages such as python, javascript, or json get no button.

Clicking the Run icon opens a terminal tab of the matching type via DSH's `webTerminals` service, waits until it accepts input, first sends a `cd` command to enter **the current Markdown document's own directory**, then after a short pause types the fence's command onto the prompt **without pressing Enter**; you review it and press Enter yourself. If the document's Host absolute path is not resolved yet, no `cd` is sent and the command is typed in the Session's default directory. While starting, the button is disabled with a pulse on its icon. The `cd` command is shell-specific: PowerShell/pwsh uses `Set-Location -LiteralPath '…'`, cmd uses `cd /d "…"`, and bash uses the Git Bash POSIX path form `cd -- '…'`, with spaces and single quotes escaped. Single-line commands are typed verbatim. Bash-family multi-line commands are sent with bracketed paste so newlines stay in the editing buffer; PowerShell multi-line commands use backtick line continuation. Multi-line `cmd` blocks are refused with a toast asking you to make them a single line. Git Bash detection: on Windows the Host half probes the standard Git for Windows install locations (`Program Files\Git\bin\bash.exe`, `usr\bin\bash.exe`, `%LOCALAPPDATA%\Programs\Git\...`, Scoop's git directory, and `bin\bash.exe` under any Git root found through `git.exe` on PATH) and temporarily adds the found path to `terminalController.config.shellCandidates` so DSH's own shell discovery and validation accepts it (removed on unload). If no Git Bash/bash is found, a toast asks you to install Git for Windows or make Git Bash available in a standard install directory or on PATH, and no terminal opens. Missing PowerShell/cmd or a terminal readiness timeout is also reported by toast.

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

- Notebook, prompt templates, key information, and manual workspace pins are stored in the browser's `localStorage` under `dsh.handy.v1`.
- Key-information values are **plain text** and may contain credentials. Do not use a shared browser profile for secrets.
- "Inject this item" and "Inject all" send values as user messages into the current session; only do this in an environment allowed to handle them.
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
