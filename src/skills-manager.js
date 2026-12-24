/**
 * Browser half of the Skills manager.
 *
 * The header button opens a portal modal. Skills are grouped into User,
 * Project, and Built-in categories; selecting a skill loads its whole
 * directory tree so every text document can be viewed (and edited when the
 * skill is writable) through the authenticated host route.
 *
 * Tree interactions: click a folder to expand/collapse it; right-click a
 * folder, file, or blank area to create a document/folder at that level or
 * delete the target item. New documents open empty in the editor.
 */
import {
  h,
  createPortal,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "./runtime.js";
import { fmt } from "./i18n.js";

const API_BASE = "/handy-skills";
const MAX_ZIP_BYTES = 8 * 1024 * 1024;
const CATEGORIES = ["user", "project", "builtin"];

async function api(path, options) {
  const response = await fetch(`${API_BASE}${path}`, options);
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }
  if (!response.ok || payload?.ok === false) {
    throw new Error(payload?.error ?? `HTTP ${response.status}`);
  }
  return payload;
}

function errorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}

function bytesToBase64(bytes) {
  let binary = "";
  const chunk = 0x8000;
  for (let index = 0; index < bytes.length; index += chunk) {
    binary += String.fromCharCode.apply(
      null,
      bytes.subarray(index, index + chunk),
    );
  }
  return globalThis.btoa(binary);
}

function SkillsIcon() {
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
      d: "M3 2.5h7.2L13 5.3v8.2H3V2.5Z",
      stroke: "currentColor",
      strokeWidth: 1.3,
      strokeLinejoin: "round",
    }),
    h("path", {
      d: "M5.4 7.3h5.2M5.4 9.6h5.2M5.4 11.6h3.2",
      stroke: "currentColor",
      strokeWidth: 1.2,
      strokeLinecap: "round",
    }),
  );
}

function sourceKey(skill) {
  switch (skill.source) {
    case "user-dsh":
    case "user-agents":
      return "user";
    case "project-dsh":
    case "project-agents":
      return "project";
    case "bundled":
      return "builtin";
    case "custom":
      return "custom";
    case "runtime":
      return "runtime";
    default:
      return "builtin";
  }
}

function categoryOf(skill) {
  if (skill?.category === "user" || skill?.category === "project" || skill?.category === "builtin")
    return skill.category;
  if (skill?.source === "user-dsh" || skill?.source === "user-agents") return "user";
  if (skill?.source === "project-dsh" || skill?.source === "project-agents") return "project";
  return "builtin";
}

function skillKey(skill) {
  return skill?.path ?? skill?.id ?? "";
}

function sameKey(left, right) {
  if (typeof left !== "string" || typeof right !== "string") return false;
  return left === right || left.toLowerCase() === right.toLowerCase();
}

function stateLabel(skill) {
  if (!skill.valid) return "invalid";
  if (!skill.modelInvocable && !skill.userInvocable) return "disabled";
  return "enabled";
}

function emptyNewSkill(scope = "user") {
  return { name: "", description: "", scope };
}

function isSkillFile(docPath) {
  return String(docPath ?? "").toLowerCase() === "skill.md";
}

/** Parent folder of a skill-relative POSIX path ("" means the skill root). */
function directoryOf(relativePath) {
  const value = String(relativePath ?? "");
  const at = value.lastIndexOf("/");
  return at < 0 ? "" : value.slice(0, at);
}

/**
 * Header button + Skills management modal.
 * @param props - session id, plugin context, and translate function.
 */
function SkillsButton({ sessionId, handySkillsContext: ctx, t }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [skills, setSkills] = useState([]);
  const [roots, setRoots] = useState([]);
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("user");
  const [selectedId, setSelectedId] = useState(null);
  const [mode, setMode] = useState("view");
  const [newSkill, setNewSkill] = useState(() => emptyNewSkill());
  const [importScope, setImportScope] = useState("user");
  const [dragOver, setDragOver] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmDocDelete, setConfirmDocDelete] = useState(false);
  const [treeInfo, setTreeInfo] = useState({ entries: [], writable: false });
  const [treeLoading, setTreeLoading] = useState(false);
  const [collapsed, setCollapsed] = useState(() => new Set());
  const [menu, setMenu] = useState(null);
  const [creating, setCreating] = useState(null);
  const [docPath, setDocPath] = useState(null);
  const [docContent, setDocContent] = useState("");
  const [docSaved, setDocSaved] = useState("");
  const [docDirty, setDocDirty] = useState(false);
  const [docLoading, setDocLoading] = useState(false);
  const [docInfo, setDocInfo] = useState(null);
  const searchRef = useRef(null);
  const fileRef = useRef(null);
  const editorRef = useRef(null);
  const requestRef = useRef(0);
  const docRequestRef = useRef(0);
  const selectedIdRef = useRef(null);
  const categoryInitializedRef = useRef(false);
  const focusDocRef = useRef(null);

  const getCwd = () => {
    try {
      const row =
        ctx?.get?.("sessions")?.list?.getSnapshot?.()?.byId?.[sessionId];
      return typeof row?.cwd === "string" && row.cwd !== ""
        ? row.cwd
        : undefined;
    } catch {
      return undefined;
    }
  };

  const queryFor = (skill, relativePath) => {
    const params = new URLSearchParams();
    const cwd = getCwd();
    if (cwd !== undefined) params.set("cwd", cwd);
    params.set("path", skillKey(skill));
    if (relativePath !== undefined) params.set("relative", relativePath);
    return `?${params.toString()}`;
  };

  const defaultScope = () =>
    activeCategory === "project" && getCwd() !== undefined ? "project" : "user";

  const clearDoc = () => {
    ++docRequestRef.current;
    setDocPath(null);
    setDocContent("");
    setDocSaved("");
    setDocDirty(false);
    setDocLoading(false);
    setDocInfo(null);
    setConfirmDocDelete(false);
  };

  const clearSelection = () => {
    ++requestRef.current;
    clearDoc();
    selectedIdRef.current = null;
    setSelectedId(null);
    setTreeInfo({ entries: [], writable: false });
    setTreeLoading(false);
    setConfirmDelete(false);
    setCollapsed(new Set());
    setMenu(null);
    setCreating(null);
    focusDocRef.current = null;
  };

  const loadDoc = async (skill, relative, treeToken = requestRef.current) => {
    const token = ++docRequestRef.current;
    setMenu(null);
    setDocLoading(true);
    setDocDirty(false);
    setConfirmDocDelete(false);
    setError("");
    try {
      const result = await api(`/file${queryFor(skill, relative)}`);
      if (token !== docRequestRef.current || treeToken !== requestRef.current)
        return;
      const loadedPath = result.relativePath ?? relative;
      setDocPath(loadedPath);
      setDocContent(result.content ?? "");
      setDocSaved(result.content ?? "");
      setDocInfo(result);
      if (focusDocRef.current === loadedPath) {
        focusDocRef.current = null;
        setTimeout(() => {
          if (token === docRequestRef.current) editorRef.current?.focus?.();
        }, 30);
      }
    } catch (failure) {
      if (token !== docRequestRef.current || treeToken !== requestRef.current)
        return;
      setError(fmt(t, "skills.loadDocFailed", { message: errorMessage(failure) }));
    } finally {
      if (token === docRequestRef.current) setDocLoading(false);
    }
  };

  const loadTree = async (skill, preferredDoc) => {
    const token = ++requestRef.current;
    ++docRequestRef.current;
    setTreeLoading(true);
    setTreeInfo({ entries: [], writable: false });
    setDocInfo(null);
    setDocPath(null);
    setDocContent("");
    setDocSaved("");
    setDocDirty(false);
    setMenu(null);
    setCreating(null);
    setError("");
    try {
      const result = await api(`/tree${queryFor(skill)}`);
      if (token !== requestRef.current) return;
      const entries = Array.isArray(result.entries) ? result.entries : [];
      const writable = result.skill?.writable === true;
      setTreeInfo({ entries, writable });
      const files = entries.filter((entry) => entry.kind === "file");
      let nextDoc = null;
      if (
        typeof preferredDoc === "string" &&
        files.some((entry) => entry.path === preferredDoc)
      ) {
        nextDoc = preferredDoc;
      }
      if (nextDoc === null) {
        nextDoc =
          files.find((entry) => entry.path === "SKILL.md")?.path ??
          files.find((entry) => !entry.binary && !entry.tooLarge)?.path ??
          files[0]?.path ??
          null;
      }
      if (nextDoc !== null) await loadDoc(skill, nextDoc, token);
    } catch (failure) {
      if (token !== requestRef.current) return;
      setError(fmt(t, "skills.loadTreeFailed", { message: errorMessage(failure) }));
    } finally {
      if (token === requestRef.current) setTreeLoading(false);
    }
  };

  const openSkill = async (skill, preferredDoc) => {
    if (skill === null || skill === undefined) return;
    const changed = selectedIdRef.current !== skill.id;
    if (changed) {
      setCollapsed(new Set());
      setMenu(null);
      setCreating(null);
    }
    selectedIdRef.current = skill.id;
    setSelectedId(skill.id);
    setMode("view");
    setConfirmDelete(false);
    setError("");
    setNotice("");
    await loadTree(skill, preferredDoc);
  };

  const refresh = async (selectKey) => {
    setLoading(true);
    setError("");
    try {
      const cwd = getCwd();
      const queryString = cwd === undefined ? "" : `?cwd=${encodeURIComponent(cwd)}`;
      const result = await api(`/list${queryString}`);
      const list = Array.isArray(result.skills) ? result.skills : [];
      setSkills(list);
      setRoots(Array.isArray(result.roots) ? result.roots : []);
      if (!categoryInitializedRef.current && list.length > 0) {
        categoryInitializedRef.current = true;
        const hasUser = list.some((skill) => categoryOf(skill) === "user");
        const hasProject = list.some((skill) => categoryOf(skill) === "project");
        setActiveCategory(hasUser ? "user" : hasProject ? "project" : "builtin");
      }
      if (typeof selectKey === "string" && selectKey !== "") {
        const next = list.find(
          (skill) => sameKey(skill.path, selectKey) || sameKey(skill.id, selectKey),
        );
        if (next !== undefined) {
          await openSkill(next);
        } else {
          clearSelection();
        }
        return list;
      }
      if (selectedIdRef.current !== null) {
        const next = list.find((skill) => skill.id === selectedIdRef.current);
        if (next === undefined) clearSelection();
      }
      return list;
    } catch (failure) {
      setError(fmt(t, "skills.loadFailed", { message: errorMessage(failure) }));
      return [];
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open) return undefined;
    void refresh();
    setNotice("");
    setConfirmDelete(false);
    return undefined;
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key !== "Escape" || event.isComposing) return;
      if (menu !== null) {
        event.preventDefault();
        event.stopPropagation();
        setMenu(null);
        return;
      }
      if (creating !== null) {
        if (busy) return;
        event.preventDefault();
        event.stopPropagation();
        setCreating(null);
        setError("");
        return;
      }
      const target = event.target;
      if (
        target instanceof Element &&
        (target.closest("input, textarea, select") !== null ||
          target.getAttribute("role") === "combobox")
      )
        return;
      event.preventDefault();
      event.stopPropagation();
      if (!busy) closeModal();
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [open, busy, menu, creating]);

  useEffect(() => {
    if (!open || menu === null) return undefined;
    const onDown = (event) => {
      const target = event.target;
      if (
        target instanceof Element &&
        target.closest("[data-handy-skills-menu]") !== null
      )
        return;
      setMenu(null);
    };
    document.addEventListener("pointerdown", onDown, true);
    return () => document.removeEventListener("pointerdown", onDown, true);
  }, [open, menu]);

  const closeModal = () => {
    if (busy) return;
    setOpen(false);
    clearSelection();
    setMode("view");
    setError("");
    setNotice("");
  };

  const selectSkill = (skill) => {
    setNotice("");
    void openSkill(skill);
  };

  const switchCategory = (category) => {
    setActiveCategory(category);
    if (mode !== "view") return;
    const current = skills.find((skill) => skill.id === selectedIdRef.current);
    if (current !== undefined && categoryOf(current) !== category) {
      clearSelection();
      setError("");
      setNotice("");
    }
  };

  const openNewPane = () => {
    setMode("new");
    setNewSkill(emptyNewSkill(defaultScope()));
    setConfirmDelete(false);
    setMenu(null);
    setCreating(null);
    setError("");
    setNotice("");
  };

  const openImportPane = () => {
    setMode("import");
    setImportScope(defaultScope());
    setMenu(null);
    setCreating(null);
    setError("");
    setNotice("");
  };

  const selected = useMemo(
    () => skills.find((skill) => skill.id === selectedId) ?? null,
    [skills, selectedId],
  );

  const counts = useMemo(() => {
    const result = { user: 0, project: 0, builtin: 0 };
    for (const skill of skills) result[categoryOf(skill)] += 1;
    return result;
  }, [skills]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    return skills.filter((skill) => {
      if (categoryOf(skill) !== activeCategory) return false;
      if (needle === "") return true;
      return [skill.name, skill.description, skill.source]
        .filter((value) => typeof value === "string")
        .some((value) => value.toLocaleLowerCase().includes(needle));
    });
  }, [skills, query, activeCategory]);

  const visibleEntries = useMemo(() => {
    const out = [];
    let hideBelowDepth = null;
    for (const item of treeInfo.entries) {
      if (hideBelowDepth !== null) {
        if (item.depth > hideBelowDepth) continue;
        hideBelowDepth = null;
      }
      out.push(item);
      if (item.kind === "dir" && collapsed.has(item.path)) {
        hideBelowDepth = item.depth;
      }
    }
    return out;
  }, [treeInfo.entries, collapsed]);

  const runAction = async (action, successKey) => {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await action();
      if (successKey !== undefined) setNotice(t(successKey));
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  };

  const reloadSelected = async (preferredDoc) => {
    const current = selectedIdRef.current;
    const list = await refresh();
    const next = list.find((skill) => skill.id === current);
    if (next !== undefined) await openSkill(next, preferredDoc);
  };

  const saveDoc = () => {
    if (selected === null || docInfo?.editable !== true || docPath === null)
      return;
    const content = docContent;
    const relative = docPath;
    void runAction(async () => {
      await api("/doc/save", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          cwd: getCwd(),
          path: skillKey(selected),
          relativePath: relative,
          content,
        }),
      });
      setDocDirty(false);
      setDocSaved(content);
      await reloadSelected(relative);
    }, "skills.docSaved");
  };

  const deleteDoc = () => {
    if (selected === null || docPath === null) return;
    if (!selected.writable || isSkillFile(docPath)) return;
    if (!confirmDocDelete) {
      setConfirmDocDelete(true);
      return;
    }
    const relative = docPath;
    void runAction(async () => {
      await api("/doc/delete", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          cwd: getCwd(),
          path: skillKey(selected),
          relativePath: relative,
        }),
      });
      setConfirmDocDelete(false);
      await reloadSelected("SKILL.md");
    }, "skills.docDeleted");
  };

  const deleteSkill = () => {
    if (selected === null || !selected.writable) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    void runAction(async () => {
      await api("/delete", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ cwd: getCwd(), path: skillKey(selected) }),
      });
      setConfirmDelete(false);
      clearSelection();
      await refresh();
    }, "skills.deleted");
  };

  const deleteSkillFromMenu = () => {
    if (selected === null || !selected.writable) return;
    setMenu(null);
    void runAction(async () => {
      await api("/delete", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ cwd: getCwd(), path: skillKey(selected) }),
      });
      setConfirmDelete(false);
      clearSelection();
      await refresh();
    }, "skills.deleted");
  };

  const removeTreeTarget = (target) => {
    if (selected === null || !selected.writable) return;
    setMenu(null);
    const openPath = docPath;
    const deletingCurrent =
      openPath !== null &&
      (openPath === target.path || openPath.startsWith(`${target.path}/`));
    const preferred = deletingCurrent ? "SKILL.md" : openPath;
    void runAction(async () => {
      await api("/doc/delete", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          cwd: getCwd(),
          path: skillKey(selected),
          relativePath: target.path,
        }),
      });
      await reloadSelected(preferred);
    }, target.kind === "dir" ? "skills.dirDeleted" : "skills.docDeleted");
  };

  const requestMenuDelete = () => {
    if (menu === null) return;
    if (!menu.confirm) {
      setMenu({ ...menu, confirm: true });
      return;
    }
    const target = menu;
    if (target.targetKind === "skill") {
      deleteSkillFromMenu();
      return;
    }
    removeTreeTarget({
      kind: target.targetKind === "dir" ? "dir" : "file",
      path: target.targetPath,
    });
  };

  const openMenu = (event, target) => {
    if (treeLoading || selected === null || treeInfo.writable !== true) return;
    event.preventDefault();
    event.stopPropagation();
    const width = 200;
    const height = 180;
    const vw = typeof window !== "undefined" && window.innerWidth ? window.innerWidth : 1024;
    const vh = typeof window !== "undefined" && window.innerHeight ? window.innerHeight : 768;
    const x = Math.max(8, Math.min(Number(event.clientX) || 0, vw - width - 8));
    const y = Math.max(8, Math.min(Number(event.clientY) || 0, vh - height));
    setCreating(null);
    setMenu({
      x,
      y,
      parent: target.parent,
      targetKind: target.targetKind,
      targetPath: target.targetPath,
      targetName: target.targetName,
      confirm: false,
    });
  };

  const menuItemsFor = (current) => {
    if (current === null || treeInfo.writable !== true) return [];
    const items = [
      {
        key: "new-doc",
        label: t("skills.newDoc"),
        run: () => beginCreate("file", current.parent),
      },
      {
        key: "new-dir",
        label: t("skills.newDir"),
        run: () => beginCreate("dir", current.parent),
      },
    ];
    if (current.targetKind === "dir") {
      items.push({
        key: "delete",
        label: current.confirm ? t("skills.deleteDirConfirm") : t("skills.deleteDir"),
        danger: true,
        run: requestMenuDelete,
      });
    } else if (current.targetKind === "file") {
      items.push({
        key: "delete",
        label: current.confirm ? t("skills.deleteDocConfirm") : t("skills.deleteDoc"),
        danger: true,
        run: requestMenuDelete,
      });
    } else if (current.targetKind === "skill") {
      items.push({
        key: "delete-skill",
        label: current.confirm ? t("skills.deleteSkillConfirm") : t("skills.deleteSkill"),
        danger: true,
        run: requestMenuDelete,
      });
    }
    return items;
  };

  const beginCreate = (kind, parent) => {
    if (selected === null || selected.writable !== true || treeInfo.writable !== true)
      return;
    setMenu(null);
    setError("");
    setNotice("");
    if (parent !== "") {
      setCollapsed((previous) => {
        if (!previous.has(parent)) return previous;
        const next = new Set(previous);
        next.delete(parent);
        return next;
      });
    }
    setCreating({ kind, parent, name: "" });
  };

  const cancelCreating = () => {
    if (busy) return;
    setCreating(null);
    setError("");
  };

  const confirmCreating = () => {
    if (creating === null || selected === null) return;
    const kind = creating.kind;
    const parent = creating.parent;
    let name = creating.name.trim();
    if (name === "") {
      setError(t("skills.nameRequired"));
      return;
    }
    if (/[\\/:*?"<>|]/.test(name) || name === "." || name === ".." || /[. ]$/.test(name)) {
      setError(t("skills.nameInvalid"));
      return;
    }
    if (kind === "file" && !name.includes(".")) name += ".md";
    if (parent === "" && name.toLowerCase() === "skill.md") {
      setError(t("skills.skillDocExists"));
      return;
    }
    const relative = parent === "" ? name : `${parent}/${name}`;
    const preferred = docPath;
    void runAction(async () => {
      if (kind === "dir") {
        await api("/dir/create", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            cwd: getCwd(),
            path: skillKey(selected),
            relativePath: relative,
          }),
        });
        setCreating(null);
        await reloadSelected(preferred);
      } else {
        focusDocRef.current = relative;
        const result = await api("/doc/save", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            cwd: getCwd(),
            path: skillKey(selected),
            relativePath: relative,
            content: "",
          }),
        });
        setCreating(null);
        await reloadSelected(result.relativePath ?? relative);
      }
    }, kind === "dir" ? "skills.dirCreated" : "skills.docCreated");
  };

  const toggleDir = (path) => {
    setCollapsed((previous) => {
      const next = new Set(previous);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  };

  const createSkill = () => {
    const name = newSkill.name.trim();
    const description = newSkill.description.trim();
    if (name === "") {
      setError(t("skills.nameRequired"));
      return;
    }
    if (description === "") {
      setError(t("skills.descriptionRequired"));
      return;
    }
    const scope = newSkill.scope;
    void runAction(async () => {
      const result = await api("/save", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          cwd: getCwd(),
          scope,
          name,
          description,
        }),
      });
      focusDocRef.current = "SKILL.md";
      setNewSkill(emptyNewSkill(scope));
      setActiveCategory(scope === "project" ? "project" : "user");
      setMode("view");
      await refresh(result.path);
    }, "skills.created");
  };

  const importZip = (file) => {
    if (file === null || file === undefined) return;
    const filename = typeof file.name === "string" ? file.name : "";
    if (!/\.zip$/i.test(filename)) {
      setError(t("skills.zipOnly"));
      return;
    }
    if (typeof file.size === "number" && file.size > MAX_ZIP_BYTES) {
      setError(t("skills.zipTooLarge"));
      return;
    }
    const scope = importScope;
    void runAction(async () => {
      const buffer = await file.arrayBuffer();
      const base64 = bytesToBase64(new Uint8Array(buffer));
      const result = await api("/import", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          cwd: getCwd(),
          scope,
          filename,
          dataBase64: base64,
        }),
      });
      setActiveCategory(scope === "project" ? "project" : "user");
      setMode("view");
      await refresh(result.path);
      setNotice(
        fmt(t, "skills.uploaded", { name: result.name ?? filename }),
      );
    });
  };

  const onZipPicked = (event) => {
    const file = event.target?.files?.[0];
    if (event.target !== null && event.target !== undefined)
      event.target.value = "";
    importZip(file);
  };

  const toggleInvocation = (field, value) => {
    if (selected === null || !selected.writable || docDirty) return;
    const preferred = docPath;
    void runAction(async () => {
      await api("/invocation", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          cwd: getCwd(),
          path: skillKey(selected),
          modelInvocable:
            field === "model" ? value : selected.modelInvocable,
          userInvocable:
            field === "user" ? value : selected.userInvocable,
        }),
      });
      await reloadSelected(preferred);
    });
  };

  const button = h(
    "button",
    {
      type: "button",
      className: "hy-skills-trigger",
      title: t("skills.button"),
      "aria-label": t("skills.button"),
      "aria-expanded": open,
      onClick: () => setOpen(true),
    },
    h(SkillsIcon),
  );

  if (!open || typeof document === "undefined") return button;

  const scopeOptions = [
    { value: "user", label: t("skills.scopeUser"), always: true },
    { value: "project", label: t("skills.scopeProject"), always: false },
  ];

  const renderScopeSelect = (value, onChange) =>
    h(
      "label",
      { className: "hy-skills-field" },
      h("span", { className: "hy-skills-label" }, t("skills.scopeLabel")),
      h(
        "select",
        {
          className: "hy-skills-input",
          value,
          "aria-label": t("skills.scopeLabel"),
          onChange: (event) => onChange(event.target.value),
        },
        scopeOptions
          .filter((option) => option.always || getCwd() !== undefined)
          .map((option) =>
            h("option", { key: option.value, value: option.value }, option.label),
          ),
      ),
    );

  const docEditable =
    selected !== null &&
    docPath !== null &&
    docInfo?.editable === true &&
    treeInfo.writable === true;

  const categoryLabel = (category) =>
    category === "user"
      ? t("skills.tabUser")
      : category === "project"
        ? t("skills.tabProject")
        : t("skills.tabBuiltin");

  const body = h(
    "div",
    {
      className: "hy-skills-modal",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": t("skills.title"),
      "data-handy-skills": "true",
    },
    h(
      "div",
      { className: "hy-skills-head" },
      h(
        "div",
        { className: "hy-skills-head-copy" },
        h("h2", { className: "hy-skills-title" }, t("skills.title")),
        h("div", { className: "hy-skills-subtitle" }, t("skills.subtitle")),
      ),
      h(
        "div",
        { className: "hy-skills-head-actions" },
        h(
          "button",
          {
            type: "button",
            className: "hy-btn hy-btn-sm",
            disabled: busy || loading,
            onClick: () => void refresh(),
          },
          t("skills.refresh"),
        ),
        h(
          "button",
          {
            type: "button",
            className: "hy-btn hy-btn-sm",
            disabled: busy,
            onClick: openImportPane,
          },
          t("skills.importZip"),
        ),
        h(
          "button",
          {
            type: "button",
            className: "hy-btn hy-btn-sm hy-btn-primary-soft",
            disabled: busy,
            onClick: openNewPane,
          },
          t("skills.new"),
        ),
        h(
          "button",
          {
            type: "button",
            className: "hy-skills-close",
            title: t("skills.close"),
            "aria-label": t("skills.close"),
            disabled: busy,
            onClick: closeModal,
          },
          "×",
        ),
      ),
    ),
    h(
      "div",
      { className: "hy-skills-body" },
      h(
        "div",
        { className: "hy-skills-sidebar" },
        h(
          "div",
          { className: "hy-skills-search" },
          h("input", {
            ref: searchRef,
            type: "search",
            className: "hy-skills-search-input",
            value: query,
            placeholder: t("skills.search"),
            "aria-label": t("skills.search"),
            spellCheck: false,
            onChange: (event) => setQuery(event.target.value),
          }),
        ),
        h(
          "div",
          {
            className: "hy-skills-tabs",
            role: "tablist",
            "aria-label": t("skills.categoriesLabel"),
          },
          CATEGORIES.map((category) =>
            h(
              "button",
              {
                key: category,
                type: "button",
                role: "tab",
                className: "hy-skills-tab",
                "aria-selected": activeCategory === category,
                "data-active": activeCategory === category ? "true" : "false",
                "data-category": category,
                onClick: () => switchCategory(category),
              },
              h("span", null, categoryLabel(category)),
              h("span", { className: "hy-skills-tab-count" }, String(counts[category])),
            ),
          ),
        ),
        h(
          "div",
          {
            className: "hy-skills-list",
            role: "listbox",
            "aria-label": t("skills.listLabel"),
          },
          loading && skills.length === 0
            ? h("div", { className: "hy-skills-placeholder" }, t("skills.loading"))
            : filtered.length === 0
              ? h(
                  "div",
                  { className: "hy-skills-placeholder" },
                  skills.length === 0
                    ? t("skills.empty")
                    : counts[activeCategory] === 0
                      ? t("skills.emptyCategory")
                      : t("skills.noMatch"),
                )
              : filtered.map((skill) => {
                  const state = stateLabel(skill);
                  const source = sourceKey(skill);
                  return h(
                    "button",
                    {
                      key: skill.id,
                      type: "button",
                      role: "option",
                      className: "hy-skills-item",
                      "aria-selected": skill.id === selectedId,
                      "data-active": skill.id === selectedId ? "true" : "false",
                      "data-valid": skill.valid ? "true" : "false",
                      "data-category": categoryOf(skill),
                      onClick: () => selectSkill(skill),
                    },
                    h(
                      "span",
                      { className: "hy-skills-item-top" },
                      h("span", { className: "hy-skills-item-name" }, skill.name),
                      h(
                        "span",
                        {
                          className: "hy-skills-dot",
                          "data-state": state,
                          "aria-hidden": "true",
                        },
                      ),
                    ),
                    h(
                      "span",
                      { className: "hy-skills-item-meta" },
                      h(
                        "span",
                        { className: "hy-skills-source", "data-source": source },
                        t(`skills.source.${source}`),
                      ),
                      skill.shadowed
                        ? h("span", { className: "hy-skills-shadowed" }, t("skills.shadowed"))
                        : null,
                      skill.valid
                        ? null
                        : h("span", { className: "hy-skills-invalid" }, t("skills.invalid")),
                    ),
                    skill.description !== ""
                      ? h("span", { className: "hy-skills-item-desc" }, skill.description)
                      : null,
                  );
                }),
        ),
      ),
      mode === "new"
        ? h(
            "div",
            { className: "hy-skills-detail" },
            h(
              "div",
              { className: "hy-skills-editor-pane" },
              h("h3", { className: "hy-skills-detail-title" }, t("skills.new")),
              h("p", { className: "hy-skills-new-hint" }, t("skills.newHint")),
              renderScopeSelect(newSkill.scope, (value) =>
                setNewSkill({ ...newSkill, scope: value }),
              ),
              h(
                "label",
                { className: "hy-skills-field" },
                h("span", { className: "hy-skills-label" }, t("skills.nameLabel")),
                h("input", {
                  className: "hy-skills-input",
                  type: "text",
                  value: newSkill.name,
                  placeholder: t("skills.namePlaceholder"),
                  spellCheck: false,
                  "aria-label": t("skills.nameLabel"),
                  onChange: (event) =>
                    setNewSkill({ ...newSkill, name: event.target.value }),
                }),
              ),
              h(
                "label",
                { className: "hy-skills-field" },
                h("span", { className: "hy-skills-label" }, t("skills.descriptionLabel")),
                h("input", {
                  className: "hy-skills-input",
                  type: "text",
                  value: newSkill.description,
                  placeholder: t("skills.descriptionPlaceholder"),
                  "aria-label": t("skills.descriptionLabel"),
                  onChange: (event) =>
                    setNewSkill({ ...newSkill, description: event.target.value }),
                }),
              ),
              h(
                "div",
                { className: "hy-skills-actions" },
                h(
                  "button",
                  {
                    type: "button",
                    className: "hy-btn hy-btn-sm",
                    disabled: busy,
                    onClick: () => {
                      setMode("view");
                      setError("");
                    },
                  },
                  t("skills.cancel"),
                ),
                h(
                  "button",
                  {
                    type: "button",
                    className: "hy-btn hy-btn-sm hy-btn-primary-soft",
                    disabled: busy,
                    onClick: createSkill,
                  },
                  busy ? t("skills.working") : t("skills.create"),
                ),
              ),
            ),
          )
        : mode === "import"
          ? h(
              "div",
              { className: "hy-skills-detail" },
              h(
                "div",
                { className: "hy-skills-editor-pane" },
                h("h3", { className: "hy-skills-detail-title" }, t("skills.importTitle")),
                renderScopeSelect(importScope, setImportScope),
                h(
                  "div",
                  {
                    className: "hy-skills-upload",
                    "data-drag": dragOver ? "true" : "false",
                    onDragOver: (event) => {
                      event.preventDefault();
                      setDragOver(true);
                    },
                    onDragLeave: () => setDragOver(false),
                    onDrop: (event) => {
                      event.preventDefault();
                      setDragOver(false);
                      importZip(event.dataTransfer?.files?.[0]);
                    },
                  },
                  h("div", { className: "hy-skills-upload-title" }, t("skills.uploadTitle")),
                  h("div", { className: "hy-skills-upload-hint" }, t("skills.uploadHint")),
                  h(
                    "button",
                    {
                      type: "button",
                      className: "hy-btn hy-btn-sm hy-btn-primary-soft",
                      disabled: busy || loading,
                      onClick: () => fileRef.current?.click?.(),
                    },
                    busy ? t("skills.uploading") : t("skills.chooseZip"),
                  ),
                  h("input", {
                    ref: fileRef,
                    type: "file",
                    className: "hy-skills-file",
                    accept: ".zip,application/zip,application/x-zip-compressed",
                    "aria-label": t("skills.chooseZip"),
                    onChange: onZipPicked,
                  }),
                ),
                h(
                  "div",
                  { className: "hy-skills-actions" },
                  h(
                    "button",
                    {
                      type: "button",
                      className: "hy-btn hy-btn-sm",
                      disabled: busy,
                      onClick: () => {
                        setMode("view");
                        setError("");
                        setNotice("");
                      },
                    },
                    t("skills.cancel"),
                  ),
                ),
              ),
            )
          : h(
              "div",
              { className: "hy-skills-detail" },
              selected === null
                ? h(
                    "div",
                    { className: "hy-skills-empty" },
                    h(
                      "div",
                      { className: "hy-skills-empty-title" },
                      skills.length === 0 ? t("skills.empty") : t("skills.emptyHint"),
                    ),
                  )
                : h(
                    "div",
                    { className: "hy-skills-workspace" },
                    h(
                      "div",
                      { className: "hy-skills-docs" },
                      h(
                        "div",
                        {
                          className: "hy-skills-docs-head",
                          onContextMenu: (event) =>
                            openMenu(event, {
                              parent: "",
                              targetKind: "root",
                              targetPath: "",
                              targetName: "",
                            }),
                        },
                        h(
                          "span",
                          { className: "hy-skills-docs-title" },
                          t("skills.docsTitle"),
                        ),
                      ),
                      h(
                        "div",
                        {
                          className: "hy-skills-doc-tree",
                          role: "tree",
                          "aria-label": t("skills.docsTitle"),
                          onContextMenu: (event) =>
                            openMenu(event, {
                              parent: "",
                              targetKind: "root",
                              targetPath: "",
                              targetName: "",
                            }),
                        },
                        treeLoading
                          ? h(
                              "div",
                              { className: "hy-skills-placeholder" },
                              t("skills.loading"),
                            )
                          : treeInfo.entries.length === 0
                            ? h(
                                "div",
                                { className: "hy-skills-placeholder" },
                                t("skills.noDocs"),
                              )
                            : visibleEntries.map((item) =>
                                item.kind === "dir"
                                  ? h(
                                      "button",
                                      {
                                        key: `dir:${item.path}`,
                                        type: "button",
                                        className: "hy-skills-doc is-dir",
                                        role: "treeitem",
                                        "data-kind": "dir",
                                        "aria-expanded": collapsed.has(item.path)
                                          ? "false"
                                          : "true",
                                        style: {
                                          paddingLeft: `${8 + item.depth * 12}px`,
                                        },
                                        title: item.path,
                                        onClick: () => toggleDir(item.path),
                                        onContextMenu: (event) =>
                                          openMenu(event, {
                                            parent: item.path,
                                            targetKind: "dir",
                                            targetPath: item.path,
                                            targetName: item.name,
                                          }),
                                      },
                                      h(
                                        "span",
                                        {
                                          className: "hy-skills-doc-glyph",
                                          "aria-hidden": "true",
                                        },
                                        collapsed.has(item.path) ? "▸" : "▾",
                                      ),
                                      h(
                                        "span",
                                        { className: "hy-skills-doc-name" },
                                        item.name,
                                      ),
                                    )
                                  : h(
                                      "button",
                                      {
                                        key: `file:${item.path}`,
                                        type: "button",
                                        className: "hy-skills-doc",
                                        role: "treeitem",
                                        "data-kind": "file",
                                        "data-active":
                                          docPath === item.path ? "true" : "false",
                                        "data-binary":
                                          item.binary || item.tooLarge ? "true" : "false",
                                        style: {
                                          paddingLeft: `${8 + item.depth * 12}px`,
                                        },
                                        title: item.path,
                                        onClick: () => void loadDoc(selected, item.path),
                                        onContextMenu: (event) =>
                                          openMenu(event, {
                                            parent: directoryOf(item.path),
                                            targetKind: isSkillFile(item.path)
                                              ? "skill"
                                              : "file",
                                            targetPath: item.path,
                                            targetName: item.name,
                                          }),
                                      },
                                      h(
                                        "span",
                                        {
                                          className: "hy-skills-doc-glyph",
                                          "aria-hidden": "true",
                                        },
                                        "·",
                                      ),
                                      h(
                                        "span",
                                        { className: "hy-skills-doc-name" },
                                        item.name,
                                      ),
                                    ),
                              ),
                      ),
                    ),
                    h(
                      "div",
                      { className: "hy-skills-editor-pane" },
                      h(
                        "div",
                        { className: "hy-skills-detail-head" },
                        h("h3", { className: "hy-skills-detail-title" }, selected.name),
                        h(
                          "span",
                          {
                            className: "hy-skills-source",
                            "data-source": sourceKey(selected),
                          },
                          t(`skills.source.${sourceKey(selected)}`),
                        ),
                        selected.writable
                          ? h("span", { className: "hy-skills-rw" }, t("skills.editable"))
                          : h("span", { className: "hy-skills-rw" }, t("skills.readOnly")),
                      ),
                      selected.valid
                        ? null
                        : h(
                            "div",
                            { className: "hy-skills-warning" },
                            fmt(t, "skills.invalidDetail", {
                              message: selected.error ?? "",
                            }),
                          ),
                      selected.description !== ""
                        ? h(
                            "p",
                            { className: "hy-skills-description" },
                            selected.description,
                          )
                        : null,
                      selected.path !== null && selected.path !== undefined
                        ? h(
                            "div",
                            { className: "hy-skills-path", title: selected.path },
                            selected.path,
                          )
                        : null,
                      h(
                        "div",
                        { className: "hy-skills-toggles" },
                        h(
                          "button",
                          {
                            type: "button",
                            role: "switch",
                            className: "hy-skills-toggle",
                            "aria-checked": selected.modelInvocable ? "true" : "false",
                            "data-on": selected.modelInvocable ? "true" : "false",
                            disabled: busy || !selected.writable || docDirty,
                            title: docDirty ? t("skills.toggleDirty") : undefined,
                            onClick: () =>
                              toggleInvocation("model", !selected.modelInvocable),
                          },
                          t("skills.modelInvocable"),
                        ),
                        h(
                          "button",
                          {
                            type: "button",
                            role: "switch",
                            className: "hy-skills-toggle",
                            "aria-checked": selected.userInvocable ? "true" : "false",
                            "data-on": selected.userInvocable ? "true" : "false",
                            disabled: busy || !selected.writable || docDirty,
                            title: docDirty ? t("skills.toggleDirty") : undefined,
                            onClick: () =>
                              toggleInvocation("user", !selected.userInvocable),
                          },
                          t("skills.userInvocable"),
                        ),
                      ),
                      h(
                        "div",
                        { className: "hy-skills-content-head" },
                        h(
                          "span",
                          { className: "hy-skills-label" },
                          docPath ?? t("skills.contentLabel"),
                        ),
                        docDirty
                          ? h(
                              "span",
                              { className: "hy-skills-dirty" },
                              t("skills.dirty"),
                            )
                          : null,
                      ),
                      docLoading
                        ? h(
                            "div",
                            { className: "hy-skills-empty" },
                            t("skills.loading"),
                          )
                        : docPath === null
                          ? h(
                              "div",
                              { className: "hy-skills-readonly-hint" },
                              t("skills.selectDocHint"),
                            )
                          : docInfo?.binary || docInfo?.tooLarge
                            ? h(
                                "div",
                                { className: "hy-skills-warning" },
                                docInfo?.tooLarge
                                  ? t("skills.docTooLarge")
                                  : t("skills.binaryHint"),
                              )
                            : h("textarea", {
                                ref: editorRef,
                                className: "hy-skills-editor",
                                value: docContent,
                                spellCheck: false,
                                readOnly: !docEditable,
                                "aria-label": docPath,
                                onChange: (event) => {
                                  if (!docEditable) return;
                                  setDocContent(event.target.value);
                                  setDocDirty(true);
                                },
                              }),
                      selected.writable
                        ? h(
                            "div",
                            {
                              className:
                                "hy-skills-actions hy-skills-editor-actions",
                            },
                            h(
                              "button",
                              {
                                type: "button",
                                className: "hy-btn hy-btn-sm hy-skills-revert",
                                disabled: busy || docLoading || !docEditable || !docDirty,
                                onClick: () => {
                                  setDocContent(docSaved);
                                  setDocDirty(false);
                                  setError("");
                                },
                              },
                              t("skills.revert"),
                            ),
                            h(
                              "button",
                              {
                                type: "button",
                                className:
                                  "hy-btn hy-btn-sm hy-btn-primary-soft hy-skills-save",
                                disabled: busy || docLoading || !docEditable || !docDirty,
                                onClick: saveDoc,
                              },
                              busy ? t("skills.working") : t("skills.save"),
                            ),
                            docPath !== null && !isSkillFile(docPath) && docInfo !== null
                              ? h(
                                  "button",
                                  {
                                    type: "button",
                                    className:
                                      "hy-btn hy-btn-sm hy-skills-delete hy-skills-delete-doc",
                                    "data-confirm": confirmDocDelete ? "true" : "false",
                                    disabled: busy || docLoading,
                                    onClick: deleteDoc,
                                  },
                                  confirmDocDelete
                                    ? t("skills.deleteDocConfirm")
                                    : t("skills.deleteDoc"),
                                )
                              : null,
                            h(
                              "button",
                              {
                                type: "button",
                                className:
                                  "hy-btn hy-btn-sm hy-skills-delete hy-skills-delete-skill",
                                "data-confirm": confirmDelete ? "true" : "false",
                                disabled: busy,
                                onClick: deleteSkill,
                              },
                              confirmDelete
                                ? t("skills.deleteSkillConfirm")
                                : t("skills.deleteSkill"),
                            ),
                          )
                        : h(
                            "div",
                            { className: "hy-skills-readonly-hint" },
                            t("skills.readonlyHint"),
                          ),
                    ),
                  ),
            ),
    ),
    h(
      "div",
      { className: "hy-skills-foot" },
      error !== "" && creating === null
        ? h("span", { className: "hy-skills-error", role: "alert" }, error)
        : notice !== ""
          ? h("span", { className: "hy-skills-notice", role: "status" }, notice)
          : h(
              "span",
              { className: "hy-skills-foot-hint" },
              t("skills.footHint"),
            ),
      h(
        "span",
        { className: "hy-skills-count" },
        fmt(t, "skills.count", { n: filtered.length }),
      ),
    ),
  );

  const menuEl =
    menu === null
      ? null
      : h(
          "div",
          {
            className: "hy-skills-menu",
            role: "menu",
            "data-handy-skills-menu": "true",
            style: { left: `${menu.x}px`, top: `${menu.y}px` },
          },
          h(
            "div",
            { className: "hy-skills-menu-title", title: menu.targetPath || undefined },
            menu.targetKind === "root"
              ? t("skills.contextRoot")
              : menu.targetPath,
          ),
          menuItemsFor(menu).map((item) =>
            h(
              "button",
              {
                key: item.key,
                type: "button",
                role: "menuitem",
                className: "hy-skills-menu-item",
                "data-danger": item.danger ? "true" : "false",
                "data-action": item.key,
                onClick: item.run,
              },
              item.label,
            ),
          ),
        );

  const promptEl =
    creating === null
      ? null
      : h(
          "div",
          {
            className: "hy-skills-prompt-backdrop",
            onMouseDown: (event) => {
              if (event.target === event.currentTarget) cancelCreating();
            },
          },
          h(
            "div",
            {
              className: "hy-skills-prompt",
              role: "dialog",
              "aria-modal": "true",
              "aria-label":
                creating.kind === "dir" ? t("skills.newDir") : t("skills.newDoc"),
            },
            h(
              "div",
              { className: "hy-skills-prompt-title" },
              creating.kind === "dir" ? t("skills.newDir") : t("skills.newDoc"),
            ),
            h(
              "div",
              { className: "hy-skills-prompt-loc" },
              fmt(t, "skills.creatingIn", {
                path:
                  creating.parent === ""
                    ? t("skills.contextRoot")
                    : `${creating.parent}/`,
              }),
            ),
            h("input", {
              className: "hy-skills-input hy-skills-prompt-input",
              type: "text",
              autoFocus: true,
              value: creating.name,
              placeholder:
                creating.kind === "dir"
                  ? t("skills.dirNamePlaceholder")
                  : t("skills.docNamePlaceholder"),
              "aria-label":
                creating.kind === "dir"
                  ? t("skills.dirNameLabel")
                  : t("skills.docNameLabel"),
              spellCheck: false,
              onChange: (event) =>
                setCreating({ ...creating, name: event.target.value }),
              onKeyDown: (event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  confirmCreating();
                } else if (event.key === "Escape") {
                  event.preventDefault();
                  cancelCreating();
                }
              },
            }),
            error !== ""
              ? h(
                  "div",
                  { className: "hy-skills-prompt-error", role: "alert" },
                  error,
                )
              : null,
            h(
              "div",
              { className: "hy-skills-prompt-actions" },
              h(
                "button",
                {
                  type: "button",
                  className: "hy-btn hy-btn-sm",
                  disabled: busy,
                  onClick: cancelCreating,
                },
                t("skills.cancel"),
              ),
              h(
                "button",
                {
                  type: "button",
                  className: "hy-btn hy-btn-sm hy-btn-primary-soft",
                  disabled: busy,
                  onClick: confirmCreating,
                },
                busy ? t("skills.working") : t("skills.create"),
              ),
            ),
          ),
        );

  return h(
    "span",
    { className: "hy-skills-anchor", style: { display: "contents" } },
    button,
    createPortal(
      h(
        "div",
        {
          className: "hy-skills-backdrop",
          onMouseDown: (event) => {
            if (event.target === event.currentTarget && !busy) closeModal();
          },
        },
        body,
        menuEl,
        promptEl,
      ),
      document.body,
    ),
  );
}

export { SkillsButton };
