/** Plugin CSS, injected once per document. */
const CSS = `
:root {
  --hy-brand: var(--dsw-alias-brand-primary, #4f6ef7);
  --hy-bg: var(--dsw-alias-bg-layer-1, #ffffff);
  --hy-bg-soft: var(--dsw-alias-bg-layer-2, #f7f8fa);
  --hy-border: var(--dsw-alias-border-l2, #e5e7eb);
  --hy-border-soft: var(--dsw-alias-border-l1, #eef0f3);
  --hy-text: var(--dsw-alias-label-primary, #1f2328);
  --hy-text-2: var(--dsw-alias-label-secondary, #5c6370);
  --hy-text-3: var(--dsw-alias-label-tertiary, #8b93a1);
  --hy-hover: var(--dsw-alias-interactive-bg-hover, rgba(0,0,0,.045));
  --hy-danger: var(--dsw-alias-state-error-primary, #dc2626);
  --hy-warn: var(--dsw-alias-state-warn-primary, #b45309);
  --hy-radius: var(--dsw-radius-lg, 10px);
  --hy-radius-sm: var(--dsw-radius-sm, 6px);
}
.hy-root, .hy-dashboard, .hy-toast, .hy-tab-menu-item {
  font-family: var(--dsw-font-family, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif);
}
/* The plugin supplies "close current" for every tab; hide the dockkit's
   built-in close row so the tab menu does not offer two close actions. */
[data-dockkit-tab-menu] [data-dockkit-menu-close] {
  display: none !important;
}
.hy-dashboard {
  box-sizing: border-box;
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  color: var(--hy-text);
  background: var(--dsw-specific-conversation-fill, var(--hy-bg));
}
.hy-head {
  flex: none;
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 22px 26px 12px;
}
.hy-head-mark {
  width: 34px;
  height: 34px;
  flex: none;
  border-radius: 10px;
  display: grid;
  place-items: center;
  color: #fff;
  background: linear-gradient(135deg, var(--hy-brand), color-mix(in srgb, var(--hy-brand) 55%, #8b5cf6));
  box-shadow: 0 6px 16px color-mix(in srgb, var(--hy-brand) 22%, transparent);
  font-size: 17px;
}
.hy-head-copy { min-width: 0; flex: 1; }
.hy-title { margin: 0; font-size: 18px; line-height: 24px; font-weight: 650; letter-spacing: .01em; }
.hy-subtitle { margin-top: 3px; color: var(--hy-text-3); font-size: 12px; line-height: 18px; }
.hy-tabs {
  flex: none;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 0 22px;
  border-bottom: 1px solid var(--hy-border-soft);
}
.hy-tab {
  appearance: none;
  border: 0;
  background: none;
  color: var(--hy-text-3);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  padding: 9px 11px 10px;
  border-radius: 8px 8px 0 0;
  cursor: pointer;
  position: relative;
}
.hy-tab:hover { color: var(--hy-text); background: var(--hy-hover); }
.hy-tab[data-active="true"] { color: var(--hy-text); font-weight: 600; }
.hy-tab[data-active="true"]::after {
  content: "";
  position: absolute;
  left: 9px;
  right: 9px;
  bottom: -1px;
  height: 2px;
  border-radius: 2px;
  background: var(--hy-brand);
}
.hy-tab-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 17px;
  height: 17px;
  padding: 0 5px;
  margin-left: 5px;
  border-radius: 999px;
  background: var(--hy-hover);
  color: var(--hy-text-3);
  font-size: 10px;
  font-weight: 600;
}
.hy-body {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 18px 22px 32px;
  scrollbar-gutter: stable;
}
.hy-body-inner { max-width: 900px; margin: 0 auto; }
.hy-toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}
.hy-segment {
  display: inline-flex;
  align-items: center;
  padding: 2px;
  border: 1px solid var(--hy-border-soft);
  border-radius: 999px;
  background: var(--hy-bg-soft);
}
.hy-segment button {
  appearance: none;
  border: 0;
  background: none;
  color: var(--hy-text-3);
  font: inherit;
  font-size: 12px;
  line-height: 18px;
  padding: 5px 10px;
  border-radius: 999px;
  cursor: pointer;
}
.hy-segment button[data-active="true"] {
  color: var(--hy-text);
  background: var(--hy-bg);
  box-shadow: 0 1px 3px rgba(0,0,0,.08);
}
.hy-input {
  box-sizing: border-box;
  min-width: 0;
  height: 32px;
  flex: 1;
  border: 1px solid var(--hy-border);
  border-radius: 8px;
  background: var(--hy-bg);
  color: var(--hy-text);
  font: inherit;
  font-size: 13px;
  padding: 0 10px;
  outline: none;
}
.hy-input:focus { border-color: var(--hy-brand); box-shadow: 0 0 0 3px color-mix(in srgb, var(--hy-brand) 15%, transparent); }
.hy-btn {
  appearance: none;
  border: 1px solid var(--hy-border);
  background: var(--hy-bg);
  color: var(--hy-text);
  font: inherit;
  font-size: 12px;
  line-height: 18px;
  height: 32px;
  padding: 0 12px;
  border-radius: 8px;
  cursor: pointer;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.hy-btn:hover { background: var(--hy-hover); }
.hy-btn-primary {
  border-color: transparent;
  background: var(--hy-brand);
  color: #fff;
}
.hy-btn-primary:hover { filter: brightness(.95); background: var(--hy-brand); }
.hy-btn-ghost { border-color: transparent; background: transparent; color: var(--hy-text-2); }
.hy-btn-ghost:hover { background: var(--hy-hover); color: var(--hy-text); }
.hy-btn-danger { color: var(--hy-danger); }
.hy-btn-danger-text { background: transparent; color: var(--hy-danger); border-color: transparent; }
.hy-btn-danger-text:hover { background: color-mix(in srgb, var(--hy-danger) 12%, transparent); }
.hy-btn-sm { height: 26px; padding: 0 8px; font-size: 11px; border-radius: 6px; }
.hy-icon-btn {
  appearance: none;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: none;
  color: var(--hy-text-3);
  cursor: pointer;
  display: inline-grid;
  place-items: center;
  font-size: 14px;
  line-height: 1;
}
.hy-icon-btn:hover { background: var(--hy-hover); color: var(--hy-text); }
.hy-empty {
  border: 1px dashed var(--hy-border);
  border-radius: 12px;
  padding: 30px 20px;
  text-align: center;
  color: var(--hy-text-3);
  font-size: 13px;
  line-height: 20px;
  background: color-mix(in srgb, var(--hy-bg-soft) 55%, transparent);
}
.hy-hint { color: var(--hy-text-3); font-size: 11px; line-height: 17px; }
.hy-group {
  border: 1px solid var(--hy-border-soft);
  border-radius: 12px;
  background: var(--hy-bg);
  margin-bottom: 10px;
  overflow: hidden;
}
.hy-group-head {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 11px 12px;
  cursor: pointer;
  user-select: none;
}
.hy-group-head:hover { background: var(--hy-hover); }
.hy-group-name { flex: 1; min-width: 0; font-size: 13px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hy-group-count { color: var(--hy-text-3); font-size: 11px; }
.hy-group-body { border-top: 1px solid var(--hy-border-soft); padding: 6px; }
.hy-session-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 8px;
  border-radius: 8px;
  cursor: pointer;
}
.hy-session-row:hover { background: var(--hy-hover); }
.hy-session-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--hy-border); flex: none; }
.hy-session-row[data-highlight="true"] .hy-session-dot { background: var(--hy-brand); box-shadow: 0 0 0 3px color-mix(in srgb, var(--hy-brand) 14%, transparent); }
.hy-session-copy { min-width: 0; flex: 1; }
.hy-session-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; color: var(--hy-text); }
.hy-session-meta { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 10px; color: var(--hy-text-3); margin-top: 1px; }
.hy-session-actions { display: flex; align-items: center; gap: 2px; opacity: 0; transition: opacity .12s; }
.hy-session-row:hover .hy-session-actions, .hy-session-row:focus-within .hy-session-actions { opacity: 1; }
.hy-star { color: var(--hy-warn); }
.hy-star[data-on="false"] { color: var(--hy-text-3); }
.hy-pending {
  border: 1px solid color-mix(in srgb, var(--hy-brand) 30%, var(--hy-border));
  background: color-mix(in srgb, var(--hy-brand) 5%, var(--hy-bg));
  border-radius: 12px;
  padding: 12px 14px;
  margin-bottom: 12px;
}
.hy-pending-title { font-size: 12px; line-height: 18px; color: var(--hy-text-2); margin-bottom: 8px; }
.hy-pending-list { display: flex; flex-wrap: wrap; gap: 6px; }
.hy-row-action {
  appearance: none;
  border: 0;
  background: none;
  width: 16px;
  height: 16px;
  padding: 0;
  display: inline-grid;
  place-items: center;
  border-radius: 4px;
  color: var(--hy-text-3);
  cursor: pointer;
  font-size: 12px;
  line-height: 1;
}
.hy-row-action:hover { color: var(--hy-warn); background: var(--hy-hover); }
.hy-row-action[data-on="true"] { color: var(--hy-warn); }
.hy-tab-menu-item {
  appearance: none;
  border: 0;
  background: none;
  color: var(--hy-text);
  font: inherit;
  font-size: 12px;
  line-height: 26px;
  text-align: left;
  width: 100%;
  padding: 0 10px;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 7px;
}
.hy-tab-menu-item:hover { background: var(--hy-hover); }
.hy-tab-menu-item:disabled { color: var(--hy-text-3); cursor: default; background: none; }
.hy-menu-sep { height: 1px; background: var(--hy-border-soft); margin: 4px 6px; }
.hy-toast {
  position: fixed;
  left: 50%;
  bottom: 28px;
  transform: translateX(-50%);
  z-index: 2147483000;
  max-width: min(460px, calc(100vw - 32px));
  padding: 9px 14px;
  border-radius: 10px;
  background: var(--hy-text);
  color: var(--hy-bg);
  box-shadow: 0 10px 30px rgba(0,0,0,.22);
  font-size: 12px;
  line-height: 18px;
  display: flex;
  align-items: center;
  gap: 8px;
  animation: hy-toast-in .16s ease-out;
  pointer-events: none;
}
.hy-toast[data-kind="error"] { background: var(--hy-danger); color: #fff; }
@keyframes hy-toast-in { from { opacity: 0; transform: translate(-50%, 6px); } to { opacity: 1; transform: translate(-50%, 0); } }
.hy-groups {
  display: flex;
  flex-direction: column;
  gap: 1px;
  margin: 2px 0 4px;
  min-width: 0;
}
.hy-group-row {
  box-sizing: border-box;
  height: 30px;
  display: flex;
  align-items: center;
  gap: 6px;
  padding-right: 8px;
  border-radius: var(--dsw-radius-md);
  color: var(--hy-text);
  cursor: pointer;
  user-select: none;
}
.hy-group-row:hover { background: var(--hy-hover); }
.hy-group-row[data-handy-drop="true"] {
  background: color-mix(in srgb, var(--hy-brand) 16%, transparent);
  outline: 1px dashed var(--hy-brand);
  outline-offset: -1px;
}
.hy-group-row[data-handy-drop="invalid"] {
  background: color-mix(in srgb, var(--hy-danger) 12%, transparent);
  outline: 1px dashed var(--hy-danger);
  outline-offset: -1px;
}
[data-handy-draggable="true"] { cursor: grab; }
[data-handy-dragging="true"] { opacity: .55; }
.hy-group-chevron { width: 14px; flex: none; color: var(--hy-text-3); font-size: 10px; text-align: center; }
.hy-group-folder { width: 16px; height: 16px; flex: none; color: var(--hy-text-3); display: inline-flex; align-items: center; justify-content: center; }
.hy-group-row[data-current="true"] .hy-group-folder { color: var(--hy-brand); }
.hy-group-name {
  min-width: 0;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
  line-height: 20px;
}
.hy-group-count {
  flex: none;
  color: var(--hy-text-3);
  font-size: 10px;
  line-height: 16px;
}
.hy-group-menu, .hy-gsession-menu {
  appearance: none;
  border: 0;
  background: none;
  width: 18px;
  height: 18px;
  flex: none;
  padding: 0;
  border-radius: 4px;
  color: var(--hy-text-3);
  cursor: pointer;
  display: inline-grid;
  place-items: center;
  font-size: 13px;
  line-height: 1;
  opacity: .45;
}
.hy-group-row:hover .hy-group-menu, .hy-group-row:focus-within .hy-group-menu,
.hy-gsession:hover .hy-gsession-menu, .hy-gsession:focus-within .hy-gsession-menu { opacity: 1; }
.hy-group-menu:hover, .hy-gsession-menu:hover { color: var(--hy-text); background: var(--hy-hover); }
.hy-gsession {
  box-sizing: border-box;
  height: 30px;
  display: flex;
  align-items: center;
  gap: 6px;
  padding-right: 8px;
  border-radius: var(--dsw-radius-md);
  color: var(--hy-text);
  cursor: pointer;
  user-select: none;
}
.hy-gsession:hover { background: var(--hy-hover); }
.hy-gsession[data-current="true"] { background: var(--dsw-alias-interactive-bg-hover); }
.hy-gsession[data-highlight="true"] { background: linear-gradient(90deg, color-mix(in srgb, var(--hy-brand) 14%, transparent), transparent 75%); box-shadow: inset 2px 0 0 var(--hy-brand); }
.hy-gsession-dot { width: 7px; height: 7px; flex: none; border-radius: 50%; background: var(--hy-border); }
.hy-gsession[data-highlight="true"] .hy-gsession-dot { background: var(--hy-brand); }
.hy-gsession-title { min-width: 0; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 13px; line-height: 20px; }
.hy-gsession-time { flex: none; color: var(--hy-text-3); font-size: 10px; line-height: 16px; }
.hy-gsession-star {
  appearance: none;
  border: 0;
  background: none;
  width: 18px;
  height: 18px;
  flex: none;
  padding: 0;
  border-radius: 4px;
  color: var(--hy-text-3);
  cursor: pointer;
  display: inline-grid;
  place-items: center;
  font-size: 12px;
  line-height: 1;
  opacity: 0;
}
.hy-gsession:hover .hy-gsession-star, .hy-gsession:focus-within .hy-gsession-star { opacity: 1; }
.hy-gsession-star[data-on="true"] { color: var(--hy-warn); opacity: 1; }
.hy-menu {
  position: fixed;
  z-index: 2147483000;
  min-width: 190px;
  max-width: 300px;
  padding: 5px;
  border: 1px solid var(--hy-border);
  border-radius: 10px;
  background: var(--hy-bg);
  box-shadow: 0 12px 34px rgba(0,0,0,.18);
  color: var(--hy-text);
}
.hy-menu-item {
  appearance: none;
  border: 0;
  background: none;
  width: 100%;
  height: 30px;
  padding: 0 9px;
  border-radius: 7px;
  color: var(--hy-text);
  font: inherit;
  font-size: 12px;
  line-height: 30px;
  text-align: left;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 7px;
  white-space: nowrap;
}
.hy-menu-item:hover { background: var(--hy-hover); }
.hy-menu-item[data-danger="true"] { color: var(--hy-danger); }
.hy-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 2147483000;
  display: grid;
  place-items: center;
  padding: 20px;
  background: rgba(0,0,0,.25);
}
.hy-modal {
  width: min(400px, 100%);
  box-sizing: border-box;
  border: 1px solid var(--hy-border);
  border-radius: 14px;
  background: var(--hy-bg);
  box-shadow: 0 20px 60px rgba(0,0,0,.22);
  padding: 18px;
  color: var(--hy-text);
}
.hy-modal-title { margin: 0; font-size: 15px; line-height: 22px; font-weight: 650; }
.hy-modal-desc { margin-top: 5px; color: var(--hy-text-3); font-size: 12px; line-height: 18px; }
.hy-modal-list { margin: 12px 0 0; max-height: 280px; overflow: auto; display: flex; flex-direction: column; gap: 3px; }
.hy-modal-option {
  appearance: none;
  border: 0;
  background: none;
  color: var(--hy-text);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  text-align: left;
  padding: 8px 10px;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
}
.hy-modal-option:hover { background: var(--hy-hover); }
.hy-modal-option-detail { margin-left: auto; color: var(--hy-text-3); font-size: 10px; }
.hy-modal-actions { margin-top: 14px; display: flex; justify-content: flex-end; gap: 8px; }
.hy-modal-error { margin-top: 7px; color: var(--hy-danger); font-size: 11px; line-height: 16px; min-height: 16px; }
.hy-modal .hy-input { width: 100%; margin-top: 12px; }
[data-handy-running="true"] [data-state="ongoing"],
[data-handy-running="true"] svg[data-state="ongoing"] {
  color: #22c55e !important;
  filter: drop-shadow(0 0 3px rgba(34, 197, 94, .45));
}
/* DSH 0.3 renders the running indicator as a span[data-state="ongoing"]
   containing a rotating rotor. Keep that rotation explicit so it still
   turns when the host's reduced-motion media query disables animations. */
[data-handy-running="true"] [data-state="ongoing"] > span:nth-child(2) {
  animation: dsh-handy-running-rotate 1.5s linear infinite !important;
  will-change: transform !important;
}
@keyframes dsh-handy-running-rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
/* Pinned Workspaces keep a soft brand tint on their header row so they can
   be told apart from running/unread Workspaces, which only visit the top. */
[data-row-key^="workspace:"][data-handy-workspace-pinned="true"] {
  background: linear-gradient(
    90deg,
    color-mix(in srgb, var(--hy-brand) 9%, transparent),
    color-mix(in srgb, var(--hy-brand) 4%, transparent)
  ) !important;
}
[data-row-key^="workspace:"][data-handy-workspace-pinned="true"]:hover {
  background: linear-gradient(
    90deg,
    color-mix(in srgb, var(--hy-brand) 13%, transparent),
    color-mix(in srgb, var(--hy-brand) 7%, transparent)
  ) !important;
}
[data-handy-highlight="true"] {
  background: linear-gradient(90deg, color-mix(in srgb, var(--hy-brand) 15%, transparent), transparent 72%) !important;
  box-shadow: inset 2px 0 0 var(--hy-brand);
}
[data-handy-highlight="true"]:hover {
  background: linear-gradient(90deg, color-mix(in srgb, var(--hy-brand) 21%, transparent), var(--hy-hover) 85%) !important;
}
[data-handy-highlight="true"] .hy-star, [data-handy-highlight="true"] .hy-row-action[data-on="true"] { color: var(--hy-warn); }
body[data-ds-dark-theme] .hy-dashboard { background: var(--dsw-specific-conversation-fill, #17181b); }

/* Notebook tab ---------------------------------------------------------- */
.hy-notebook {
  box-sizing: border-box;
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 22px 28px 26px;
  background: var(--dsw-alias-bg-base);
  color: var(--hy-text);
}
.hy-notebook-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 11px;
  border-bottom: 1px solid var(--hy-border);
}
.hy-notebook-head-copy { min-width: 0; }
.hy-notebook-title { margin: 0; font-size: 17px; line-height: 24px; font-weight: 650; }
.hy-notebook-hint { margin-top: 3px; color: var(--hy-text-3); font-size: 11px; line-height: 16px; }
.hy-notebook-count { flex: none; color: var(--hy-text-3); font-size: 11px; }
.hy-notebook-editor {
  box-sizing: border-box;
  flex: 1;
  width: 100%;
  min-height: 260px;
  resize: none;
  border: 1px solid var(--hy-border);
  border-radius: 12px;
  outline: none;
  padding: 14px 16px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--hy-text);
  font: 13px/1.75 var(--dsw-font-family, Inter, sans-serif);
  transition: border-color .12s, box-shadow .12s;
}
.hy-notebook-editor::placeholder { color: var(--hy-text-3); }
.hy-notebook-editor:focus {
  border-color: color-mix(in srgb, var(--hy-brand) 55%, var(--hy-border));
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--hy-brand) 10%, transparent);
}
.hy-notebook-foot { display: flex; align-items: center; gap: 8px; }
.hy-notebook-saved { margin-left: auto; color: var(--hy-text-3); font-size: 10px; }

/* Prompt center: trigger buttons + centered two-column modal ------------- */
.hy-tpl-trigger {
  appearance: none;
  border: 0;
  background: transparent;
  cursor: pointer;
  font: inherit;
  color: var(--hy-text);
  position: relative;
  flex: none;
}
.hy-tpl-hero-trigger {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
  max-width: min(100%, 240px);
  min-height: 28px;
  padding: 0 8px;
  border-radius: var(--dsw-radius-sm, 6px);
  color: var(--dsw-alias-label-primary, var(--hy-text));
  font-size: 13px;
  line-height: 20px;
  font-weight: 500;
  white-space: nowrap;
}
.hy-tpl-hero-trigger:hover,
.hy-tpl-hero-trigger[aria-expanded="true"] {
  background: var(--dsw-alias-interactive-bg-hover, var(--hy-hover));
}
.hy-tpl-trigger-icon { flex: none; display: inline-grid; place-items: center; color: currentColor; }
.hy-tpl-trigger-label { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hy-tpl-trigger-chevron { flex: none; display: inline-grid; place-items: center; color: currentColor; opacity: .78; }
.hy-tpl-header-trigger {
  display: inline-grid;
  place-items: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border-radius: 8px;
  color: var(--hy-text-2);
}
.hy-tpl-header-trigger:hover,
.hy-tpl-header-trigger[aria-expanded="true"] {
  background: var(--hy-hover);
  color: var(--hy-text);
}
.hy-tpl-trigger-dot {
  position: absolute;
  top: -3px;
  right: -3px;
  min-width: 15px;
  height: 15px;
  padding: 0 3px;
  box-sizing: border-box;
  border-radius: 999px;
  display: inline-grid;
  place-items: center;
  background: var(--hy-brand);
  color: #fff;
  font-size: 9px;
  line-height: 15px;
  font-weight: 600;
  pointer-events: none;
}
.hy-tpl-backdrop {
  position: fixed;
  inset: 0;
  z-index: 2147483100;
  display: grid;
  place-items: center;
  padding: 24px;
  background: rgba(0, 0, 0, .32);
}
.hy-tpl-modal {
  width: min(980px, 100%);
  height: min(680px, 88vh);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--hy-border);
  border-radius: 14px;
  background: var(--hy-bg);
  color: var(--hy-text);
  box-shadow: 0 24px 70px rgba(0, 0, 0, .28);
  font-family: var(--dsw-font-family, ui-sans-serif, system-ui, sans-serif);
}
.hy-tpl-modal-head {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 13px 16px 12px;
  border-bottom: 1px solid var(--hy-border-soft);
}
.hy-tpl-modal-head-copy { display: flex; align-items: center; gap: 8px; min-width: 0; }
.hy-tpl-modal-icon { display: inline-grid; place-items: center; color: var(--hy-brand); flex: none; }
.hy-tpl-modal-title { font-size: 15px; line-height: 22px; font-weight: 650; color: var(--hy-text); white-space: nowrap; }
.hy-tpl-modal-count { font-size: 11px; line-height: 16px; color: var(--hy-text-3); white-space: nowrap; }
.hy-tpl-modal-close {
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--hy-text-3);
  width: 28px;
  height: 28px;
  border-radius: 8px;
  font-size: 18px;
  line-height: 28px;
  cursor: pointer;
  flex: none;
}
.hy-tpl-modal-close:hover { background: var(--hy-hover); color: var(--hy-text); }
.hy-tpl-modal-body { flex: 1; min-height: 0; display: flex; }
.hy-tpl-left {
  flex: none;
  width: 250px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  border-right: 1px solid var(--hy-border-soft);
  background: color-mix(in srgb, var(--hy-bg-soft) 55%, transparent);
}
.hy-tpl-search { flex: none; padding: 10px 10px 8px; }
.hy-tpl-search-input {
  width: 100%;
  box-sizing: border-box;
  height: 30px;
  padding: 0 9px;
  border: 1px solid var(--hy-border);
  border-radius: 8px;
  background: var(--hy-bg);
  color: var(--hy-text);
  font: inherit;
  font-size: 12px;
  outline: none;
}
.hy-tpl-search-input:focus { border-color: var(--hy-brand); }
.hy-tpl-left-scroll {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 2px 8px 14px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.hy-tpl-group-head {
  flex: none;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 4px 4px;
  margin-top: 4px;
}
.hy-tpl-group-head-keys { margin-top: 14px; }
.hy-tpl-group-title { font-size: 11px; line-height: 16px; font-weight: 600; color: var(--hy-text-2); white-space: nowrap; }
.hy-tpl-group-count {
  font-size: 10px;
  line-height: 15px;
  color: var(--hy-text-3);
  margin-right: auto;
  white-space: nowrap;
}
.hy-tpl-group-add {
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--hy-text-3);
  width: 22px;
  height: 22px;
  border-radius: 6px;
  font-size: 15px;
  line-height: 1;
  cursor: pointer;
  flex: none;
  display: inline-grid;
  place-items: center;
  padding: 0;
}
.hy-tpl-group-add:hover:not(:disabled) { background: var(--hy-hover); color: var(--hy-brand); }
.hy-tpl-group-add:disabled { opacity: .45; cursor: default; }
.hy-tpl-left-empty {
  padding: 6px 6px 8px;
  font-size: 11px;
  line-height: 16px;
  color: var(--hy-text-3);
  word-break: break-word;
}
.hy-tpl-name-list { display: flex; flex-direction: column; gap: 2px; }
.hy-tpl-name-item {
  appearance: none;
  flex: none;
  width: 100%;
  box-sizing: border-box;
  border: 0;
  background: transparent;
  color: var(--hy-text);
  text-align: left;
  font: inherit;
  font-size: 12px;
  line-height: 18px;
  padding: 7px 9px;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.hy-tpl-name-item:hover { background: var(--hy-hover); }
.hy-tpl-name-item[data-active="true"] {
  background: color-mix(in srgb, var(--hy-brand) 13%, transparent);
  box-shadow: inset 2px 0 0 var(--hy-brand);
  font-weight: 600;
}
.hy-tpl-name-text { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hy-tpl-right { flex: 1; min-width: 0; min-height: 0; display: flex; flex-direction: column; }
.hy-tpl-detail {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 14px 16px 12px;
  box-sizing: border-box;
}
.hy-tpl-detail-head {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  min-width: 0;
}
.hy-tpl-detail-title {
  font-size: 15px;
  line-height: 22px;
  font-weight: 650;
  color: var(--hy-text);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.hy-tpl-detail-actions { display: flex; align-items: center; gap: 2px; flex: none; }
.hy-tpl-link {
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--hy-text-2);
  font: inherit;
  font-size: 11px;
  line-height: 16px;
  padding: 3px 6px;
  border-radius: 6px;
  cursor: pointer;
  white-space: nowrap;
}
.hy-tpl-link:hover:not(:disabled) { background: var(--hy-hover); color: var(--hy-text); }
.hy-tpl-link:disabled { opacity: .45; cursor: default; }
.hy-tpl-link-danger { color: var(--hy-danger); }
.hy-tpl-link-danger:hover:not(:disabled) { background: color-mix(in srgb, var(--hy-danger) 10%, transparent); color: var(--hy-danger); }
.hy-tpl-link-danger[data-confirm="true"] { background: color-mix(in srgb, var(--hy-danger) 14%, transparent); }
.hy-tpl-work-head { flex: none; display: flex; align-items: center; gap: 8px; }
.hy-tpl-label { font-size: 11px; line-height: 16px; color: var(--hy-text-3); font-weight: 500; }
.hy-tpl-badge-tweaked {
  font-size: 10px;
  line-height: 14px;
  padding: 1px 6px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--hy-brand) 14%, transparent);
  color: var(--hy-brand);
  font-weight: 600;
  white-space: nowrap;
}
.hy-tpl-work {
  flex: 1;
  min-height: 150px;
  width: 100%;
  box-sizing: border-box;
  resize: none;
  padding: 12px 13px;
  border: 1px solid var(--hy-border);
  border-radius: 10px;
  background: var(--hy-bg-soft);
  color: var(--hy-text);
  font: 12.5px/19px ui-monospace, "Cascadia Code", Consolas, monospace;
  outline: none;
  white-space: pre-wrap;
}
.hy-tpl-work:focus, .hy-tpl-textarea:focus, .hy-tpl-input:focus { border-color: var(--hy-brand); }
.hy-tpl-tweak-hint { flex: none; font-size: 10px; line-height: 15px; color: var(--hy-text-3); word-break: break-word; }
.hy-tpl-saveas {
  flex: none;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px 11px;
  border: 1px dashed color-mix(in srgb, var(--hy-brand) 42%, var(--hy-border));
  border-radius: 10px;
  background: color-mix(in srgb, var(--hy-brand) 5%, transparent);
}
.hy-tpl-saveas-hint { font-size: 11px; line-height: 16px; color: var(--hy-text-2); word-break: break-word; }
.hy-tpl-saveas-row { display: flex; align-items: center; gap: 6px; }
.hy-tpl-saveas-row .hy-tpl-input { flex: 1; min-width: 0; }
.hy-tpl-input {
  width: 100%;
  box-sizing: border-box;
  height: 30px;
  padding: 0 9px;
  border: 1px solid var(--hy-border);
  border-radius: 8px;
  background: var(--hy-bg-soft);
  color: var(--hy-text);
  font: inherit;
  font-size: 12px;
  outline: none;
}
.hy-tpl-saveas .hy-tpl-input { background: var(--hy-bg); }
.hy-tpl-textarea {
  width: 100%;
  box-sizing: border-box;
  resize: vertical;
  min-height: 180px;
  padding: 10px 11px;
  border: 1px solid var(--hy-border);
  border-radius: 10px;
  background: var(--hy-bg-soft);
  color: var(--hy-text);
  font: 12.5px/19px ui-monospace, "Cascadia Code", Consolas, monospace;
  outline: none;
}
.hy-tpl-detail-foot {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  padding-top: 2px;
}
.hy-tpl-detail-foot-left, .hy-tpl-detail-foot-right { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.hy-tpl-btn {
  appearance: none;
  border: 1px solid var(--hy-border);
  background: transparent;
  color: var(--hy-text-2);
  font: inherit;
  font-size: 11px;
  line-height: 16px;
  height: 28px;
  padding: 0 10px;
  border-radius: 7px;
  cursor: pointer;
  white-space: nowrap;
}
.hy-tpl-btn:hover:not(:disabled) { background: var(--hy-hover); color: var(--hy-text); }
.hy-tpl-btn:disabled { opacity: .5; cursor: default; }
.hy-tpl-btn-primary {
  background: color-mix(in srgb, var(--hy-brand) 13%, transparent);
  border-color: color-mix(in srgb, var(--hy-brand) 38%, var(--hy-border));
  color: var(--hy-brand);
  font-weight: 600;
}
.hy-tpl-btn-primary:hover:not(:disabled) { background: color-mix(in srgb, var(--hy-brand) 20%, transparent); color: var(--hy-brand); }
.hy-tpl-btn-danger { color: var(--hy-danger); border-color: color-mix(in srgb, var(--hy-danger) 30%, var(--hy-border)); }
.hy-tpl-btn-danger[data-confirm="true"] { background: color-mix(in srgb, var(--hy-danger) 12%, transparent); }
.hy-tpl-view-foot-hint { flex: none; font-size: 10px; line-height: 15px; color: var(--hy-text-3); }
.hy-tpl-error { font-size: 11px; line-height: 16px; color: var(--hy-danger); word-break: break-word; }
.hy-tpl-form { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 10px; }
.hy-tpl-field { display: flex; flex-direction: column; gap: 4px; flex: none; }
.hy-tpl-field-grow { flex: 1; min-height: 0; }
.hy-tpl-field-grow .hy-tpl-textarea { flex: 1; min-height: 160px; resize: none; }
.hy-tpl-form-foot { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.hy-tpl-form-actions { display: flex; gap: 6px; margin-left: auto; }
.hy-tpl-empty-center {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 24px;
  text-align: center;
  color: var(--hy-text-3);
}
.hy-tpl-empty-title { font-size: 13px; line-height: 20px; font-weight: 600; color: var(--hy-text-2); }
.hy-tpl-empty-hint { font-size: 11px; line-height: 17px; }
.hy-tpl-key-panel .hy-tpl-field-grow { flex: 1; min-height: 110px; }
.hy-tpl-key-fields { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 10px; overflow: auto; padding-right: 2px; }
.hy-tpl-key-value-area { min-height: 100px; resize: none; flex: 1; }
.hy-tpl-key-presets { flex: none; display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.hy-tpl-key-preset-row { display: flex; flex-wrap: wrap; gap: 5px; }
.hy-tpl-key-preset {
  appearance: none;
  border: 1px solid var(--hy-border);
  border-radius: 999px;
  background: transparent;
  color: var(--hy-text-2);
  padding: 3px 9px;
  cursor: pointer;
  font: inherit;
  font-size: 10px;
  line-height: 15px;
  white-space: nowrap;
}
.hy-tpl-key-preset:hover:not(:disabled) { color: var(--hy-brand); border-color: color-mix(in srgb, var(--hy-brand) 45%, var(--hy-border)); }
.hy-tpl-key-preset:disabled { opacity: .5; cursor: default; }
.hy-tpl-key-hint { flex: none; font-size: 10px; line-height: 15px; color: var(--hy-text-3); word-break: break-word; }
.hy-tpl-key-foot-right { margin-left: auto; }
@media (max-width: 720px) {
  .hy-tpl-backdrop { padding: 12px; }
  .hy-tpl-modal { height: 90vh; }
  .hy-tpl-left { width: 180px; }
  .hy-tpl-detail { padding: 12px 12px 10px; }
  .hy-tpl-modal-count { display: none; }
}
.hy-search-trigger {
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--hy-text-2);
  width: 28px;
  height: 28px;
  border-radius: 8px;
  display: inline-grid;
  place-items: center;
  cursor: pointer;
  padding: 0;
}
.hy-search-trigger:hover, .hy-search-trigger[aria-expanded="true"] {
  background: var(--hy-hover);
  color: var(--hy-text);
}
.hy-search-panel {
  position: fixed;
  z-index: 2147483000;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  border: 1px solid var(--hy-border);
  border-radius: 14px;
  background: var(--hy-bg);
  color: var(--hy-text);
  box-shadow: 0 16px 44px rgba(0,0,0,.20);
  font-family: var(--dsw-font-family, ui-sans-serif, system-ui, sans-serif);
  overflow: hidden;
}
.hy-search-row {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 8px 8px 8px 11px;
}
.hy-search-icon {
  flex: none;
  display: inline-grid;
  place-items: center;
  color: var(--hy-text-3);
}
.hy-search-input {
  flex: 1;
  min-width: 0;
  height: 30px;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--hy-text);
  font: inherit;
  font-size: 13px;
  padding: 0 4px;
}
.hy-search-input::placeholder { color: var(--hy-text-3); }
.hy-search-input::-webkit-search-cancel-button { display: none; }
.hy-search-status {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--hy-text-3);
  font-size: 11px;
  white-space: nowrap;
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
}
.hy-search-spinner {
  width: 10px;
  height: 10px;
  border: 1.5px solid color-mix(in srgb, var(--hy-brand) 30%, transparent);
  border-top-color: var(--hy-brand);
  border-radius: 50%;
  animation: hy-search-spin .8s linear infinite;
}
@keyframes hy-search-spin { to { transform: rotate(360deg); } }
.hy-search-nav {
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--hy-text-2);
  width: 26px;
  height: 26px;
  border-radius: 7px;
  display: inline-grid;
  place-items: center;
  cursor: pointer;
  padding: 0;
  flex: none;
}
.hy-search-nav:hover:not(:disabled) {
  background: var(--hy-hover);
  color: var(--hy-text);
}
.hy-search-nav:disabled { opacity: .35; cursor: default; }
.hy-search-results {
  display: flex;
  flex-direction: column;
  gap: 2px;
  max-height: min(360px, 50vh);
  overflow: auto;
  padding: 4px 6px 6px;
  border-top: 1px solid var(--hy-border-soft);
}
.hy-search-result {
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--hy-text);
  text-align: left;
  font: inherit;
  padding: 8px 9px;
  border-radius: 9px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.hy-search-result:hover { background: var(--hy-hover); }
.hy-search-result[data-active="true"] {
  background: color-mix(in srgb, var(--hy-brand) 13%, transparent);
  box-shadow: inset 2px 0 0 var(--hy-brand);
}
.hy-search-result-head {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 10px;
  line-height: 15px;
  color: var(--hy-text-3);
}
.hy-search-role {
  display: inline-flex;
  align-items: center;
  padding: 1px 6px;
  border-radius: 999px;
  font-weight: 600;
  background: var(--hy-bg-soft);
  color: var(--hy-text-2);
}
.hy-search-role[data-role="user"] { color: var(--hy-brand); }
.hy-search-role[data-role="assistant"] { color: #16a34a; }
.hy-search-turn { font-weight: 500; }
.hy-search-count { margin-left: auto; }
.hy-search-snippet {
  font-size: 12px;
  line-height: 18px;
  color: var(--hy-text-2);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-break: break-word;
}
.hy-search-snippet mark {
  background: #fde68a;
  color: #1f2328;
  padding: 0 1px;
  border-radius: 2px;
}
.hy-search-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 12px 8px;
  border-top: 1px solid var(--hy-border-soft);
  color: var(--hy-text-3);
  font-size: 10px;
  line-height: 15px;
}
.hy-search-hint { min-width: 0; }
.hy-search-warning { color: var(--hy-warn); }
.hy-search-total { white-space: nowrap; }
.hy-search-hit {
  outline: 2px solid color-mix(in srgb, var(--hy-brand) 65%, transparent);
  outline-offset: 2px;
  border-radius: 10px;
  background: color-mix(in srgb, var(--hy-brand) 10%, transparent);
}
::highlight(handy-conversation-search) {
  background-color: #fde68a;
  color: #111827;
}
/* Restored Markdown preview styles -------------------------------------- */
.hy-md-document {
  min-width: 0;
  padding: 10px 12px;
  box-sizing: border-box;
  font-family: var(--dsw-font, inherit);
  white-space: normal;
}
.hy-md-frontmatter {
  margin: 0 0 12px;
  padding: 6px 10px;
  border: 1px solid var(--hy-border-soft);
  border-radius: 10px;
  background: var(--hy-bg-soft);
}
.hy-md-frontmatter summary {
  cursor: pointer;
  font-size: 11px;
  line-height: 16px;
  color: var(--hy-text-3);
}
.hy-md-frontmatter pre {
  margin: 6px 0 2px;
  font: 11px/16px ui-monospace, "Cascadia Code", Consolas, monospace;
  color: var(--hy-text-2);
  overflow: auto;
  white-space: pre-wrap;
  word-break: break-word;
}
.hy-md-code { position: relative; }
.hy-md-run-host { display: inline-flex; align-items: center; justify-content: center; flex: none; }
/*
 * Same geometry and tokens as the renderer's CodeCard toolbar action button:
 * 24x24 transparent ghost icon button with secondary label colour. The
 * selector carries the wrapping .hy-md-code and element name on purpose so a
 * host-wide button rule (border/background) can never win over it.
 */
.hy-md-code button.hy-md-run {
  appearance: none;
  -webkit-appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  width: 24px;
  height: 24px;
  min-width: 24px;
  padding: 0;
  margin: 0;
  border: 0 none;
  outline: none;
  box-shadow: none;
  border-radius: var(--dsw-radius-sm, 6px);
  background: transparent none;
  color: var(--dsw-alias-label-secondary, var(--hy-text-2));
  font: inherit;
  line-height: 0;
  cursor: pointer;
}
@media (hover: hover) {
  .hy-md-code button.hy-md-run:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover, var(--hy-hover));
  }
}
.hy-md-code button.hy-md-run:focus-visible {
  outline: 1px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, var(--hy-brand)));
  outline-offset: 2px;
}
.hy-md-code button.hy-md-run:disabled { cursor: default; opacity: .55; background: transparent none; }
.hy-md-run-icon { display: inline-flex; align-items: center; justify-content: center; width: 14px; height: 14px; }
.hy-md-run-icon svg { display: block; width: 14px; height: 14px; }
.hy-md-run[aria-busy="true"] .hy-md-run-icon { animation: hy-md-run-pulse 0.9s ease-in-out infinite; }
@keyframes hy-md-run-pulse { 0%, 100% { opacity: 1; } 50% { opacity: .35; } }
@media (prefers-reduced-motion: reduce) {
  .hy-md-run[aria-busy="true"] .hy-md-run-icon { animation: none; }
}
/* Skills manager --------------------------------------------------------- */
.hy-skills-trigger {
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--hy-text-2);
  width: 28px;
  height: 28px;
  border-radius: 8px;
  display: inline-grid;
  place-items: center;
  cursor: pointer;
  padding: 0;
}
.hy-skills-trigger:hover, .hy-skills-trigger[aria-expanded="true"] {
  background: var(--hy-hover);
  color: var(--hy-text);
}
.hy-btn-primary-soft {
  background: color-mix(in srgb, var(--hy-brand) 13%, transparent);
  border-color: color-mix(in srgb, var(--hy-brand) 35%, var(--hy-border));
  color: var(--hy-brand);
  font-weight: 600;
}
.hy-btn-primary-soft:hover:not(:disabled) {
  background: color-mix(in srgb, var(--hy-brand) 20%, transparent);
  color: var(--hy-brand);
}
.hy-skills-backdrop {
  position: fixed;
  inset: 0;
  z-index: 2147483000;
  display: grid;
  place-items: center;
  padding: 20px;
  background: rgba(0,0,0,.32);
}
.hy-skills-modal {
  width: min(1080px, 100%);
  height: min(720px, 92vh);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--hy-border);
  border-radius: 14px;
  background: var(--hy-bg);
  color: var(--hy-text);
  box-shadow: 0 24px 70px rgba(0,0,0,.28);
  font-family: var(--dsw-font-family, ui-sans-serif, system-ui, sans-serif);
}
.hy-skills-head {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px 12px;
  border-bottom: 1px solid var(--hy-border-soft);
}
.hy-skills-head-copy { min-width: 0; }
.hy-skills-title { margin: 0; font-size: 15px; line-height: 22px; font-weight: 650; }
.hy-skills-subtitle { margin-top: 2px; color: var(--hy-text-3); font-size: 11px; line-height: 16px; }
.hy-skills-head-actions { display: flex; align-items: center; gap: 6px; flex: none; }
.hy-skills-head-actions .hy-btn { height: 28px; }
.hy-skills-close {
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--hy-text-3);
  width: 28px;
  height: 28px;
  border-radius: 8px;
  font-size: 18px;
  line-height: 28px;
  cursor: pointer;
}
.hy-skills-close:hover { background: var(--hy-hover); color: var(--hy-text); }
.hy-skills-body {
  flex: 1;
  min-height: 0;
  display: flex;
}
.hy-skills-sidebar {
  flex: none;
  width: 280px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  border-right: 1px solid var(--hy-border-soft);
  background: color-mix(in srgb, var(--hy-bg-soft) 55%, transparent);
}
.hy-skills-search { padding: 10px 10px 8px; }
.hy-skills-search-input {
  width: 100%;
  box-sizing: border-box;
  height: 30px;
  padding: 0 9px;
  border: 1px solid var(--hy-border);
  border-radius: 8px;
  background: var(--hy-bg);
  color: var(--hy-text);
  font: inherit;
  font-size: 12px;
  outline: none;
}
.hy-skills-search-input:focus { border-color: var(--hy-brand); }
.hy-skills-tabs {
  display: flex;
  gap: 4px;
  padding: 0 10px 8px;
  border-bottom: 1px solid var(--hy-border-soft);
}
.hy-skills-tab {
  appearance: none;
  flex: 1;
  min-width: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  height: 28px;
  padding: 0 6px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: var(--hy-text-2);
  font: inherit;
  font-size: 11px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
}
.hy-skills-tab:hover { background: var(--hy-hover); color: var(--hy-text); }
.hy-skills-tab[data-active="true"] {
  background: color-mix(in srgb, var(--hy-brand) 13%, transparent);
  border-color: color-mix(in srgb, var(--hy-brand) 32%, transparent);
  color: var(--hy-brand);
  font-weight: 600;
}
.hy-skills-tab-count {
  padding: 0 5px;
  min-width: 14px;
  height: 16px;
  line-height: 16px;
  border-radius: 999px;
  background: var(--hy-bg-soft);
  color: var(--hy-text-3);
  font-size: 10px;
  font-weight: 500;
  text-align: center;
}
.hy-skills-tab[data-active="true"] .hy-skills-tab-count { color: var(--hy-brand); }
.hy-skills-list {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 2px 6px 10px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.hy-skills-placeholder {
  padding: 26px 14px;
  color: var(--hy-text-3);
  font-size: 12px;
  line-height: 18px;
  text-align: center;
}
.hy-skills-item {
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--hy-text);
  text-align: left;
  font: inherit;
  padding: 8px 9px;
  border-radius: 9px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}
.hy-skills-item:hover { background: var(--hy-hover); }
.hy-skills-item[data-active="true"] {
  background: color-mix(in srgb, var(--hy-brand) 13%, transparent);
  box-shadow: inset 2px 0 0 var(--hy-brand);
}
.hy-skills-item-top { display: flex; align-items: center; gap: 6px; min-width: 0; }
.hy-skills-item-name {
  font-size: 12px;
  font-weight: 600;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.hy-skills-dot { flex: none; width: 7px; height: 7px; border-radius: 50%; background: #22c55e; }
.hy-skills-dot[data-state="disabled"] { background: var(--hy-text-3); }
.hy-skills-dot[data-state="invalid"] { background: var(--hy-danger); }
.hy-skills-item-meta { display: flex; align-items: center; gap: 5px; font-size: 10px; line-height: 14px; color: var(--hy-text-3); }
.hy-skills-source {
  display: inline-flex;
  align-items: center;
  padding: 1px 6px;
  border-radius: 999px;
  background: var(--hy-bg-soft);
  color: var(--hy-text-2);
  font-size: 10px;
  line-height: 14px;
  font-weight: 500;
  white-space: nowrap;
}
.hy-skills-shadowed, .hy-skills-invalid { color: var(--hy-text-3); font-size: 10px; }
.hy-skills-invalid { color: var(--hy-danger); }
.hy-skills-item-desc {
  font-size: 11px;
  line-height: 16px;
  color: var(--hy-text-2);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-break: break-word;
}
.hy-skills-detail {
  flex: 1;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
.hy-skills-workspace {
  flex: 1;
  min-width: 0;
  min-height: 0;
  display: flex;
  align-items: stretch;
}
.hy-skills-docs {
  flex: none;
  width: 220px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  border-right: 1px solid var(--hy-border-soft);
  background: color-mix(in srgb, var(--hy-bg-soft) 40%, transparent);
}
.hy-skills-docs-head {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 10px 10px 6px;
}
.hy-skills-docs-title { font-size: 11px; line-height: 16px; font-weight: 600; color: var(--hy-text-2); white-space: nowrap; }
.hy-skills-docs-actions { display: flex; align-items: center; gap: 2px; flex: none; }
.hy-skills-mini-btn {
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--hy-brand);
  padding: 2px 4px;
  border-radius: 5px;
  font: inherit;
  font-size: 10px;
  line-height: 16px;
  cursor: pointer;
  white-space: nowrap;
}
.hy-skills-mini-btn:hover { background: color-mix(in srgb, var(--hy-brand) 10%, transparent); }
.hy-skills-mini-btn:disabled { opacity: .5; cursor: default; }
.hy-skills-doc-tree {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 2px 6px 10px;
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.hy-skills-doc {
  appearance: none;
  flex: none;
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
  width: 100%;
  box-sizing: border-box;
  padding: 4px 6px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--hy-text-2);
  font: inherit;
  font-size: 11px;
  line-height: 16px;
  text-align: left;
  cursor: pointer;
  white-space: nowrap;
}
.hy-skills-doc.is-dir { color: var(--hy-text-2); cursor: pointer; font-weight: 500; }
button.hy-skills-doc:hover { background: var(--hy-hover); color: var(--hy-text); }
.hy-skills-doc[data-active="true"] {
  background: color-mix(in srgb, var(--hy-brand) 13%, transparent);
  color: var(--hy-brand);
  font-weight: 600;
}
.hy-skills-doc[data-binary="true"] { color: var(--hy-text-3); font-style: italic; }
.hy-skills-doc-glyph { flex: none; width: 11px; text-align: center; font-size: 10px; opacity: .8; }
.hy-skills-doc-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.hy-skills-doc-add {
  flex: none;
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin: 0 8px 8px;
  padding: 8px;
  border: 1px solid var(--hy-border-soft);
  border-radius: 8px;
  background: var(--hy-bg);
}
.hy-skills-doc-add .hy-skills-editor { min-height: 90px; }
.hy-skills-doc-add-actions { display: flex; justify-content: flex-end; gap: 5px; }
.hy-skills-doc-add-actions .hy-btn, .hy-skills-doc-add-actions .hy-btn-sm { height: 24px; }
.hy-skills-empty {
  flex: 1;
  display: grid;
  place-items: center;
  padding: 24px;
  color: var(--hy-text-3);
  font-size: 12px;
  text-align: center;
}
.hy-skills-editor-pane {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 14px 16px 12px;
  overflow: auto;
}
.hy-skills-detail-head { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }
.hy-skills-detail-title { margin: 0; font-size: 14px; line-height: 22px; font-weight: 650; word-break: break-word; }
.hy-skills-rw {
  font-size: 10px;
  line-height: 14px;
  color: var(--hy-text-3);
  border: 1px solid var(--hy-border-soft);
  border-radius: 999px;
  padding: 1px 6px;
}
.hy-skills-description { margin: 0; font-size: 12px; line-height: 18px; color: var(--hy-text-2); white-space: pre-wrap; word-break: break-word; }
.hy-skills-path {
  font-size: 10px;
  line-height: 15px;
  color: var(--hy-text-3);
  font-family: ui-monospace, "Cascadia Code", Consolas, monospace;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.hy-skills-warning {
  padding: 7px 9px;
  border-radius: 8px;
  background: color-mix(in srgb, var(--hy-danger) 10%, transparent);
  color: var(--hy-danger);
  font-size: 11px;
  line-height: 16px;
}
.hy-skills-toggles { display: flex; flex-wrap: wrap; gap: 6px; }
.hy-skills-toggle {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 9px 4px 7px;
  border: 1px solid var(--hy-border);
  border-radius: 999px;
  background: transparent;
  color: var(--hy-text-2);
  font: inherit;
  font-size: 11px;
  line-height: 16px;
  cursor: pointer;
}
.hy-skills-toggle::before {
  content: "";
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--hy-text-3);
  box-shadow: none;
}
.hy-skills-toggle[data-on="true"] {
  color: var(--hy-text);
  border-color: color-mix(in srgb, #22c55e 45%, var(--hy-border));
  background: color-mix(in srgb, #22c55e 9%, transparent);
}
.hy-skills-toggle[data-on="true"]::before { background: #16a34a; box-shadow: 0 0 0 2px color-mix(in srgb, #22c55e 22%, transparent); }
.hy-skills-toggle:disabled { cursor: default; opacity: .55; }
.hy-skills-content-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.hy-skills-label { font-size: 11px; line-height: 16px; color: var(--hy-text-3); font-weight: 500; }
.hy-skills-dirty { font-size: 10px; line-height: 14px; color: var(--hy-warn); }
.hy-skills-field { display: flex; flex-direction: column; gap: 4px; }
.hy-skills-field-grow { flex: 1; min-height: 120px; }
.hy-skills-upload {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  padding: 11px 12px;
  border: 1px dashed var(--hy-border);
  border-radius: 10px;
  background: color-mix(in srgb, var(--hy-brand) 4%, transparent);
}
.hy-skills-upload[data-drag="true"] {
  border-color: var(--hy-brand);
  background: color-mix(in srgb, var(--hy-brand) 9%, transparent);
}
.hy-skills-upload-title { font-size: 12px; line-height: 17px; font-weight: 600; }
.hy-skills-upload-hint { font-size: 11px; line-height: 16px; color: var(--hy-text-2); }
.hy-skills-file { display: none; }
.hy-skills-manual-title {
  margin-top: 4px;
  padding-top: 9px;
  border-top: 1px solid var(--hy-border-soft);
  font-size: 11px;
  line-height: 16px;
  color: var(--hy-text-3);
  font-weight: 500;
}
.hy-skills-input {
  width: 100%;
  box-sizing: border-box;
  height: 30px;
  padding: 0 9px;
  border: 1px solid var(--hy-border);
  border-radius: 8px;
  background: var(--hy-bg);
  color: var(--hy-text);
  font: inherit;
  font-size: 12px;
  outline: none;
}
.hy-skills-input:focus { border-color: var(--hy-brand); }
.hy-skills-editor {
  flex: 1;
  min-height: 160px;
  width: 100%;
  box-sizing: border-box;
  resize: none;
  padding: 10px 11px;
  border: 1px solid var(--hy-border);
  border-radius: 10px;
  background: var(--hy-bg-soft);
  color: var(--hy-text);
  font: 12px/18px ui-monospace, "Cascadia Code", Consolas, monospace;
  outline: none;
}
.hy-skills-editor:focus { border-color: var(--hy-brand); }
.hy-skills-editor[readonly] { opacity: .85; }
.hy-skills-actions { display: flex; justify-content: flex-end; align-items: center; gap: 6px; flex: none; }
.hy-skills-actions .hy-btn { height: 28px; white-space: nowrap; }
.hy-skills-editor-actions { flex-wrap: nowrap; }
.hy-skills-new-hint {
  margin: 0;
  font-size: 12px;
  line-height: 18px;
  color: var(--hy-text-2);
  white-space: pre-wrap;
  word-break: break-word;
}
.hy-skills-menu {
  position: fixed;
  z-index: 2147483300;
  min-width: 168px;
  max-width: 260px;
  padding: 5px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  border: 1px solid var(--hy-border);
  border-radius: 10px;
  background: var(--hy-bg);
  color: var(--hy-text);
  box-shadow: 0 12px 36px rgba(0,0,0,.22);
  font-family: var(--dsw-font-family, ui-sans-serif, system-ui, sans-serif);
}
.hy-skills-menu-title {
  padding: 4px 8px 6px;
  border-bottom: 1px solid var(--hy-border-soft);
  color: var(--hy-text-3);
  font-size: 10px;
  line-height: 15px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.hy-skills-menu-item {
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--hy-text);
  text-align: left;
  font: inherit;
  font-size: 12px;
  line-height: 18px;
  padding: 6px 8px;
  border-radius: 7px;
  cursor: pointer;
  white-space: nowrap;
}
.hy-skills-menu-item:hover { background: var(--hy-hover); }
.hy-skills-menu-item[data-danger="true"] { color: var(--hy-danger); }
.hy-skills-menu-item[data-danger="true"]:hover { background: color-mix(in srgb, var(--hy-danger) 10%, transparent); }
.hy-skills-prompt-backdrop {
  position: fixed;
  inset: 0;
  z-index: 2147483200;
  display: grid;
  place-items: center;
  padding: 24px;
  background: rgba(0,0,0,.2);
}
.hy-skills-prompt {
  width: min(380px, 100%);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 14px 16px;
  border: 1px solid var(--hy-border);
  border-radius: 12px;
  background: var(--hy-bg);
  color: var(--hy-text);
  box-shadow: 0 16px 48px rgba(0,0,0,.3);
  font-family: var(--dsw-font-family, ui-sans-serif, system-ui, sans-serif);
}
.hy-skills-prompt-title { font-size: 13px; line-height: 20px; font-weight: 650; }
.hy-skills-prompt-loc { font-size: 11px; line-height: 16px; color: var(--hy-text-3); word-break: break-all; }
.hy-skills-prompt-input { margin-top: 2px; }
.hy-skills-prompt-error { font-size: 11px; line-height: 16px; color: var(--hy-danger); word-break: break-word; }
.hy-skills-prompt-actions { display: flex; justify-content: flex-end; gap: 6px; margin-top: 2px; }
.hy-skills-skill-actions {
  display: flex;
  justify-content: flex-start;
  margin-top: 2px;
  padding-top: 8px;
  border-top: 1px solid var(--hy-border-soft);
  flex: none;
}
.hy-skills-new-docs {
  flex: none;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-top: 9px;
  border-top: 1px solid var(--hy-border-soft);
}
.hy-skills-new-docs-head { font-size: 11px; line-height: 16px; font-weight: 600; color: var(--hy-text-2); }
.hy-skills-new-docs-hint { font-size: 10px; line-height: 15px; color: var(--hy-text-3); }
.hy-skills-new-docs-actions { display: flex; gap: 6px; }
.hy-skills-new-doc-row {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 4px;
  padding: 8px;
  border: 1px solid var(--hy-border-soft);
  border-radius: 8px;
  background: color-mix(in srgb, var(--hy-bg-soft) 55%, transparent);
}
.hy-skills-new-doc-row .hy-btn { align-self: flex-end; height: 24px; }
.hy-skills-new-doc-editor { min-height: 76px; }
.hy-skills-new-body { min-height: 110px; flex: none; height: 120px; }
.hy-skills-delete { color: var(--hy-danger); }
.hy-skills-delete[data-confirm="true"] { background: color-mix(in srgb, var(--hy-danger) 12%, transparent); border-color: color-mix(in srgb, var(--hy-danger) 45%, transparent); }
.hy-skills-readonly-hint { font-size: 10px; line-height: 15px; color: var(--hy-text-3); }
.hy-skills-foot {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 16px;
  border-top: 1px solid var(--hy-border-soft);
  font-size: 10px;
  line-height: 15px;
  color: var(--hy-text-3);
}
.hy-skills-foot-hint { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hy-skills-count { flex: none; white-space: nowrap; }
.hy-skills-error { color: var(--hy-danger); min-width: 0; word-break: break-word; }
.hy-skills-notice { color: #16a34a; }
@media (max-width: 720px) {
  .hy-skills-modal { height: 92vh; }
  .hy-skills-sidebar { width: 180px; }
  .hy-skills-docs { width: 140px; }
  .hy-skills-subtitle { display: none; }
  .hy-skills-tab { font-size: 10px; padding: 0 3px; }
}
@media (max-width: 720px) {
  .hy-notebook { padding: 16px 14px 18px; }
  .hy-key-panel { max-height: calc(100vh - 120px); }
}
@media (max-width: 640px) {
  .hy-head { padding: 16px 16px 10px; }
  .hy-tabs { padding: 0 12px; }
  .hy-body { padding: 14px 12px 24px; }
  .hy-subtitle { display: none; }
}
`;

function injectStyle() {
  if (typeof document === "undefined") return;
  const key = "dsh-handy/global.css";
  const existing = document.querySelector(
    `style[data-plugin-css=${JSON.stringify(key)}]`,
  );
  if (existing !== null) {
    // DSH 0.3 no longer removes earlier-preset plugin style tags during live
    // replacement, so refresh the existing tag instead of keeping stale CSS.
    if (existing.textContent !== CSS) existing.textContent = CSS;
    return;
  }
  const tag = document.createElement("style");
  tag.dataset.plugin = "dsh-handy";
  tag.dataset.pluginCss = key;
  tag.textContent = CSS;
  (document.head ?? document.documentElement).appendChild(tag);
}

export { CSS, injectStyle };
