/**
 * Prompt center: reusable prompt templates + per-session key information.
 *
 * A single centered, two-column modal. The left column lists template names
 * and the current session's key-information items; the right column shows the
 * selected item. Templates expose a working copy that can be fine-tuned before
 * filling the composer or sending to the session without touching the stored
 * template; the tweaked text can optionally be saved as a new template.
 */
import {
  h,
  createPortal,
  useEffect,
  useMemo,
  useState,
} from "./runtime.js";
import { useHandy } from "./state.js";
import { fmt } from "./i18n.js";
import { buildKeyInjection, keyInfoPresets } from "./key-info.js";

/** Four-point spark icon — distinct from the page/lines glyph used for Skills. */
function TemplateGlyph() {
  return h(
    "svg",
    {
      width: 15,
      height: 15,
      viewBox: "0 0 16 16",
      fill: "none",
      "aria-hidden": "true",
    },
    h("path", {
      d: "M7.2 1.8 8.6 5.4l3.6 1.4-3.6 1.4-1.4 3.6-1.4-3.6L2.2 6.8l3.6-1.4L7.2 1.8Z",
      stroke: "currentColor",
      strokeWidth: 1.15,
      strokeLinejoin: "round",
    }),
    h("path", {
      d: "m12.4 9.8.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7.7-1.9Z",
      fill: "currentColor",
    }),
  );
}

function ChevronGlyph() {
  return h(
    "svg",
    {
      width: 12,
      height: 12,
      viewBox: "0 0 16 16",
      fill: "none",
      "aria-hidden": "true",
    },
    h("path", {
      d: "m4 6.2 4 4 4-4",
      stroke: "currentColor",
      strokeWidth: 1.5,
      strokeLinecap: "round",
      strokeLinejoin: "round",
    }),
  );
}

/**
 * Prompt center trigger (hero chip or header icon) + centered modal.
 * @param props - sessionId, variant ("hero" | "header"), handyActions, translator.
 */
export function PromptTemplatesButton({
  sessionId,
  variant = "header",
  handyActions,
  t,
}) {
  const appState = useHandy();
  const templates = Array.isArray(appState.promptTemplates)
    ? appState.promptTemplates
    : [];
  const keyItems = Array.isArray(appState.keyInfo?.[sessionId]?.items)
    ? appState.keyInfo[sessionId].items
    : [];
  const canSendDirect = variant === "header";

  const [open, setOpen] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState(null);
  const [selectedKeyId, setSelectedKeyId] = useState(null);
  /** "view" | "edit" (original template) | "create" */
  const [mode, setMode] = useState("view");
  /** Editable working copy for the selected template (never the original). */
  const [draftContent, setDraftContent] = useState("");
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [confirmDeleteTpl, setConfirmDeleteTpl] = useState(false);
  const [confirmDeleteKey, setConfirmDeleteKey] = useState(false);
  const [saveAsOpen, setSaveAsOpen] = useState(false);
  const [saveAsTitle, setSaveAsTitle] = useState("");
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState("");

  const selectedTemplate = useMemo(
    () => templates.find((item) => item.id === selectedTemplateId) ?? null,
    [templates, selectedTemplateId],
  );
  const selectedKey = useMemo(
    () => keyItems.find((item) => item.id === selectedKeyId) ?? null,
    [keyItems, selectedKeyId],
  );
  const tweaked =
    selectedTemplate !== null &&
    mode === "view" &&
    draftContent !== selectedTemplate.content;

  const filtered = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    if (needle === "") return templates;
    return templates.filter(
      (item) =>
        item.title.toLocaleLowerCase().includes(needle) ||
        item.content.toLocaleLowerCase().includes(needle),
    );
  }, [templates, query]);

  const resetTemplateTransient = () => {
    setMode("view");
    setEditTitle("");
    setEditContent("");
    setConfirmDeleteTpl(false);
    setSaveAsOpen(false);
    setSaveAsTitle("");
    setError("");
  };

  const showTemplate = (item) => {
    setSelectedKeyId(null);
    setSelectedTemplateId(item.id);
    setDraftContent(item.content);
    resetTemplateTransient();
  };

  const chooseKey = (item) => {
    setSelectedTemplateId(null);
    setSelectedKeyId(item.id);
    resetTemplateTransient();
    setConfirmDeleteKey(false);
  };

  const clearAllTransient = () => {
    setSelectedTemplateId(null);
    setSelectedKeyId(null);
    setDraftContent("");
    resetTemplateTransient();
    setConfirmDeleteKey(false);
    setQuery("");
    setBusy(null);
  };

  const openModal = () => {
    setOpen(true);
    setQuery("");
    setBusy(null);
    setConfirmDeleteKey(false);
    if (templates.length > 0) {
      showTemplate(templates[0]);
    } else {
      setSelectedTemplateId(null);
      setSelectedKeyId(null);
      setDraftContent("");
      resetTemplateTransient();
    }
  };

  const close = () => {
    setOpen(false);
    setError("");
    setSaveAsOpen(false);
    setBusy(null);
  };

  const toggleOpen = () => {
    if (open) close();
    else openModal();
  };

  // Session switch resets the modal.
  useEffect(() => {
    setOpen(false);
    clearAllTransientStateOnly();
    function clearAllTransientStateOnly() {
      setSelectedTemplateId(null);
      setSelectedKeyId(null);
      setDraftContent("");
      setMode("view");
      setEditTitle("");
      setEditContent("");
      setConfirmDeleteTpl(false);
      setConfirmDeleteKey(false);
      setSaveAsOpen(false);
      setSaveAsTitle("");
      setQuery("");
      setBusy(null);
      setError("");
    }
  }, [sessionId]);

  // Escape closes the modal.
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key !== "Escape" || event.isComposing) return;
      event.preventDefault();
      event.stopPropagation();
      close();
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, [open]);

  // Keep the right pane valid when the selected item disappears (deletion in
  // another tab, storage sync, etc.).
  useEffect(() => {
    if (!open) return;
    if (selectedKeyId !== null) {
      if (keyItems.some((item) => item.id === selectedKeyId)) return;
      setSelectedKeyId(null);
      return;
    }
    if (mode === "create") return;
    if (selectedTemplateId !== null) {
      if (templates.some((item) => item.id === selectedTemplateId)) return;
      const next = templates[0];
      if (next !== undefined) {
        setSelectedTemplateId(next.id);
        setDraftContent(next.content);
        setMode("view");
        setConfirmDeleteTpl(false);
        setSaveAsOpen(false);
      } else {
        setSelectedTemplateId(null);
        setDraftContent("");
      }
      return;
    }
    if (templates.length > 0 && keyItems.length === 0) {
      const first = templates[0];
      setSelectedTemplateId(first.id);
      setDraftContent(first.content);
    }
  }, [open, templates, keyItems, selectedTemplateId, selectedKeyId, mode]);

  const startCreate = () => {
    setSelectedKeyId(null);
    setMode("create");
    setEditTitle("");
    setEditContent("");
    setConfirmDeleteTpl(false);
    setSaveAsOpen(false);
    setError("");
  };

  const cancelForm = () => {
    setMode("view");
    setEditTitle("");
    setEditContent("");
    setError("");
    setConfirmDeleteTpl(false);
  };

  const startEditOriginal = () => {
    if (selectedTemplate === null) return;
    setMode("edit");
    setEditTitle(selectedTemplate.title);
    setEditContent(selectedTemplate.content);
    setConfirmDeleteTpl(false);
    setSaveAsOpen(false);
    setError("");
  };

  const saveForm = () => {
    const title = editTitle.trim();
    const content = editContent;
    if (title === "") {
      setError(t("templates.titleRequired"));
      return;
    }
    if (content.trim() === "") {
      setError(t("templates.contentRequired"));
      return;
    }
    const editing = mode === "edit" && selectedTemplate !== null;
    const saved = handyActions?.savePromptTemplate?.(
      editing
        ? { id: selectedTemplate.id, title, content }
        : { title, content },
    );
    if (saved === null || saved === undefined) {
      setError(t("templates.saveFailed"));
      return;
    }
    handyActions?.say?.("toast.templateSaved");
    setMode("view");
    setEditTitle("");
    setEditContent("");
    setError("");
    showTemplate(saved);
  };

  const deleteOriginal = () => {
    if (selectedTemplate === null) return;
    if (!confirmDeleteTpl) {
      setConfirmDeleteTpl(true);
      return;
    }
    const removedId = selectedTemplate.id;
    const removed = handyActions?.deletePromptTemplate?.(removedId);
    if (removed) handyActions?.say?.("toast.templateDeleted");
    setConfirmDeleteTpl(false);
    const remaining = templates.filter((item) => item.id !== removedId);
    if (remaining.length > 0) showTemplate(remaining[0]);
    else {
      setSelectedTemplateId(null);
      setDraftContent("");
      setMode("view");
      setSaveAsOpen(false);
    }
  };

  const restoreOriginal = () => {
    if (selectedTemplate === null) return;
    setDraftContent(selectedTemplate.content);
    setSaveAsOpen(false);
    setSaveAsTitle("");
    setError("");
  };

  const openSaveAs = () => {
    if (selectedTemplate === null) return;
    setSaveAsOpen(true);
    setSaveAsTitle(`${selectedTemplate.title} ${t("templates.copySuffix")}`);
    setError("");
  };

  const cancelSaveAs = () => {
    setSaveAsOpen(false);
    setSaveAsTitle("");
    setError("");
  };

  const saveAsNew = () => {
    if (selectedTemplate === null) return;
    const title = saveAsTitle.trim();
    if (title === "") {
      setError(t("templates.titleRequired"));
      return;
    }
    if (draftContent.trim() === "") {
      setError(t("templates.contentRequired"));
      return;
    }
    const saved = handyActions?.savePromptTemplate?.({
      title,
      content: draftContent,
    });
    if (saved === null || saved === undefined) {
      setError(t("templates.saveFailed"));
      return;
    }
    handyActions?.say?.("toast.templateSavedAsNew");
    setSaveAsOpen(false);
    setSaveAsTitle("");
    setError("");
    showTemplate(saved);
  };

  const fillFromDraft = () => {
    if (selectedTemplate === null) return;
    if (draftContent.trim() === "") {
      setError(t("templates.contentRequired"));
      return;
    }
    const inserted = handyActions?.insertPromptTemplate?.(
      sessionId,
      draftContent,
    );
    if (inserted === true) {
      close();
      handyActions?.say?.("toast.templateInserted");
    }
  };

  const sendFromDraft = async () => {
    if (selectedTemplate === null || busy !== null) return;
    if (draftContent.trim() === "") {
      setError(t("templates.contentRequired"));
      return;
    }
    setBusy("send");
    setError("");
    try {
      const sent = await handyActions?.sendPromptTemplate?.(
        sessionId,
        draftContent,
      );
      if (sent === true) close();
    } catch (failure) {
      setError(
        fmt(t, "templates.sendFailed", {
          message: failure instanceof Error ? failure.message : String(failure),
        }),
      );
    } finally {
      setBusy(null);
    }
  };

  // ---------- key-information handlers ----------
  const addKeyItem = (seed = {}) => {
    const id = handyActions?.addKeyInfoItem?.(sessionId, seed);
    if (typeof id !== "string") return;
    setSelectedTemplateId(null);
    setSelectedKeyId(id);
    resetTemplateTransient();
    setConfirmDeleteKey(false);
  };

  const updateKey = (item, patch) => {
    handyActions?.updateKeyInfoItem?.(sessionId, item.id, patch);
  };

  const removeKey = (item) => {
    if (confirmDeleteKey !== item.id) {
      setConfirmDeleteKey(item.id);
      return;
    }
    handyActions?.removeKeyInfoItem?.(sessionId, item.id);
    setConfirmDeleteKey(null);
    const remaining = keyItems.filter((entry) => entry.id !== item.id);
    if (remaining.length > 0) {
      setSelectedKeyId(remaining[0].id);
    } else {
      setSelectedKeyId(null);
      if (templates.length > 0) showTemplate(templates[0]);
    }
  };

  const injectKeyItem = async (item) => {
    if (busy !== null) return;
    if (item.value.trim() === "") {
      handyActions?.say?.("keyInfo.noItems", undefined, "error");
      return;
    }
    setBusy(`key:${item.id}`);
    try {
      await handyActions?.sendKeyInfo?.(
        sessionId,
        buildKeyInjection([item], t),
      );
    } finally {
      setBusy(null);
    }
  };

  const injectAllKeys = async () => {
    if (busy !== null) return;
    const ready = keyItems.filter((item) => item.value.trim() !== "");
    if (ready.length === 0) {
      handyActions?.say?.("keyInfo.noItems", undefined, "error");
      return;
    }
    setBusy("keys:all");
    try {
      await handyActions?.sendKeyInfo?.(
        sessionId,
        buildKeyInjection(ready, t),
      );
    } finally {
      setBusy(null);
    }
  };

  // ---------- trigger ----------
  const count = templates.length;
  const trigger = h(
    "button",
    {
      type: "button",
      className:
        variant === "hero"
          ? "hy-tpl-trigger hy-tpl-hero-trigger"
          : "hy-tpl-trigger hy-tpl-header-trigger",
      title: t("templates.button"),
      "aria-label": t("templates.button"),
      "aria-haspopup": "dialog",
      "aria-expanded": open,
      "data-handy-templates-trigger": variant,
      onClick: toggleOpen,
    },
    h("span", { className: "hy-tpl-trigger-icon" }, h(TemplateGlyph)),
    variant === "hero"
      ? h("span", { className: "hy-tpl-trigger-label" }, t("templates.button"))
      : null,
    variant === "hero"
      ? h("span", { className: "hy-tpl-trigger-chevron" }, h(ChevronGlyph))
      : count > 0
        ? h("span", { className: "hy-tpl-trigger-dot" }, String(count))
        : null,
  );

  if (!open || typeof document === "undefined") {
    return h(
      "span",
      { className: "hy-tpl-anchor", style: { display: "contents" } },
      trigger,
    );
  }

  const readyKeyCount = keyItems.filter((item) => item.value.trim() !== "").length;
  const busyAny = busy !== null;

  // ---------- left column ----------
  const leftColumn = h(
    "div",
    { className: "hy-tpl-left" },
    h(
      "div",
      { className: "hy-tpl-search" },
      h("input", {
        className: "hy-tpl-search-input",
        type: "search",
        value: query,
        placeholder: t("templates.search"),
        "aria-label": t("templates.search"),
        spellCheck: false,
        onChange: (event) => setQuery(event.target.value),
      }),
    ),
    h(
      "div",
      { className: "hy-tpl-left-scroll" },
      h(
        "div",
        { className: "hy-tpl-group-head" },
        h(
          "span",
          { className: "hy-tpl-group-title" },
          t("templates.groupTemplates"),
        ),
        h("span", { className: "hy-tpl-group-count" }, String(count)),
        h(
          "button",
          {
            type: "button",
            className: "hy-tpl-group-add",
            title: t("templates.new"),
            "aria-label": t("templates.new"),
            disabled: busyAny,
            onClick: startCreate,
          },
          "＋",
        ),
      ),
      templates.length === 0
        ? h(
            "div",
            { className: "hy-tpl-left-empty" },
            t("templates.leftEmptyTemplates"),
          )
        : filtered.length === 0
          ? h("div", { className: "hy-tpl-left-empty" }, t("templates.noMatch"))
          : h(
              "div",
              {
                className: "hy-tpl-name-list",
                role: "listbox",
                "aria-label": t("templates.groupTemplates"),
              },
              filtered.map((item) =>
                h(
                  "button",
                  {
                    key: item.id,
                    type: "button",
                    role: "option",
                    className: "hy-tpl-name-item",
                    "data-template-id": item.id,
                    "aria-selected": item.id === selectedTemplateId,
                    "data-active":
                      item.id === selectedTemplateId ? "true" : "false",
                    title: item.title,
                    onClick: () => showTemplate(item),
                  },
                  h("span", { className: "hy-tpl-name-text" }, item.title),
                ),
              ),
            ),
      h(
        "div",
        { className: "hy-tpl-group-head hy-tpl-group-head-keys" },
        h("span", { className: "hy-tpl-group-title" }, t("keyInfo.title")),
        h("span", { className: "hy-tpl-group-count" }, String(keyItems.length)),
        h(
          "button",
          {
            type: "button",
            className: "hy-tpl-group-add",
            title: t("templates.newKeyItem"),
            "aria-label": t("templates.newKeyItem"),
            disabled: busyAny,
            onClick: () => addKeyItem({}),
          },
          "＋",
        ),
      ),
      keyItems.length === 0
        ? h(
            "div",
            { className: "hy-tpl-left-empty" },
            t("templates.keyEmptyShort"),
          )
        : h(
            "div",
            {
              className: "hy-tpl-name-list",
              role: "listbox",
              "aria-label": t("keyInfo.title"),
            },
            keyItems.map((item) =>
              h(
                "button",
                {
                  key: item.id,
                  type: "button",
                  role: "option",
                  className: "hy-tpl-name-item hy-key-name-item",
                  "data-key-id": item.id,
                  "aria-selected": item.id === selectedKeyId,
                  "data-active": item.id === selectedKeyId ? "true" : "false",
                  title:
                    item.name.trim() === ""
                      ? t("keyInfo.untitled")
                      : item.name,
                  onClick: () => chooseKey(item),
                },
                h(
                  "span",
                  { className: "hy-tpl-name-text" },
                  item.name.trim() === ""
                    ? t("keyInfo.untitled")
                    : item.name,
                ),
              ),
            ),
          ),
    ),
  );

  // ---------- right column: template create/edit forms ----------
  const renderTemplateForm = (isEdit) =>
    h(
      "div",
      { className: "hy-tpl-detail" },
      h(
        "div",
        { className: "hy-tpl-detail-head" },
        h(
          "div",
          { className: "hy-tpl-detail-title" },
          isEdit ? t("templates.editOriginal") : t("templates.new"),
        ),
      ),
      h(
        "div",
        { className: "hy-tpl-form" },
        h(
          "label",
          { className: "hy-tpl-field" },
          h("span", { className: "hy-tpl-label" }, t("templates.nameLabel")),
          h("input", {
            className: "hy-tpl-input",
            type: "text",
            autoFocus: true,
            value: editTitle,
            placeholder: t("templates.namePlaceholder"),
            "aria-label": t("templates.nameLabel"),
            spellCheck: false,
            onChange: (event) => {
              setEditTitle(event.target.value);
              setError("");
            },
          }),
        ),
        h(
          "label",
          { className: "hy-tpl-field hy-tpl-field-grow" },
          h("span", { className: "hy-tpl-label" }, t("templates.contentLabel")),
          h("textarea", {
            className: "hy-tpl-textarea",
            value: editContent,
            placeholder: t("templates.contentPlaceholder"),
            "aria-label": t("templates.contentLabel"),
            spellCheck: false,
            onChange: (event) => {
              setEditContent(event.target.value);
              setError("");
            },
          }),
        ),
        error !== ""
          ? h("div", { className: "hy-tpl-error", role: "alert" }, error)
          : null,
        h(
          "div",
          { className: "hy-tpl-form-foot" },
          isEdit
            ? h(
                "button",
                {
                  type: "button",
                  className:
                    "hy-tpl-btn hy-tpl-btn-danger hy-tpl-delete-original",
                  "data-confirm": confirmDeleteTpl ? "true" : "false",
                  disabled: busyAny,
                  onClick: deleteOriginal,
                },
                confirmDeleteTpl
                  ? t("templates.deleteConfirm")
                  : t("templates.delete"),
              )
            : h("span"),
          h(
            "div",
            { className: "hy-tpl-form-actions" },
            h(
              "button",
              {
                type: "button",
                className: "hy-tpl-btn",
                disabled: busyAny,
                onClick: cancelForm,
              },
              t("templates.cancel"),
            ),
            h(
              "button",
              {
                type: "button",
                className: "hy-tpl-btn hy-tpl-btn-primary hy-tpl-save-original",
                disabled: busyAny,
                onClick: saveForm,
              },
              t("templates.save"),
            ),
          ),
        ),
      ),
    );

  // ---------- right column: template view + tweak + save-as ----------
  const renderTemplateView = () =>
    h(
      "div",
      { className: "hy-tpl-detail" },
      h(
        "div",
        { className: "hy-tpl-detail-head" },
        h(
          "div",
          { className: "hy-tpl-detail-title", title: selectedTemplate.title },
          selectedTemplate.title,
        ),
        h(
          "div",
          { className: "hy-tpl-detail-actions" },
          h(
            "button",
            {
              type: "button",
              className: "hy-tpl-link hy-tpl-edit-original",
              disabled: busyAny,
              onClick: startEditOriginal,
            },
            t("templates.editOriginal"),
          ),
          h(
            "button",
            {
              type: "button",
              className: "hy-tpl-link hy-tpl-link-danger hy-tpl-delete-original",
              "data-confirm": confirmDeleteTpl ? "true" : "false",
              disabled: busyAny,
              onClick: deleteOriginal,
            },
            confirmDeleteTpl
              ? t("templates.deleteConfirm")
              : t("templates.delete"),
          ),
        ),
      ),
      h(
        "div",
        { className: "hy-tpl-work-head" },
        h(
          "span",
          { className: "hy-tpl-label" },
          t("templates.tweakLabel"),
        ),
        tweaked
          ? h(
              "span",
              { className: "hy-tpl-badge-tweaked" },
              t("templates.tweakedBadge"),
            )
          : null,
      ),
      h("textarea", {
        className: "hy-tpl-work",
        value: draftContent,
        placeholder: t("templates.contentPlaceholder"),
        "aria-label": t("templates.tweakLabel"),
        spellCheck: false,
        onChange: (event) => {
          setDraftContent(event.target.value);
          setError("");
        },
      }),
      h(
        "div",
        { className: "hy-tpl-tweak-hint" },
        tweaked ? t("templates.tweakHint") : t("templates.originalHint"),
      ),
      saveAsOpen
        ? h(
            "div",
            { className: "hy-tpl-saveas" },
            h(
              "div",
              { className: "hy-tpl-saveas-hint" },
              t("templates.saveAsNewHint"),
            ),
            h(
              "div",
              { className: "hy-tpl-saveas-row" },
              h("input", {
                className: "hy-tpl-input hy-tpl-saveas-input",
                type: "text",
                autoFocus: true,
                value: saveAsTitle,
                placeholder: t("templates.saveAsTitlePlaceholder"),
                "aria-label": t("templates.saveAsTitleLabel"),
                spellCheck: false,
                onChange: (event) => {
                  setSaveAsTitle(event.target.value);
                  setError("");
                },
                onKeyDown: (event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    saveAsNew();
                  }
                },
              }),
              h(
                "button",
                {
                  type: "button",
                  className: "hy-tpl-btn hy-tpl-saveas-cancel",
                  disabled: busyAny,
                  onClick: cancelSaveAs,
                },
                t("templates.cancel"),
              ),
              h(
                "button",
                {
                  type: "button",
                  className: "hy-tpl-btn hy-tpl-btn-primary hy-tpl-saveas-confirm",
                  disabled: busyAny,
                  onClick: saveAsNew,
                },
                t("templates.saveAsConfirm"),
              ),
            ),
          )
        : null,
      error !== ""
        ? h("div", { className: "hy-tpl-error", role: "alert" }, error)
        : null,
      h(
        "div",
        { className: "hy-tpl-detail-foot" },
        h(
          "div",
          { className: "hy-tpl-detail-foot-left" },
          tweaked
            ? h(
                "button",
                {
                  type: "button",
                  className: "hy-tpl-btn hy-tpl-restore-original",
                  disabled: busyAny,
                  onClick: restoreOriginal,
                },
                t("templates.restoreOriginal"),
              )
            : null,
          h(
            "button",
            {
              type: "button",
              className: "hy-tpl-btn hy-tpl-saveas-open",
              "aria-expanded": saveAsOpen,
              disabled: busyAny,
              onClick: saveAsOpen ? cancelSaveAs : openSaveAs,
            },
            t("templates.saveAsNew"),
          ),
        ),
        h(
          "div",
          { className: "hy-tpl-detail-foot-right" },
          h(
            "button",
            {
              type: "button",
              className: canSendDirect
                ? "hy-tpl-btn hy-tpl-fill-btn"
                : "hy-tpl-btn hy-tpl-btn-primary hy-tpl-fill-btn",
              disabled: busyAny,
              title: t("templates.fillHint"),
              onClick: fillFromDraft,
            },
            t("templates.fill"),
          ),
          canSendDirect
            ? h(
                "button",
                {
                  type: "button",
                  className: "hy-tpl-btn hy-tpl-btn-primary hy-tpl-send-btn",
                  disabled: busyAny,
                  title: t("templates.sendHint"),
                  onClick: () => void sendFromDraft(),
                },
                busy === "send" ? t("templates.sending") : t("templates.send"),
              )
            : null,
        ),
      ),
      h(
        "div",
        { className: "hy-tpl-view-foot-hint" },
        canSendDirect ? t("templates.hintHeader") : t("templates.hintHero"),
      ),
    );

  // ---------- right column: key-information editor ----------
  const renderKeyEditor = () =>
    h(
      "div",
      { className: "hy-tpl-detail hy-tpl-key-panel" },
      h(
        "div",
        { className: "hy-tpl-detail-head" },
        h(
          "div",
          { className: "hy-tpl-detail-title" },
          selectedKey.name.trim() === ""
            ? t("keyInfo.untitled")
            : selectedKey.name,
        ),
        h(
          "div",
          { className: "hy-tpl-detail-actions" },
          h(
            "button",
            {
              type: "button",
              className: "hy-tpl-link hy-key-copy",
              disabled: busyAny || selectedKey.value === "",
              onClick: () => handyActions?.copy?.(selectedKey.value),
            },
            t("keyInfo.copy"),
          ),
          h(
            "button",
            {
              type: "button",
              className: "hy-tpl-link hy-tpl-link-danger hy-key-remove",
              "data-confirm": confirmDeleteKey === selectedKey.id ? "true" : "false",
              disabled: busyAny,
              onClick: () => removeKey(selectedKey),
            },
            confirmDeleteKey === selectedKey.id
              ? t("templates.keyDeleteConfirm")
              : t("keyInfo.remove"),
          ),
        ),
      ),
      h(
        "div",
        { className: "hy-tpl-key-fields" },
        h(
          "label",
          { className: "hy-tpl-field" },
          h("span", { className: "hy-tpl-label" }, t("templates.keyNameLabel")),
          h("input", {
            className: "hy-tpl-input hy-key-name",
            type: "text",
            value: selectedKey.name,
            placeholder: t("keyInfo.namePlaceholder"),
            "aria-label": t("templates.keyNameLabel"),
            spellCheck: false,
            onChange: (event) =>
              updateKey(selectedKey, { name: event.target.value }),
          }),
        ),
        h(
          "label",
          { className: "hy-tpl-field hy-tpl-field-grow" },
          h("span", { className: "hy-tpl-label" }, t("templates.keyValueLabel")),
          h("textarea", {
            className: "hy-tpl-textarea hy-tpl-key-value-area hy-key-value",
            value: selectedKey.value,
            rows: 5,
            placeholder: t("keyInfo.valuePlaceholder"),
            "aria-label": t("templates.keyValueLabel"),
            spellCheck: false,
            onChange: (event) =>
              updateKey(selectedKey, { value: event.target.value }),
          }),
        ),
        h(
          "label",
          { className: "hy-tpl-field" },
          h("span", { className: "hy-tpl-label" }, t("templates.keyNoteLabel")),
          h("input", {
            className: "hy-tpl-input hy-key-note",
            type: "text",
            value: selectedKey.note,
            placeholder: t("keyInfo.notePlaceholder"),
            "aria-label": t("templates.keyNoteLabel"),
            spellCheck: false,
            onChange: (event) =>
              updateKey(selectedKey, { note: event.target.value }),
          }),
        ),
      ),
      h(
        "div",
        { className: "hy-tpl-key-presets" },
        h(
          "span",
          { className: "hy-tpl-label" },
          t("templates.keyPresetsLabel"),
        ),
        h(
          "div",
          { className: "hy-tpl-key-preset-row" },
          keyInfoPresets(t).map((preset) =>
            h(
              "button",
              {
                key: preset.key,
                type: "button",
                className: "hy-tpl-key-preset",
                disabled: busyAny,
                onClick: () => addKeyItem(preset.seed),
              },
              preset.label,
            ),
          ),
        ),
      ),
      h(
        "div",
        { className: "hy-tpl-key-hint" },
        canSendDirect ? t("templates.keyInjectHint") : t("templates.keyHeroHint"),
      ),
      h(
        "div",
        { className: "hy-tpl-detail-foot" },
        h(
          "div",
          { className: "hy-tpl-detail-foot-right hy-tpl-key-foot-right" },
          canSendDirect
            ? h(
                "button",
                {
                  type: "button",
                  className: "hy-tpl-btn hy-tpl-btn-primary hy-key-inject-one",
                  disabled: busyAny || selectedKey.value.trim() === "",
                  title: t("keyInfo.injectOne"),
                  onClick: () => void injectKeyItem(selectedKey),
                },
                busy === `key:${selectedKey.id}`
                  ? t("keyInfo.injecting")
                  : t("keyInfo.injectOne"),
              )
            : null,
          canSendDirect
            ? h(
                "button",
                {
                  type: "button",
                  className: "hy-tpl-btn hy-key-inject-all",
                  disabled: busyAny || readyKeyCount === 0,
                  onClick: () => void injectAllKeys(),
                },
                busy === "keys:all"
                  ? t("keyInfo.injecting")
                  : fmt(t, "templates.keyInjectAllCount", { n: readyKeyCount }),
              )
            : null,
        ),
      ),
    );

  // ---------- right column: placeholder ----------
  const renderEmptyRight = () =>
    h(
      "div",
      { className: "hy-tpl-empty-center" },
      h(
        "div",
        { className: "hy-tpl-empty-title" },
        t("templates.emptyCenterTitle"),
      ),
      h("div", { className: "hy-tpl-empty-hint" }, t("templates.emptyCenterHint")),
      error !== ""
        ? h("div", { className: "hy-tpl-error", role: "alert" }, error)
        : null,
      h(
        "button",
        {
          type: "button",
          className: "hy-tpl-btn hy-tpl-btn-primary hy-tpl-empty-new",
          onClick: startCreate,
        },
        t("templates.new"),
      ),
    );

  let rightPane;
  if (mode === "create") rightPane = renderTemplateForm(false);
  else if (mode === "edit" && selectedTemplate !== null) rightPane = renderTemplateForm(true);
  else if (selectedKey !== null) rightPane = renderKeyEditor();
  else if (selectedTemplate !== null) rightPane = renderTemplateView();
  else rightPane = renderEmptyRight();

  const modal = h(
    "div",
    {
      className: "hy-tpl-backdrop",
      onMouseDown: (event) => {
        if (event.target === event.currentTarget) close();
      },
    },
    h(
      "div",
      {
        className: "hy-tpl-modal",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": t("templates.button"),
        "data-handy-templates": "true",
        "data-variant": variant,
      },
      h(
        "div",
        { className: "hy-tpl-modal-head" },
        h(
          "div",
          { className: "hy-tpl-modal-head-copy" },
          h("span", { className: "hy-tpl-modal-icon" }, h(TemplateGlyph)),
          h("span", { className: "hy-tpl-modal-title" }, t("templates.button")),
          h(
            "span",
            { className: "hy-tpl-modal-count" },
            fmt(t, "templates.count", { n: count }),
          ),
        ),
        h(
          "button",
          {
            type: "button",
            className: "hy-tpl-modal-close",
            title: t("templates.close"),
            "aria-label": t("templates.close"),
            onClick: close,
          },
          "×",
        ),
      ),
      h(
        "div",
        { className: "hy-tpl-modal-body" },
        leftColumn,
        h("div", { className: "hy-tpl-right" }, rightPane),
      ),
    ),
  );

  return h(
    "span",
    { className: "hy-tpl-anchor", style: { display: "contents" } },
    trigger,
    createPortal(modal, document.body),
  );
}
