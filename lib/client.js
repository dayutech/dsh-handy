window.__ModuleLoader__.load({
  id: "dsh-handy",
  factory: (require) => {
    const module = { exports: {} };
    const exports = module.exports;
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client.js
var client_exports = {};
__export(client_exports, {
  apply: () => apply,
  inject: () => inject,
  name: () => name
});
module.exports = __toCommonJS(client_exports);

// src/runtime.js
var import_react = __toESM(require("react"), 1);
var ReactDOMNamespace = __toESM(require("react-dom"), 1);
var import_react_dom = require("react-dom");
var import_client = require("react-dom/client");
var primitivesNamespace = __toESM(require("@deepseek-ai/dsh-client-ui-primitives"), 1);
var NS = "handy";
var STORAGE_KEY = "dsh.handy.v1";
var h = import_react.default.createElement;
var {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore
} = import_react.default;
var primitives = primitivesNamespace;
var ReactDOM = ReactDOMNamespace;
var ReactDOMClient = { createRoot: import_client.createRoot };
var createPortal = import_react_dom.createPortal;
var handyT = (key) => key;
function setHandyT(translate) {
  handyT = translate;
}

// src/state.js
var import_react2 = require("react");
function normalizeState(raw) {
  const base = {
    rev: 0,
    highlights: {},
    groups: [],
    forks: {},
    pinnedWorkspaces: {},
    notebooks: {},
    keyInfo: {},
    promptTemplates: [],
    toast: null
  };
  if (raw === null || typeof raw !== "object" || Array.isArray(raw))
    return base;
  const highlights = {};
  if (raw.highlights !== null && typeof raw.highlights === "object" && !Array.isArray(raw.highlights)) {
    for (const [id, value] of Object.entries(raw.highlights)) {
      if (typeof id === "string" && id !== "") {
        highlights[id] = {
          at: typeof value?.at === "number" ? value.at : Date.now()
        };
      }
    }
  }
  const groups = [];
  if (Array.isArray(raw.groups)) {
    for (const group of raw.groups) {
      if (group === null || typeof group !== "object") continue;
      const workspaceId = typeof group.workspaceId === "string" ? group.workspaceId : "";
      if (workspaceId === "") continue;
      const id = typeof group.id === "string" && group.id !== "" ? group.id : uid("group");
      const name2 = typeof group.name === "string" ? group.name.trim() : "";
      if (name2 === "") continue;
      const sessionIds = Array.isArray(group.sessionIds) ? [
        ...new Set(
          group.sessionIds.filter(
            (value) => typeof value === "string" && value !== ""
          )
        )
      ] : [];
      groups.push({
        id,
        workspaceId,
        parentId: typeof group.parentId === "string" && group.parentId !== "" ? group.parentId : null,
        name: name2,
        sessionIds,
        expanded: group.expanded !== false,
        createdAt: typeof group.createdAt === "number" ? group.createdAt : Date.now()
      });
    }
  }
  const groupById = new Map(groups.map((group) => [group.id, group]));
  for (const group of groups) {
    if (group.parentId === null) continue;
    const parent = groupById.get(group.parentId);
    if (parent === void 0 || parent.workspaceId !== group.workspaceId) {
      group.parentId = null;
      continue;
    }
    let depth = 1;
    let cursor = parent;
    const seen = /* @__PURE__ */ new Set([group.id]);
    while (cursor !== void 0) {
      if (seen.has(cursor.id)) {
        group.parentId = null;
        depth = 99;
        break;
      }
      seen.add(cursor.id);
      depth += 1;
      if (depth > 3) break;
      cursor = cursor.parentId === null ? void 0 : groupById.get(cursor.parentId);
    }
    if (depth > 3) group.parentId = null;
  }
  const assigned = /* @__PURE__ */ new Set();
  for (const group of groups.sort(
    (left, right) => left.createdAt - right.createdAt
  )) {
    group.sessionIds = group.sessionIds.filter((sessionId) => {
      if (assigned.has(sessionId)) return false;
      assigned.add(sessionId);
      return true;
    });
  }
  const notebooks = {};
  if (raw.notebooks !== null && typeof raw.notebooks === "object" && !Array.isArray(raw.notebooks)) {
    for (const [sessionId, value] of Object.entries(raw.notebooks)) {
      if (typeof sessionId !== "string" || sessionId === "") continue;
      if (typeof value === "string" && value !== "")
        notebooks[sessionId] = value;
    }
  }
  const keyInfo = {};
  if (raw.keyInfo !== null && typeof raw.keyInfo === "object" && !Array.isArray(raw.keyInfo)) {
    for (const [sessionId, value] of Object.entries(raw.keyInfo)) {
      if (typeof sessionId !== "string" || sessionId === "") continue;
      if (value === null || typeof value !== "object") continue;
      const items = [];
      if (Array.isArray(value.items)) {
        for (const item of value.items) {
          if (item === null || typeof item !== "object") continue;
          items.push({
            id: typeof item.id === "string" && item.id !== "" ? item.id : uid("key"),
            name: typeof item.name === "string" ? item.name : "",
            value: typeof item.value === "string" ? item.value : "",
            note: typeof item.note === "string" ? item.note : "",
            collapsed: item.collapsed === true
          });
        }
      }
      keyInfo[sessionId] = {
        collapsed: value.collapsed !== false,
        items,
        panel: {
          right: Number.isFinite(value.panel?.right) && value.panel.right >= 0 ? value.panel.right : 16,
          top: Number.isFinite(value.panel?.top) && value.panel.top >= 0 ? value.panel.top : 88
        }
      };
    }
  }
  const forks = {};
  if (raw.forks !== null && typeof raw.forks === "object" && !Array.isArray(raw.forks)) {
    for (const [childId, value] of Object.entries(raw.forks)) {
      if (typeof childId !== "string" || childId === "") continue;
      if (value === null || typeof value !== "object") continue;
      if (typeof value.parentId !== "string" || value.parentId === "") continue;
      forks[childId] = {
        parentId: value.parentId,
        atSeq: Number.isSafeInteger(value.atSeq) ? value.atSeq : null,
        turn: Number.isSafeInteger(value.turn) ? value.turn : null,
        createdAt: typeof value.createdAt === "number" ? value.createdAt : Date.now()
      };
    }
  }
  const pinnedWorkspaces = {};
  if (raw.pinnedWorkspaces !== null && typeof raw.pinnedWorkspaces === "object" && !Array.isArray(raw.pinnedWorkspaces)) {
    for (const [workspaceId, value] of Object.entries(raw.pinnedWorkspaces)) {
      if (typeof workspaceId !== "string" || workspaceId === "") continue;
      pinnedWorkspaces[workspaceId] = {
        at: typeof value?.at === "number" ? value.at : Date.now()
      };
    }
  }
  const promptTemplates = [];
  if (Array.isArray(raw.promptTemplates)) {
    const seenTemplateIds = /* @__PURE__ */ new Set();
    for (const value of raw.promptTemplates) {
      if (value === null || typeof value !== "object") continue;
      const title = typeof value.title === "string" ? value.title.trim() : "";
      const content = typeof value.content === "string" ? value.content : "";
      if (title === "" || content.trim() === "") continue;
      let id = typeof value.id === "string" && value.id !== "" ? value.id : "";
      if (id === "" || seenTemplateIds.has(id)) id = uid("tpl");
      seenTemplateIds.add(id);
      promptTemplates.push({
        id,
        title,
        content,
        createdAt: typeof value.createdAt === "number" ? value.createdAt : Date.now(),
        updatedAt: typeof value.updatedAt === "number" ? value.updatedAt : Date.now()
      });
    }
  }
  return {
    ...base,
    highlights,
    groups,
    forks,
    pinnedWorkspaces,
    notebooks,
    keyInfo,
    promptTemplates,
    rev: typeof raw.rev === "number" ? raw.rev : 0
  };
}
function loadState() {
  try {
    const text = globalThis.localStorage?.getItem(STORAGE_KEY);
    return text === null || text === void 0 ? normalizeState(null) : normalizeState(JSON.parse(text));
  } catch {
    return normalizeState(null);
  }
}
function uid(prefix) {
  try {
    return `${prefix}-${crypto.randomUUID()}`;
  } catch {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
  }
}
var state = loadState();
var listeners = /* @__PURE__ */ new Set();
function persist() {
  try {
    const saved = {
      highlights: state.highlights,
      groups: state.groups,
      forks: state.forks,
      pinnedWorkspaces: state.pinnedWorkspaces,
      notebooks: state.notebooks,
      keyInfo: state.keyInfo,
      promptTemplates: state.promptTemplates
    };
    globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(saved));
  } catch {
  }
}
function commit(patch, options = {}) {
  state = { ...state, ...patch, rev: state.rev + 1 };
  if (options.persist !== false) persist();
  for (const listener of listeners) {
    try {
      listener();
    } catch {
    }
  }
}
var store = {
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot() {
    return state;
  }
};
function useHandy() {
  return (0, import_react2.useSyncExternalStore)(
    store.subscribe,
    store.getSnapshot,
    store.getSnapshot
  );
}

// src/i18n.js
var zh = {
  common: {
    current: "\u5F53\u524D\u4F1A\u8BDD",
    all: "\u5168\u90E8\u4F1A\u8BDD",
    cancel: "\u53D6\u6D88",
    close: "\u5173\u95ED",
    copy: "\u590D\u5236",
    copied: "\u5DF2\u590D\u5236",
    delete: "\u5220\u9664",
    open: "\u6253\u5F00",
    rename: "\u91CD\u547D\u540D",
    save: "\u4FDD\u5B58",
    search: "\u641C\u7D22",
    noSession: "\u672A\u9009\u62E9\u4F1A\u8BDD",
    untitled: "\u672A\u547D\u540D\u4F1A\u8BDD",
    sessions: "\u4E2A\u4F1A\u8BDD",
    turn: "\u7B2C {n} \u8F6E",
    loading: "\u52A0\u8F7D\u4E2D\u2026",
    retry: "\u91CD\u8BD5"
  },
  groups: {
    action: "\u65B0\u589E\u4F1A\u8BDD\u7EC4",
    createTitle: "\u65B0\u589E\u4F1A\u8BDD\u7EC4",
    createChildTitle: "\u65B0\u589E\u5B50\u4F1A\u8BDD\u7EC4",
    createDescription: "\u4F1A\u8BDD\u7EC4\u53EA\u5B58\u5728\u4E8E\u5F53\u524D\u5DE5\u4F5C\u533A\uFF0C\u6700\u591A\u5D4C\u5957 3 \u7EA7\u3002",
    createChildDescription: "\u5728\u300C{name}\u300D\u4E0B\u65B0\u5EFA\u5B50\u4F1A\u8BDD\u7EC4\u3002",
    namePlaceholder: "\u4F1A\u8BDD\u7EC4\u540D\u79F0\uFF0C\u4F8B\u5982\uFF1A\u652F\u4ED8\u6539\u9020",
    create: "\u521B\u5EFA",
    createAndAdd: "\u65B0\u5EFA\u5E76\u52A0\u5165",
    pickGroup: "\u52A0\u5165\u4F1A\u8BDD\u7EC4",
    pickGroupDescription: "\u9009\u62E9\u5F53\u524D\u5DE5\u4F5C\u533A\u4E0B\u7684\u4F1A\u8BDD\u7EC4\uFF0C\u4E5F\u53EF\u4EE5\u65B0\u5EFA\u5E76\u52A0\u5165\u3002",
    pickSessionTitle: "\u6DFB\u52A0\u4F1A\u8BDD\u5230\u4F1A\u8BDD\u7EC4",
    addSession: "\u6DFB\u52A0\u4F1A\u8BDD\u5230\u4F1A\u8BDD\u7EC4",
    addSessionTitle: "\u6DFB\u52A0\u4F1A\u8BDD",
    addSessionDescription: "\u9009\u62E9\u8981\u79FB\u5165\u300C{name}\u300D\u7684\u4F1A\u8BDD\u3002",
    newSession: "\u521B\u5EFA\u4F1A\u8BDD",
    newChild: "\u65B0\u5EFA\u5B50\u4F1A\u8BDD\u7EC4",
    deleteGroup: "\u5220\u9664\u4F1A\u8BDD\u7EC4",
    deleteTitle: "\u5220\u9664\u4F1A\u8BDD\u7EC4\uFF1F",
    deleteDescription: "\u53EA\u4F1A\u5220\u9664\u4F1A\u8BDD\u7EC4\uFF0C\u4E0D\u4F1A\u5220\u9664\u4F1A\u8BDD\uFF1B\u7EC4\u5185\u4F1A\u8BDD\u4F1A\u79FB\u5230\u4E0A\u4E00\u5C42\u6216\u672A\u5206\u7EC4\u3002",
    deleteNestedDescription: "\u300C{name}\u300D\u53CA {n} \u4E2A\u5B50\u7EC4\u4F1A\u88AB\u5220\u9664\uFF1B\u7EC4\u5185\u4F1A\u8BDD\u4F1A\u79FB\u5230\u4E0A\u4E00\u5C42\u6216\u672A\u5206\u7EC4\u3002",
    renameTitle: "\u91CD\u547D\u540D\u4F1A\u8BDD\u7EC4",
    moveSession: "\u79FB\u52A8\u5230\u5176\u4ED6\u4F1A\u8BDD\u7EC4",
    removeSession: "\u79FB\u51FA\u4F1A\u8BDD\u7EC4",
    sessionCount: "{n} \u4E2A\u4F1A\u8BDD",
    emptyName: "\u4F1A\u8BDD\u7EC4\u540D\u79F0\u4E0D\u80FD\u4E3A\u7A7A\u3002",
    duplicate: "\u540C\u4E00\u5C42\u5DF2\u5B58\u5728\u540C\u540D\u4F1A\u8BDD\u7EC4\u3002",
    depthLimit: "\u4F1A\u8BDD\u7EC4\u6700\u591A\u5D4C\u5957 3 \u7EA7\u3002",
    crossWorkspace: "\u4F1A\u8BDD\u4E0E\u4F1A\u8BDD\u7EC4\u5FC5\u987B\u5C5E\u4E8E\u540C\u4E00\u5DE5\u4F5C\u533A\u3002",
    noWorkspace: "\u5F53\u524D\u4F1A\u8BDD\u4E0D\u5728\u4EFB\u4F55\u5DE5\u4F5C\u533A\u4E2D\u3002",
    noUngroupedSessions: "\u5F53\u524D\u5DE5\u4F5C\u533A\u6CA1\u6709\u53EF\u6DFB\u52A0\u7684\u4F1A\u8BDD\u3002",
    createSessionFailed: "\u521B\u5EFA\u4F1A\u8BDD\u5931\u8D25\uFF1A{message}",
    groupMenu: "\u4F1A\u8BDD\u7EC4\u64CD\u4F5C",
    sessionMenu: "\u4F1A\u8BDD\u64CD\u4F5C",
    count: "{n}"
  },
  notebook: {
    tab: "\u7B14\u8BB0\u672C",
    title: "\u4F1A\u8BDD\u7B14\u8BB0\u672C",
    hint: "\u4EC5\u4FDD\u5B58\u5728\u672C\u673A\u6D4F\u89C8\u5668\uFF0C\u968F\u5F53\u524D\u4F1A\u8BDD\u4FDD\u7559",
    placeholder: "\u8BB0\u5F55\u5F53\u524D\u4F1A\u8BDD\u7684\u5173\u952E\u80CC\u666F\u3001\u5224\u65AD\u3001\u5F85\u529E\uFF0C\u6216\u7C98\u8D34\u9700\u8981\u53CD\u590D\u67E5\u770B\u7684\u7247\u6BB5\u2026",
    chars: "{n} \u5B57",
    clear: "\u6E05\u7A7A",
    copy: "\u590D\u5236",
    saved: "\u81EA\u52A8\u4FDD\u5B58\u5728\u672C\u673A"
  },
  keyInfo: {
    title: "\u5173\u952E\u4FE1\u606F",
    badge: "\u5173\u952E\u4FE1\u606F",
    show: "\u5C55\u5F00\u5173\u952E\u4FE1\u606F\uFF08\u53F3\u952E\u62D6\u52A8\uFF09",
    hide: "\u9690\u85CF\u5173\u952E\u4FE1\u606F",
    count: "{n} \u9879",
    empty: "\u8FD8\u6CA1\u6709\u5173\u952E\u4FE1\u606F\u3002\u6DFB\u52A0\u76EE\u6807\u5730\u5740\u3001\u8D26\u53F7\u6216\u5907\u6CE8\uFF0C\u6CE8\u5165\u65F6\u4F1A\u4E00\u5E76\u53D1\u9001\u3002",
    add: "\u6DFB\u52A0\u6761\u76EE",
    addPreset: "\u5FEB\u901F\u6DFB\u52A0",
    presetTarget: "\u76EE\u6807\u5730\u5740",
    presetTargetNote: "\u76EE\u6807 IP / \u57DF\u540D / \u7AEF\u53E3",
    presetSsh: "SSH \u8D26\u5BC6",
    presetSshNote: "\u7528\u6237\u540D / \u5BC6\u7801 / \u7AEF\u53E3",
    presetWeb: "Web \u8D26\u5BC6",
    presetWebNote: "\u767B\u5F55\u5730\u5740 / \u7528\u6237\u540D / \u5BC6\u7801",
    presetDb: "\u6570\u636E\u5E93\u8D26\u5BC6",
    presetDbNote: "\u7C7B\u578B / \u5730\u5740 / \u7528\u6237\u540D / \u5BC6\u7801",
    namePlaceholder: "\u9879\u76EE\uFF0C\u5982 \u76EE\u6807\u5730\u5740",
    valuePlaceholder: "\u503C\uFF0C\u5982 10.0.0.5",
    notePlaceholder: "\u8BF4\u660E\uFF08\u53EF\u9009\uFF09",
    copy: "\u590D\u5236",
    remove: "\u5220\u9664",
    collapse: "\u6298\u53E0\u6761\u76EE",
    expand: "\u5C55\u5F00\u6761\u76EE",
    collapseAll: "\u5168\u90E8\u6298\u53E0",
    expandAll: "\u5168\u90E8\u5C55\u5F00",
    injectOne: "\u6CE8\u5165\u6B64\u6761",
    inject: "\u518D\u6B21\u6CE8\u5165",
    injecting: "\u6CE8\u5165\u4E2D\u2026",
    localOnly: "\u9ED8\u8BA4\u4EC5\u5B58\u672C\u673A\uFF0C\u6CE8\u5165\u65F6\u53D1\u9001\u5230\u5F53\u524D\u4F1A\u8BDD",
    noItems: "\u6CA1\u6709\u53EF\u6CE8\u5165\u7684\u5173\u952E\u4FE1\u606F\u3002",
    noSession: "\u5F53\u524D\u4F1A\u8BDD\u4E0D\u53EF\u7528\uFF0C\u65E0\u6CD5\u6CE8\u5165\u3002",
    sessionInUse: "\u5F53\u524D\u4F1A\u8BDD\u88AB\u53E6\u4E00\u4E2A DSH \u8FDB\u7A0B\u5360\u7528\uFF0C\u65E0\u6CD5\u6CE8\u5165\u3002",
    untitled: "\u672A\u547D\u540D",
    injectPreamble: "\u4EE5\u4E0B\u662F\u6211\u8865\u5145\u7684\u5F53\u524D\u4F1A\u8BDD\u5173\u952E\u4FE1\u606F\uFF0C\u8BF7\u5728\u540E\u7EED\u5206\u6790\u3001\u5224\u65AD\u548C\u64CD\u4F5C\u4E2D\u4F18\u5148\u53C2\u8003\u3002\u8FD9\u4E9B\u4FE1\u606F\u7531\u6211\u624B\u52A8\u7EF4\u62A4\uFF0C\u53EF\u80FD\u5305\u542B\u654F\u611F\u51ED\u636E\uFF0C\u4EC5\u9650\u5F53\u524D\u6388\u6743\u73AF\u5883\u4F7F\u7528\uFF0C\u4E0D\u8981\u4E3B\u52A8\u6269\u6563\u3002",
    injectItem: "- {name}\uFF1A{value}",
    injectNote: "  \u8BF4\u660E\uFF1A{note}"
  },
  row: {
    highlight: "\u6807\u8BB0\u4E3A\u91CD\u8981\u4F1A\u8BDD",
    unhighlight: "\u53D6\u6D88\u91CD\u8981\u6807\u8BB0",
    important: "\u91CD\u8981\u4F1A\u8BDD"
  },
  menu: {
    highlight: "\u6807\u8BB0\u4E3A\u91CD\u8981",
    unhighlight: "\u53D6\u6D88\u91CD\u8981\u6807\u8BB0",
    addGroup: "\u52A0\u5165\u4F1A\u8BDD\u7EC4\u2026",
    separator: "\u5FEB\u6377\u64CD\u4F5C"
  },
  workspace: {
    pin: "\u7F6E\u9876\u5DE5\u4F5C\u533A",
    unpin: "\u53D6\u6D88\u7F6E\u9876\u5DE5\u4F5C\u533A"
  },
  file: {
    closeCurrent: "\u5173\u95ED\u5F53\u524D\u6807\u7B7E\u9875",
    closeLeft: "\u5173\u95ED\u5DE6\u4FA7\u6240\u6709\u6807\u7B7E\u9875",
    closeRight: "\u5173\u95ED\u53F3\u4FA7\u6240\u6709\u6807\u7B7E\u9875",
    closeAll: "\u5173\u95ED\u6240\u6709\u6807\u7B7E\u9875"
  },
  search: {
    title: "\u641C\u7D22\u5F53\u524D\u4F1A\u8BDD",
    trigger: "\u641C\u7D22\u4F1A\u8BDD\u6D88\u606F",
    triggerWithKeys: "\u641C\u7D22\u4F1A\u8BDD\u6D88\u606F\uFF08{keys}\uFF09",
    shortcutLabel: "\u641C\u7D22\u5F53\u524D\u4F1A\u8BDD\u6D88\u606F",
    placeholder: "\u641C\u7D22\u7528\u6237\u63D0\u793A\u8BCD\u6216 AI \u56DE\u590D\u2026",
    loading: "\u6B63\u5728\u641C\u7D22\u2026",
    noResults: "\u6CA1\u6709\u5339\u914D\u7684\u6D88\u606F",
    position: "{n} / {total}",
    prev: "\u4E0A\u4E00\u4E2A\u5339\u914D",
    next: "\u4E0B\u4E00\u4E2A\u5339\u914D",
    close: "\u5173\u95ED\u641C\u7D22",
    results: "\u641C\u7D22\u7ED3\u679C",
    user: "\u4F60",
    assistant: "AI",
    turn: "\u7B2C {turn} \u8F6E",
    matches: "{n} \u5904",
    footer: "Enter \u4E0B\u4E00\u4E2A \xB7 Shift+Enter \u4E0A\u4E00\u4E2A \xB7 Esc \u5173\u95ED",
    emptyHint: "\u641C\u7D22\u7528\u6237\u63D0\u793A\u8BCD\u4E0E AI \u56DE\u590D\uFF0C\u4E0D\u641C\u7D22\u601D\u8003\u8FC7\u7A0B",
    total: "\u5171 {n} \u5904\u5339\u914D",
    historyError: "\u8F83\u65E9\u5386\u53F2\u672A\u80FD\u5B8C\u6574\u52A0\u8F7D\uFF0C\u7ED3\u679C\u53EF\u80FD\u4E0D\u5B8C\u6574"
  },
  terminal: {
    openHere: "\u5728\u7EC8\u7AEF\u4E2D\u6253\u5F00",
    run: "\u8FD0\u884C",
    running: "\u542F\u52A8\u4E2D\u2026",
    unsupportedLang: "\u4E0D\u652F\u6301\u8FD0\u884C {lang} \u4EE3\u7801\u5757\u3002",
    empty: "\u4EE3\u7801\u5757\u4E3A\u7A7A\u3002",
    multilineCmd: "cmd \u4EC5\u652F\u6301\u5355\u884C\u547D\u4EE4\u3002",
    bashMissing: "\u672A\u68C0\u6D4B\u5230 Git Bash\uFF0C\u8BF7\u5148\u5B89\u88C5 Git for Windows\u3002",
    powershellMissing: "\u672A\u68C0\u6D4B\u5230 PowerShell\u3002",
    cmdMissing: "\u672A\u68C0\u6D4B\u5230 cmd\u3002",
    noShells: "\u6CA1\u6709\u53EF\u7528\u7684\u7EC8\u7AEF\u3002",
    noWorkspace: "\u5F53\u524D\u4F1A\u8BDD\u6CA1\u6709\u5DE5\u4F5C\u76EE\u5F55\u3002",
    noSidebar: "\u65E0\u6CD5\u6253\u5F00\u53F3\u4FA7\u8FB9\u680F\u7EC8\u7AEF\u3002",
    unavailable: "\u7EC8\u7AEF\u670D\u52A1\u4E0D\u53EF\u7528\u3002",
    openFailed: "\u6253\u5F00\u7EC8\u7AEF\u5931\u8D25\uFF1A{message}",
    timeout: "\u7EC8\u7AEF\u542F\u52A8\u8D85\u65F6\u3002"
  },
  markdown: {
    viewer: "Markdown\uFF08\u542B\u8FD0\u884C\u6309\u94AE\uFF09",
    copy: "\u590D\u5236",
    copied: "\u5DF2\u590D\u5236",
    codeBlock: "\u4EE3\u7801",
    wrap: "\u81EA\u52A8\u6362\u884C",
    unwrap: "\u53D6\u6D88\u81EA\u52A8\u6362\u884C",
    footnotes: "\u811A\u6CE8",
    frontmatter: "\u5143\u6570\u636E\uFF08frontmatter\uFF09"
  },
  templates: {
    button: "\u63D0\u793A\u8BCD\u6A21\u677F",
    title: "\u63D0\u793A\u8BCD\u6A21\u677F",
    count: "{n} \u4E2A\u6A21\u677F",
    close: "\u5173\u95ED",
    new: "\u65B0\u5EFA\u6A21\u677F",
    edit: "\u7F16\u8F91\u6A21\u677F",
    save: "\u4FDD\u5B58",
    cancel: "\u53D6\u6D88",
    delete: "\u5220\u9664\u6A21\u677F",
    deleteConfirm: "\u518D\u6B21\u70B9\u51FB\u786E\u8BA4\u5220\u9664\u6A21\u677F",
    nameLabel: "\u6A21\u677F\u6807\u9898",
    namePlaceholder: "\u4F8B\u5982\uFF1A\u4EE3\u7801\u5BA1\u67E5\u3001\u5468\u62A5\u751F\u6210",
    contentLabel: "\u63D0\u793A\u8BCD\u5185\u5BB9",
    contentPlaceholder: "\u5728\u8FD9\u91CC\u7F16\u5199\u53EF\u590D\u7528\u7684\u63D0\u793A\u8BCD\u2026",
    search: "\u641C\u7D22\u6A21\u677F\u6807\u9898\u6216\u5185\u5BB9\u2026",
    empty: "\u8FD8\u6CA1\u6709\u63D0\u793A\u8BCD\u6A21\u677F",
    emptyHint: "\u521B\u5EFA\u4E00\u4E2A\u5E38\u7528\u63D0\u793A\u8BCD\u6A21\u677F\uFF0C\u4E4B\u540E\u53EF\u4EE5\u968F\u65F6\u586B\u5165\u8F93\u5165\u6846\u6216\u76F4\u63A5\u53D1\u9001\u5230\u4F1A\u8BDD\u3002",
    noMatch: "\u6CA1\u6709\u5339\u914D\u7684\u6A21\u677F",
    fill: "\u586B\u5165",
    send: "\u53D1\u9001",
    sending: "\u53D1\u9001\u4E2D\u2026",
    fillHint: "\u586B\u5165\u5F53\u524D\u4F1A\u8BDD\u7684\u8F93\u5165\u6846\uFF0C\u53EF\u7EE7\u7EED\u7F16\u8F91\u540E\u53D1\u9001",
    sendHint: "\u76F4\u63A5\u4F5C\u4E3A\u4E00\u6761\u6D88\u606F\u53D1\u9001\u5230\u5F53\u524D\u4F1A\u8BDD",
    hintHero: "\u70B9\u51FB\u6A21\u677F\u586B\u5165\u8F93\u5165\u6846\uFF0C\u53EF\u518D\u8865\u5145\u5185\u5BB9\u540E\u53D1\u9001\u3002",
    hintHeader: "\u70B9\u51FB\u6A21\u677F\u586B\u5165\u8F93\u5165\u6846\uFF1B\u300C\u53D1\u9001\u300D\u4F1A\u76F4\u63A5\u6CE8\u5165\u5F53\u524D\u4F1A\u8BDD\u3002",
    groupTemplates: "\u63D0\u793A\u8BCD\u6A21\u677F",
    leftEmptyTemplates: "\u8FD8\u6CA1\u6709\u6A21\u677F\uFF0C\u70B9\u51FB\u53F3\u4FA7 \uFF0B \u65B0\u5EFA",
    newKeyItem: "\u65B0\u5EFA\u6761\u76EE",
    keyEmptyShort: "\u6682\u65E0\u5173\u952E\u4FE1\u606F\uFF0C\u70B9\u51FB \uFF0B \u6DFB\u52A0",
    emptyCenterTitle: "\u4ECE\u5DE6\u4FA7\u9009\u62E9\u4E00\u4E2A\u6A21\u677F\u6216\u5173\u952E\u4FE1\u606F",
    emptyCenterHint: "\u4E5F\u53EF\u4EE5\u65B0\u5EFA\u4E00\u4E2A\u63D0\u793A\u8BCD\u6A21\u677F\u5F00\u59CB\u7F16\u5199\u3002",
    tweakLabel: "\u6CE8\u5165\u5185\u5BB9\uFF08\u53EF\u5FAE\u8C03\uFF0C\u4E0D\u6539\u52A8\u539F\u6A21\u677F\uFF09",
    originalHint: "\u5F53\u524D\u4E3A\u6A21\u677F\u539F\u6587\uFF1B\u53EF\u76F4\u63A5\u4FEE\u6539\u4E0A\u65B9\u5185\u5BB9\u8FDB\u884C\u5FAE\u8C03\uFF0C\u4E0D\u4F1A\u6539\u52A8\u5DF2\u4FDD\u5B58\u7684\u6A21\u677F\u3002",
    tweakHint: "\u5FAE\u8C03\u53EA\u5F71\u54CD\u672C\u6B21\u586B\u5165\u6216\u53D1\u9001\uFF1B\u539F\u6A21\u677F\u4FDD\u6301\u4E0D\u53D8\u3002",
    tweakedBadge: "\u5DF2\u5FAE\u8C03",
    restoreOriginal: "\u6062\u590D\u539F\u6587",
    editOriginal: "\u7F16\u8F91\u539F\u6A21\u677F",
    saveAsNew: "\u53E6\u5B58\u4E3A\u65B0\u6A21\u677F",
    saveAsNewHint: "\u628A\u5F53\u524D\u7F16\u8F91\u533A\u7684\u5185\u5BB9\u4FDD\u5B58\u4E3A\u4E00\u4E2A\u72EC\u7ACB\u7684\u65B0\u6A21\u677F\uFF0C\u539F\u6A21\u677F\u4FDD\u6301\u4E0D\u53D8\u3002",
    saveAsTitlePlaceholder: "\u65B0\u6A21\u677F\u6807\u9898",
    saveAsTitleLabel: "\u65B0\u6A21\u677F\u6807\u9898",
    saveAsConfirm: "\u4FDD\u5B58\u4E3A\u65B0\u6A21\u677F",
    copySuffix: "\u526F\u672C",
    keyNameLabel: "\u540D\u79F0",
    keyValueLabel: "\u503C",
    keyNoteLabel: "\u8BF4\u660E\uFF08\u53EF\u9009\uFF09",
    keyPresetsLabel: "\u5FEB\u901F\u6DFB\u52A0\u9884\u8BBE\uFF08\u4F1A\u65B0\u5EFA\u4E00\u6761\uFF09",
    keyInjectHint: "\u5173\u952E\u4FE1\u606F\u4EC5\u4FDD\u5B58\u5728\u672C\u673A\uFF1B\u300C\u6CE8\u5165\u6B64\u6761\u300D\u6216\u300C\u6CE8\u5165\u5168\u90E8\u300D\u4F1A\u628A\u5185\u5BB9\u53D1\u9001\u5230\u5F53\u524D\u4F1A\u8BDD\u961F\u5217\u672B\u5C3E\u3002",
    keyHeroHint: "\u65B0\u4F1A\u8BDD\u5F00\u59CB\u540E\uFF0C\u53EF\u5728\u8FD9\u91CC\u628A\u5173\u952E\u4FE1\u606F\u6CE8\u5165\u4F1A\u8BDD\uFF1B\u5F53\u524D\u4EC5\u53EF\u7F16\u8F91\u4E0E\u4FDD\u5B58\u3002",
    keyInjectAllCount: "\u6CE8\u5165\u5168\u90E8\uFF08{n} \u6761\uFF09",
    keyDeleteConfirm: "\u518D\u6B21\u70B9\u51FB\u786E\u8BA4\u5220\u9664",
    titleRequired: "\u8BF7\u586B\u5199\u6A21\u677F\u6807\u9898\u3002",
    contentRequired: "\u8BF7\u586B\u5199\u63D0\u793A\u8BCD\u5185\u5BB9\u3002",
    saveFailed: "\u4FDD\u5B58\u6A21\u677F\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5\u3002",
    sendFailed: "\u53D1\u9001\u6A21\u677F\u5931\u8D25\uFF1A{message}",
    noSession: "\u5F53\u524D\u6CA1\u6709\u53EF\u6CE8\u5165\u7684\u4F1A\u8BDD\u3002",
    noComposer: "\u5F53\u524D\u65E0\u6CD5\u5199\u5165\u8F93\u5165\u6846\uFF0C\u8BF7\u5C1D\u8BD5\u76F4\u63A5\u53D1\u9001\u3002",
    insertFailed: "\u586B\u5165\u8F93\u5165\u6846\u5931\u8D25\uFF1A{message}"
  },
  skills: {
    button: "\u6280\u80FD\u7BA1\u7406",
    title: "\u6280\u80FD\u7BA1\u7406",
    subtitle: "\u6309\u7528\u6237\u3001\u9879\u76EE\u3001\u5185\u7F6E\u5206\u7C7B\u7BA1\u7406\u6280\u80FD\uFF0C\u67E5\u770B\u5E76\u7F16\u8F91\u6280\u80FD\u76EE\u5F55\u4E0B\u7684\u6587\u6863",
    search: "\u641C\u7D22\u6280\u80FD\u540D\u79F0\u6216\u63CF\u8FF0\u2026",
    listLabel: "\u6280\u80FD\u5217\u8868",
    newHint: "\u53EA\u9700\u586B\u5199\u6280\u80FD\u540D\u79F0\u548C\u63CF\u8FF0\u3002\u521B\u5EFA\u540E\u4F1A\u81EA\u52A8\u751F\u6210\u5E76\u6253\u5F00 SKILL.md\uFF0C\u6B63\u6587\u53EF\u5728\u53F3\u4FA7\u7F16\u8F91\u6846\u8F93\u5165\u540E\u4FDD\u5B58\uFF1B\u76EE\u5F55\u548C\u5F15\u7528\u6587\u6863\u53EF\u5728\u6280\u80FD\u76EE\u5F55\u6811\u4E0A\u53F3\u952E\u65B0\u5EFA\u3002",
    importZip: "\u5BFC\u5165 .zip",
    importTitle: "\u4ECE\u538B\u7F29\u5305\u5BFC\u5165\u6280\u80FD",
    contextRoot: "\u6280\u80FD\u6839\u76EE\u5F55",
    creatingIn: "\u521B\u5EFA\u4F4D\u7F6E\uFF1A{path}",
    docNameLabel: "\u6587\u6863\u540D\u79F0",
    docNamePlaceholder: "\u4F8B\u5982 guide.md\uFF08\u7701\u7565\u6269\u5C55\u540D\u81EA\u52A8\u8865 .md\uFF09",
    dirNameLabel: "\u76EE\u5F55\u540D\u79F0",
    dirNamePlaceholder: "\u4F8B\u5982 references",
    nameInvalid: '\u540D\u79F0\u4E0D\u80FD\u5305\u542B / \\ : * ? " < > | \u7B49\u5B57\u7B26\uFF0C\u4E5F\u4E0D\u80FD\u4EE5\u70B9\u6216\u7A7A\u683C\u7ED3\u5C3E\u3002',
    skillDocExists: "\u6280\u80FD\u6839\u76EE\u5F55\u4E0B\u7684 SKILL.md \u5DF2\u5B58\u5728\u3002",
    deleteDir: "\u5220\u9664\u76EE\u5F55",
    deleteDirConfirm: "\u518D\u6B21\u70B9\u51FB\u786E\u8BA4\u5220\u9664\u76EE\u5F55",
    deleteSkill: "\u5220\u9664\u6280\u80FD",
    deleteSkillConfirm: "\u518D\u6B21\u70B9\u51FB\u786E\u8BA4\u5220\u9664\u6280\u80FD",
    dirDeleted: "\u76EE\u5F55\u5DF2\u5220\u9664",
    categoriesLabel: "\u6280\u80FD\u5206\u7C7B",
    tabUser: "\u7528\u6237\u6280\u80FD",
    tabProject: "\u9879\u76EE\u6280\u80FD",
    tabBuiltin: "\u5185\u7F6E\u6280\u80FD",
    refresh: "\u5237\u65B0",
    new: "\u65B0\u5EFA\u6280\u80FD",
    close: "\u5173\u95ED",
    loading: "\u6B63\u5728\u52A0\u8F7D\u6280\u80FD\u2026",
    empty: "\u5F53\u524D\u6CA1\u6709\u6280\u80FD",
    emptyCategory: "\u8BE5\u5206\u7C7B\u4E0B\u6682\u65E0\u6280\u80FD",
    emptyHint: "\u4ECE\u5DE6\u4FA7\u9009\u62E9\u4E00\u4E2A\u6280\u80FD\u67E5\u770B\u5176\u76EE\u5F55\u6587\u6863\uFF0C\u6216\u70B9\u51FB\u300C\u65B0\u5EFA\u6280\u80FD\u300D\u3002",
    noMatch: "\u6CA1\u6709\u5339\u914D\u7684\u6280\u80FD",
    docsTitle: "\u6280\u80FD\u76EE\u5F55",
    newDoc: "\u65B0\u5EFA\u6587\u6863",
    newDir: "\u65B0\u5EFA\u76EE\u5F55",
    dirPathPlaceholder: "\u76EE\u5F55\u8DEF\u5F84\uFF0C\u5982 references \u6216 assets/images",
    docPathPlaceholder: "\u6587\u6863\u8DEF\u5F84\uFF0C\u5982 references/guide.md",
    docContentPlaceholder: "\u6587\u6863\u5185\u5BB9\u2026",
    createDir: "\u521B\u5EFA\u76EE\u5F55",
    createDoc: "\u521B\u5EFA\u6587\u6863",
    removeRow: "\u79FB\u9664",
    noDocs: "\u76EE\u5F55\u4E3A\u7A7A",
    selectDocHint: "\u4ECE\u5DE6\u4FA7\u76EE\u5F55\u6811\u9009\u62E9\u4E00\u4E2A\u6587\u6863\u67E5\u770B\u6216\u7F16\u8F91\u3002",
    loadDocFailed: "\u52A0\u8F7D\u6587\u6863\u5931\u8D25\uFF1A{message}",
    loadTreeFailed: "\u52A0\u8F7D\u6280\u80FD\u76EE\u5F55\u5931\u8D25\uFF1A{message}",
    docSaved: "\u6587\u6863\u5DF2\u4FDD\u5B58",
    docDeleted: "\u5DF2\u5220\u9664",
    docCreated: "\u6587\u6863\u5DF2\u521B\u5EFA",
    dirCreated: "\u76EE\u5F55\u5DF2\u521B\u5EFA",
    deleteDoc: "\u5220\u9664\u6587\u6863",
    deleteDocConfirm: "\u518D\u6B21\u70B9\u51FB\u786E\u8BA4\u5220\u9664\u6587\u6863",
    pathRequired: "\u8BF7\u586B\u5199\u8DEF\u5F84\u3002",
    binaryHint: "\u8BE5\u6587\u4EF6\u4E0D\u662F\u6587\u672C\u6587\u6863\uFF08\u6216\u4E3A\u4E8C\u8FDB\u5236\u8D44\u6E90\uFF09\uFF0C\u4EC5\u5217\u51FA\u6587\u4EF6\u540D\uFF0C\u4E0D\u63D0\u4F9B\u5185\u5BB9\u7F16\u8F91\u3002",
    docTooLarge: "\u8BE5\u6587\u6863\u8D85\u8FC7 1 MB\uFF0C\u4EC5\u5217\u51FA\u6587\u4EF6\u540D\uFF0C\u4E0D\u63D0\u4F9B\u5185\u5BB9\u7F16\u8F91\u3002",
    newDocsTitle: "\u6280\u80FD\u76EE\u5F55\u5185\u5BB9\uFF08\u53EF\u9009\uFF09",
    newDocsHint: "\u624B\u52A8\u521B\u5EFA\u65F6\u4E5F\u53EF\u4EE5\u6DFB\u52A0\u76EE\u5F55\u548C\u5176\u4ED6\u5F15\u7528\u6587\u6863\uFF1B\u6587\u6863\u8DEF\u5F84\u652F\u6301\u591A\u7EA7\u76EE\u5F55\uFF0C\u5982 references/guide.md\uFF0C\u521B\u5EFA\u65F6\u4F1A\u81EA\u52A8\u5EFA\u7ACB\u4E2D\u95F4\u7684\u7236\u76EE\u5F55\u3002",
    addDir: "\u6DFB\u52A0\u76EE\u5F55",
    addDoc: "\u6DFB\u52A0\u6587\u6863",
    source: {
      user: "\u7528\u6237",
      project: "\u9879\u76EE",
      builtin: "\u5185\u7F6E",
      custom: "\u81EA\u5B9A\u4E49",
      runtime: "\u8FD0\u884C\u65F6"
    },
    editable: "\u53EF\u7F16\u8F91",
    readOnly: "\u53EA\u8BFB",
    invalid: "\u65E0\u6548",
    invalidDetail: "\u6280\u80FD\u6587\u4EF6\u65E0\u6CD5\u88AB DSH \u6B63\u786E\u52A0\u8F7D\uFF1A{message}",
    shadowed: "\u88AB\u540C\u540D\u6280\u80FD\u8986\u76D6",
    stateEnabled: "\u5DF2\u542F\u7528",
    stateDisabled: "\u5DF2\u505C\u7528",
    stateInvalid: "\u65E0\u6548",
    modelInvocable: "\u6A21\u578B\u53EF\u81EA\u52A8\u8C03\u7528",
    userInvocable: "\u7528\u6237\u53EF\u8C03\u7528\uFF08/\u540D\u79F0\uFF09",
    toggleDirty: "\u8BF7\u5148\u4FDD\u5B58\u6216\u8FD8\u539F\u5F53\u524D\u4FEE\u6539",
    nameLabel: "\u540D\u79F0",
    namePlaceholder: "kebab-case\uFF0C\u4F8B\u5982 my-skill",
    uploadTitle: "\u4ECE\u538B\u7F29\u5305\u5BFC\u5165",
    uploadHint: "\u4E0A\u4F20\u5C06\u6574\u4E2A\u6280\u80FD\u76EE\u5F55\u6253\u5305\u5F97\u5230\u7684 .zip\uFF1A\u538B\u7F29\u5305\u9876\u5C42\u5E94\u4E3A\u4E00\u4E2A\u76EE\u5F55\uFF0C\u5185\u542B SKILL.md \u4EE5\u53CA\u53EF\u9009\u7684 references/\u3001scripts/\u3001assets/ \u7B49\u8D44\u6E90\u3002\u4E0D\u80FD\u53EA\u5355\u72EC\u538B\u7F29 SKILL.md \u6587\u4EF6\u3002",
    chooseZip: "\u9009\u62E9 .zip \u538B\u7F29\u5305",
    uploading: "\u6B63\u5728\u5BFC\u5165\u2026",
    uploaded: "\u5DF2\u5BFC\u5165\u6280\u80FD\u300C{name}\u300D",
    zipOnly: "\u53EA\u652F\u6301 .zip \u683C\u5F0F\u7684\u538B\u7F29\u5305\u3002",
    zipTooLarge: "\u538B\u7F29\u5305\u8FC7\u5927\uFF08\u6700\u5927 8 MB\uFF09\u3002",
    manualHeading: "\u6216\u624B\u52A8\u586B\u5199\u521B\u5EFA",
    descriptionLabel: "\u63CF\u8FF0",
    descriptionPlaceholder: "\u4F55\u65F6\u4F7F\u7528\u8FD9\u4E2A\u6280\u80FD\u3001\u5B83\u80FD\u505A\u4EC0\u4E48",
    scopeLabel: "\u5B58\u653E\u4F4D\u7F6E",
    scopeUser: "\u7528\u6237\uFF08~/.dsh/skills\uFF09",
    scopeProject: "\u9879\u76EE\uFF08\u5F53\u524D\u5DE5\u4F5C\u533A .dsh/skills\uFF09",
    bodyLabel: "\u6280\u80FD\u6B63\u6587\uFF08Markdown\uFF09",
    bodyPlaceholder: "\u5728\u8FD9\u91CC\u5199\u6280\u80FD\u7684\u6307\u4EE4\u5185\u5BB9\u2026",
    contentLabel: "SKILL.md \u5185\u5BB9",
    footHint: "\u7528\u6237\u6280\u80FD\u4F4D\u4E8E ~/.dsh/skills\uFF1B\u9879\u76EE\u6280\u80FD\u4F4D\u4E8E\u5F53\u524D\u5DE5\u4F5C\u533A .dsh/skills\u3002\u5728\u6280\u80FD\u76EE\u5F55\u6811\u4E0A\u53F3\u952E\u53EF\u65B0\u5EFA\u6587\u6863\u3001\u65B0\u5EFA\u76EE\u5F55\u6216\u5220\u9664\u3002",
    count: "{n} \u4E2A\u6280\u80FD",
    nameRequired: "\u8BF7\u586B\u5199\u6280\u80FD\u540D\u79F0\u3002",
    descriptionRequired: "\u8BF7\u586B\u5199\u63CF\u8FF0\u3002",
    create: "\u521B\u5EFA",
    cancel: "\u53D6\u6D88",
    save: "\u4FDD\u5B58",
    revert: "\u8FD8\u539F",
    delete: "\u5220\u9664",
    deleteConfirm: "\u518D\u6B21\u70B9\u51FB\u786E\u8BA4\u5220\u9664",
    saved: "\u5DF2\u4FDD\u5B58",
    created: "\u5DF2\u521B\u5EFA",
    deleted: "\u5DF2\u5220\u9664",
    dirty: "\u6709\u672A\u4FDD\u5B58\u7684\u4FEE\u6539",
    working: "\u5904\u7406\u4E2D\u2026",
    readonlyHint: "\u5185\u7F6E/\u81EA\u5B9A\u4E49\u6765\u6E90\u7684\u6280\u80FD\u4E3A\u53EA\u8BFB\uFF0C\u6587\u6863\u53EF\u67E5\u770B\u4F46\u4E0D\u80FD\u7F16\u8F91\u3001\u65B0\u5EFA\u6216\u5220\u9664\u3002",
    loadFailed: "\u52A0\u8F7D\u6280\u80FD\u5931\u8D25\uFF1A{message}"
  },
  fork: {
    title: "\u4ECE\u6307\u5B9A\u8F6E\u6B21\u5206\u53C9",
    description: "\u9009\u62E9\u4E00\u8F6E\u7528\u6237\u8F93\u5165\uFF0C\u4ECE\u8BE5\u8F6E\u5B8C\u6574\u5BF9\u8BDD\u4E4B\u540E\u521B\u5EFA\u65B0\u5206\u652F",
    group: "\u7528\u6237\u8F6E\u6B21",
    search: "\u641C\u7D22\u8F6E\u6B21\u5185\u5BB9\u2026",
    empty: "\u5F53\u524D\u4F1A\u8BDD\u8FD8\u6CA1\u6709\u53EF\u7528\u7684\u7528\u6237\u8F6E\u6B21\uFF0C\u6682\u65F6\u65E0\u6CD5\u5206\u53C9\u3002",
    noResults: "\u6CA1\u6709\u5339\u914D\u7684\u8F6E\u6B21\u3002",
    option: "\u7B2C {n} \u8F6E",
    optionDetail: "{time} \xB7 \u5B8C\u6574\u8F6E\u6B21",
    optionRunning: "{time} \xB7 \u8FDB\u884C\u4E2D\uFF0C\u4ECE\u5F53\u524D\u8FDB\u5EA6\u5206\u53C9",
    pending: "\u6B63\u5728\u521B\u5EFA\u5206\u652F\u2026",
    created: "\u5DF2\u4ECE\u7B2C {n} \u8F6E\u521B\u5EFA\u5206\u652F",
    failed: "\u5206\u53C9\u5931\u8D25\uFF1A{message}",
    openChild: "\u5DF2\u6253\u5F00\u65B0\u5206\u652F",
    turnEmpty: "\uFF08\u65E0\u6587\u672C\u8F93\u5165\uFF09"
  },
  cmd: {
    fork: "\u4ECE\u6307\u5B9A\u8F6E\u6B21\u5206\u53C9"
  },
  toast: {
    forkCreated: "\u5DF2\u4ECE\u7B2C {n} \u8F6E\u521B\u5EFA\u5206\u652F",
    forkOpened: "\u5DF2\u6253\u5F00\u65B0\u5206\u652F",
    forkFailed: "\u5206\u53C9\u5931\u8D25\uFF1A{message}",
    groupAdded: "\u5DF2\u52A0\u5165\u300C{name}\u300D",
    groupRemoved: "\u5DF2\u79FB\u51FA\u4F1A\u8BDD\u7EC4",
    groupCreated: "\u5DF2\u521B\u5EFA\u4F1A\u8BDD\u7EC4\u300C{name}\u300D",
    groupDeleted: "\u5DF2\u5220\u9664\u4F1A\u8BDD\u7EC4",
    highlightOn: "\u5DF2\u6807\u8BB0\u4E3A\u91CD\u8981\u4F1A\u8BDD",
    highlightOff: "\u5DF2\u53D6\u6D88\u91CD\u8981\u6807\u8BB0",
    workspacePinned: "\u5DF2\u7F6E\u9876\u5DE5\u4F5C\u533A",
    workspaceUnpinned: "\u5DF2\u53D6\u6D88\u7F6E\u9876\u5DE5\u4F5C\u533A",
    copied: "\u5DF2\u590D\u5236",
    copyFailed: "\u590D\u5236\u5931\u8D25",
    notebookCleared: "\u7B14\u8BB0\u672C\u5DF2\u6E05\u7A7A",
    keyInfoInjected: "\u5173\u952E\u4FE1\u606F\u5DF2\u6CE8\u5165\u5230\u4F1A\u8BDD\u672B\u5C3E",
    templateSaved: "\u6A21\u677F\u5DF2\u4FDD\u5B58",
    templateSavedAsNew: "\u5DF2\u53E6\u5B58\u4E3A\u65B0\u6A21\u677F",
    templateDeleted: "\u6A21\u677F\u5DF2\u5220\u9664",
    templateInserted: "\u6A21\u677F\u5DF2\u586B\u5165\u8F93\u5165\u6846",
    templateSent: "\u6A21\u677F\u5DF2\u53D1\u9001\u5230\u4F1A\u8BDD",
    templateFailed: "\u6A21\u677F\u53D1\u9001\u5931\u8D25\uFF1A{message}",
    keyInfoFailed: "\u6CE8\u5165\u5931\u8D25\uFF1A{message}"
  }
};
var en = {
  common: {
    current: "Current session",
    all: "All sessions",
    cancel: "Cancel",
    close: "Close",
    copy: "Copy",
    copied: "Copied",
    delete: "Delete",
    open: "Open",
    rename: "Rename",
    save: "Save",
    search: "Search",
    noSession: "No session selected",
    untitled: "Untitled session",
    sessions: "sessions",
    turn: "Turn {n}",
    loading: "Loading\u2026",
    retry: "Retry"
  },
  groups: {
    action: "New session group",
    createTitle: "New session group",
    createChildTitle: "New child group",
    createDescription: "A group belongs to the current workspace and nests at most three levels.",
    createChildDescription: "Create a child group under \u201C{name}\u201D.",
    namePlaceholder: "Group name, e.g. Payments refactor",
    create: "Create",
    createAndAdd: "Create and add",
    pickGroup: "Add to session group",
    pickGroupDescription: "Pick a group in the current workspace, or create one and add the session.",
    pickSessionTitle: "Add a session to this group",
    addSession: "Add session to group",
    addSessionTitle: "Add session",
    addSessionDescription: "Choose a session to move into \u201C{name}\u201D.",
    newSession: "Create session",
    newChild: "New child group",
    deleteGroup: "Delete session group",
    deleteTitle: "Delete session group?",
    deleteDescription: "Only the group is removed. Its sessions move up one level or become ungrouped.",
    deleteNestedDescription: "\u201C{name}\u201D and {n} child groups will be removed. Their sessions move up one level or become ungrouped.",
    renameTitle: "Rename session group",
    moveSession: "Move to another group",
    removeSession: "Remove from group",
    sessionCount: "{n} sessions",
    emptyName: "Group name cannot be empty.",
    duplicate: "A group with that name already exists at this level.",
    depthLimit: "Session groups nest at most three levels.",
    crossWorkspace: "A session and its group must belong to the same workspace.",
    noWorkspace: "This session is not in any workspace.",
    noUngroupedSessions: "This workspace has no sessions available to add.",
    createSessionFailed: "Could not create the session: {message}",
    groupMenu: "Group actions",
    sessionMenu: "Session actions",
    count: "{n}"
  },
  notebook: {
    tab: "Notebook",
    title: "Session notebook",
    hint: "Stored only in this browser and kept per session",
    placeholder: "Capture key context, decisions, follow-ups, or snippets you need to revisit\u2026",
    chars: "{n} chars",
    clear: "Clear",
    copy: "Copy",
    saved: "Auto-saved locally"
  },
  keyInfo: {
    title: "Key information",
    badge: "Key info",
    show: "Expand key information (right-drag to move)",
    hide: "Hide key information",
    count: "{n} items",
    empty: "No key information yet. Add targets, accounts, or notes and send them together when injecting.",
    add: "Add item",
    addPreset: "Quick add",
    presetTarget: "Target",
    presetTargetNote: "IP / hostname / port",
    presetSsh: "SSH credentials",
    presetSshNote: "Username / password / port",
    presetWeb: "Web credentials",
    presetWebNote: "Login URL / username / password",
    presetDb: "Database credentials",
    presetDbNote: "Type / host / username / password",
    namePlaceholder: "Item, e.g. Target address",
    valuePlaceholder: "Value, e.g. 10.0.0.5",
    notePlaceholder: "Note (optional)",
    copy: "Copy",
    remove: "Delete",
    collapse: "Collapse item",
    expand: "Expand item",
    collapseAll: "Collapse all",
    expandAll: "Expand all",
    injectOne: "Inject this item",
    inject: "Inject again",
    injecting: "Injecting\u2026",
    localOnly: "Stored locally; sent only when injected",
    noItems: "There is no key information to inject.",
    noSession: "The current session is unavailable for injection.",
    sessionInUse: "The session is owned by another DSH process and cannot be injected into.",
    untitled: "Untitled",
    injectPreamble: "These are key details I maintain for the current session. Prefer them in later analysis, decisions, and operations. They may contain credentials and are intended only for this authorized environment; do not spread them elsewhere.",
    injectItem: "- {name}: {value}",
    injectNote: "  Note: {note}"
  },
  row: {
    highlight: "Mark as important",
    unhighlight: "Remove important mark",
    important: "Important session"
  },
  menu: {
    highlight: "Mark as important",
    unhighlight: "Remove important mark",
    addGroup: "Add to session group\u2026",
    separator: "Quick actions"
  },
  workspace: {
    pin: "Pin workspace",
    unpin: "Unpin workspace"
  },
  file: {
    closeCurrent: "Close current tab",
    closeLeft: "Close all tabs to the left",
    closeRight: "Close all tabs to the right",
    closeAll: "Close all tabs"
  },
  search: {
    title: "Search this session",
    trigger: "Search session messages",
    triggerWithKeys: "Search session messages ({keys})",
    shortcutLabel: "Search messages in this session",
    placeholder: "Search user prompts or AI replies\u2026",
    loading: "Searching\u2026",
    noResults: "No matching messages",
    position: "{n} / {total}",
    prev: "Previous match",
    next: "Next match",
    close: "Close search",
    results: "Search results",
    user: "You",
    assistant: "AI",
    turn: "Turn {turn}",
    matches: "{n}",
    footer: "Enter next \xB7 Shift+Enter previous \xB7 Esc close",
    emptyHint: "Search user prompts and AI replies; reasoning is excluded",
    total: "{n} matches",
    historyError: "Older history could not be fully loaded; results may be incomplete"
  },
  terminal: {
    openHere: "Open in terminal",
    run: "Run",
    running: "Starting\u2026",
    unsupportedLang: "Running {lang} code blocks is not supported.",
    empty: "The code block is empty.",
    multilineCmd: "cmd supports single-line commands only.",
    bashMissing: "Git Bash was not detected. Install Git for Windows first.",
    powershellMissing: "PowerShell was not detected.",
    cmdMissing: "cmd was not detected.",
    noShells: "No terminal is available.",
    noWorkspace: "This session has no working directory.",
    noSidebar: "Could not open a right-sidebar terminal.",
    unavailable: "Terminal service unavailable.",
    openFailed: "Failed to open the terminal: {message}",
    timeout: "Terminal startup timed out."
  },
  markdown: {
    viewer: "Markdown (with Run buttons)",
    copy: "Copy",
    copied: "Copied",
    codeBlock: "Code",
    wrap: "Wrap lines",
    unwrap: "Unwrap lines",
    footnotes: "Footnotes",
    frontmatter: "Frontmatter"
  },
  templates: {
    button: "Prompt templates",
    title: "Prompt templates",
    count: "{n} templates",
    close: "Close",
    new: "New template",
    edit: "Edit template",
    save: "Save",
    cancel: "Cancel",
    delete: "Delete template",
    deleteConfirm: "Click again to confirm template deletion",
    nameLabel: "Template title",
    namePlaceholder: "e.g. Code review, Weekly report",
    contentLabel: "Prompt content",
    contentPlaceholder: "Write a reusable prompt here\u2026",
    search: "Search template title or content\u2026",
    empty: "No prompt templates yet",
    emptyHint: "Create a reusable prompt template to fill the composer or send it to a session at any time.",
    noMatch: "No matching templates",
    fill: "Fill",
    send: "Send",
    sending: "Sending\u2026",
    fillHint: "Fill the current session composer; edit before sending",
    sendHint: "Send directly as a message to the current session",
    hintHero: "Click a template to fill the composer, then edit and send.",
    hintHeader: "Click a template to fill the composer; Send injects it into the current session.",
    groupTemplates: "Prompt templates",
    leftEmptyTemplates: "No templates yet \u2014 click + on the right to create one",
    newKeyItem: "New item",
    keyEmptyShort: "No key information yet \u2014 click + to add",
    emptyCenterTitle: "Select a template or key-information item on the left",
    emptyCenterHint: "Or create a new prompt template to start writing.",
    tweakLabel: "Injection content (tweak without changing the original template)",
    originalHint: "This is the stored template text. Edit it above to fine-tune this injection; the saved template is untouched.",
    tweakHint: "Your tweak applies only to this fill or send; the original template stays unchanged.",
    tweakedBadge: "Tweaked",
    restoreOriginal: "Restore original",
    editOriginal: "Edit original",
    saveAsNew: "Save as new template",
    saveAsNewHint: "Save the current editor content as an independent new template; the original stays unchanged.",
    saveAsTitlePlaceholder: "New template title",
    saveAsTitleLabel: "New template title",
    saveAsConfirm: "Save as new template",
    copySuffix: "copy",
    keyNameLabel: "Name",
    keyValueLabel: "Value",
    keyNoteLabel: "Note (optional)",
    keyPresetsLabel: "Quick-add presets (creates a new item)",
    keyInjectHint: "Key information is stored locally; Inject this item / Inject all sends it to the end of the current session queue.",
    keyHeroHint: "Once the new session starts you can inject key information here; for now it can only be edited and saved.",
    keyInjectAllCount: "Inject all ({n})",
    keyDeleteConfirm: "Click again to confirm deletion",
    titleRequired: "Enter a template title.",
    contentRequired: "Enter prompt content.",
    saveFailed: "Failed to save the template. Try again.",
    sendFailed: "Failed to send the template: {message}",
    noSession: "There is no session to inject into.",
    noComposer: "The composer is not writable right now. Try sending directly.",
    insertFailed: "Failed to fill the composer: {message}"
  },
  skills: {
    button: "Skills",
    title: "Skills",
    subtitle: "Manage skills by User, Project, and Built-in categories; view and edit documents inside each skill directory",
    search: "Search skill name or description\u2026",
    listLabel: "Skill list",
    newHint: "Only the skill name and description are required. SKILL.md is created and opened here automatically; type the body in the editor on the right and save. Right-click the skill directory tree to create folders or reference documents.",
    importZip: "Import .zip",
    importTitle: "Import a skill from archive",
    contextRoot: "Skill root",
    creatingIn: "Create in: {path}",
    docNameLabel: "Document name",
    docNamePlaceholder: "e.g. guide.md (.md is added when the extension is omitted)",
    dirNameLabel: "Folder name",
    dirNamePlaceholder: "e.g. references",
    nameInvalid: 'The name cannot contain / \\ : * ? " < > | and cannot end with a dot or space.',
    skillDocExists: "SKILL.md already exists in the skill root.",
    deleteDir: "Delete folder",
    deleteDirConfirm: "Click again to confirm folder deletion",
    deleteSkill: "Delete skill",
    deleteSkillConfirm: "Click again to confirm skill deletion",
    dirDeleted: "Folder deleted",
    categoriesLabel: "Skill categories",
    tabUser: "User",
    tabProject: "Project",
    tabBuiltin: "Built-in",
    refresh: "Refresh",
    new: "New skill",
    close: "Close",
    loading: "Loading skills\u2026",
    empty: "No skills yet",
    emptyCategory: "No skills in this category yet",
    emptyHint: "Pick a skill on the left to open its directory, or click \u201CNew skill\u201D.",
    noMatch: "No matching skills",
    docsTitle: "Skill directory",
    newDoc: "New document",
    newDir: "New folder",
    dirPathPlaceholder: "Folder path, e.g. references or assets/images",
    docPathPlaceholder: "Document path, e.g. references/guide.md",
    docContentPlaceholder: "Document content\u2026",
    createDir: "Create folder",
    createDoc: "Create document",
    removeRow: "Remove",
    noDocs: "Directory is empty",
    selectDocHint: "Pick a document in the directory tree to view or edit it.",
    loadDocFailed: "Failed to load document: {message}",
    loadTreeFailed: "Failed to load skill directory: {message}",
    docSaved: "Document saved",
    docDeleted: "Deleted",
    docCreated: "Document created",
    dirCreated: "Folder created",
    deleteDoc: "Delete document",
    deleteDocConfirm: "Click again to confirm document deletion",
    pathRequired: "Enter a path.",
    binaryHint: "This file is not a text document (or is a binary resource). Only its name is listed; editing is not available.",
    docTooLarge: "This document exceeds 1 MB. Only its name is listed; editing is not available.",
    newDocsTitle: "Skill directory contents (optional)",
    newDocsHint: "Manual creation can also add folders and reference documents. Document paths may be nested, e.g. references/guide.md; missing parent folders are created automatically.",
    addDir: "Add folder",
    addDoc: "Add document",
    source: {
      user: "User",
      project: "Project",
      builtin: "Built-in",
      custom: "Custom",
      runtime: "Runtime"
    },
    editable: "Editable",
    readOnly: "Read-only",
    invalid: "Invalid",
    invalidDetail: "DSH cannot load this skill file: {message}",
    shadowed: "Shadowed by same-name skill",
    stateEnabled: "Enabled",
    stateDisabled: "Disabled",
    stateInvalid: "Invalid",
    modelInvocable: "Model can auto-invoke",
    userInvocable: "User can invoke (/name)",
    toggleDirty: "Save or revert your edits first",
    nameLabel: "Name",
    namePlaceholder: "kebab-case, e.g. my-skill",
    uploadTitle: "Import from archive",
    uploadHint: "Upload a .zip created by packing the whole skill directory: the archive's top level should be one folder containing SKILL.md and optional references/, scripts/, assets/ resources. Do not zip the standalone SKILL.md file.",
    chooseZip: "Choose .zip archive",
    uploading: "Importing\u2026",
    uploaded: "Imported skill \u201C{name}\u201D",
    zipOnly: "Only .zip archives are supported.",
    zipTooLarge: "Archive is too large (max 8 MB).",
    manualHeading: "Or create manually",
    descriptionLabel: "Description",
    descriptionPlaceholder: "When to use this skill and what it does",
    scopeLabel: "Location",
    scopeUser: "User (~/.dsh/skills)",
    scopeProject: "Project (workspace .dsh/skills)",
    bodyLabel: "Skill body (Markdown)",
    bodyPlaceholder: "Write the skill instructions here\u2026",
    contentLabel: "SKILL.md content",
    footHint: "User skills live in ~/.dsh/skills; project skills in the workspace .dsh/skills. Right-click a folder or file in the skill tree to create or delete.",
    count: "{n} skills",
    nameRequired: "Enter a skill name.",
    descriptionRequired: "Enter a description.",
    create: "Create",
    cancel: "Cancel",
    save: "Save",
    revert: "Revert",
    delete: "Delete",
    deleteConfirm: "Click again to confirm",
    saved: "Saved",
    created: "Created",
    deleted: "Deleted",
    dirty: "Unsaved changes",
    working: "Working\u2026",
    readonlyHint: "Built-in and custom provider skills are read-only: documents can be viewed but not edited, created, or deleted.",
    loadFailed: "Failed to load skills: {message}"
  },
  fork: {
    title: "Fork from a turn",
    description: "Pick a user turn and branch after that complete exchange",
    group: "User turns",
    search: "Search turn text\u2026",
    empty: "This session has no user turns to fork from yet.",
    noResults: "No matching turns.",
    option: "Turn {n}",
    optionDetail: "{time} \xB7 complete turn",
    optionRunning: "{time} \xB7 in progress, branches from current point",
    pending: "Creating branch\u2026",
    created: "Created a branch from turn {n}",
    failed: "Fork failed: {message}",
    openChild: "Opened the new branch",
    turnEmpty: "(no text input)"
  },
  cmd: {
    fork: "Fork from a turn"
  },
  toast: {
    forkCreated: "Created a branch from turn {n}",
    forkOpened: "Opened the new branch",
    forkFailed: "Fork failed: {message}",
    groupAdded: "Added to \u201C{name}\u201D",
    groupRemoved: "Removed from session group",
    groupCreated: "Created session group \u201C{name}\u201D",
    groupDeleted: "Session group deleted",
    highlightOn: "Marked as important",
    highlightOff: "Important mark removed",
    workspacePinned: "Workspace pinned",
    workspaceUnpinned: "Workspace unpinned",
    copied: "Copied",
    copyFailed: "Copy failed",
    notebookCleared: "Notebook cleared",
    keyInfoInjected: "Key information injected at the end of the session",
    templateSaved: "Template saved",
    templateSavedAsNew: "Saved as a new template",
    templateDeleted: "Template deleted",
    templateInserted: "Template filled into the composer",
    templateSent: "Template sent to the session",
    templateFailed: "Failed to send the template: {message}",
    keyInfoFailed: "Injection failed: {message}"
  }
};
function flattenMessages(source, prefix = "", target = {}) {
  for (const [key, value] of Object.entries(source)) {
    const flatKey = prefix === "" ? key : `${prefix}.${key}`;
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      flattenMessages(value, flatKey, target);
    } else {
      target[flatKey] = String(value);
    }
  }
  return target;
}
var zhMessages = flattenMessages(zh);
var enMessages = flattenMessages(en);
function fmt(t, key, vars) {
  let value = t(key);
  if (vars === void 0) return value;
  for (const [name2, replacement] of Object.entries(vars)) {
    value = String(value).split(`{${name2}}`).join(String(replacement));
  }
  return value;
}

// src/overlays.js
var draggedSession2 = null;
function startSessionDrag(event, sessionId, workspaceId) {
  if (typeof sessionId !== "string" || typeof workspaceId !== "string") {
    event.preventDefault();
    return;
  }
  draggedSession2 = { sessionId, workspaceId };
  const transfer = event.dataTransfer;
  if (transfer !== null && transfer !== void 0) {
    try {
      transfer.effectAllowed = "move";
      transfer.setData("application/x-dsh-handy-session", sessionId);
      transfer.setData("text/plain", sessionId);
    } catch {
    }
  }
  if (event.currentTarget instanceof HTMLElement) {
    event.currentTarget.setAttribute("data-handy-dragging", "true");
  }
}
function endSessionDrag() {
  draggedSession2 = null;
  if (typeof document === "undefined") return;
  for (const node of document.querySelectorAll(
    "[data-handy-dragging], [data-handy-drop]"
  )) {
    node.removeAttribute("data-handy-dragging");
    node.removeAttribute("data-handy-drop");
  }
}
var activeMenu = null;
function closeActiveMenu() {
  if (activeMenu === null) return;
  const current = activeMenu;
  activeMenu = null;
  current.cleanup();
  current.element.remove();
}
function showMenu(anchor, items) {
  if (typeof document === "undefined" || anchor === null || anchor === void 0)
    return;
  closeActiveMenu();
  const menu = document.createElement("div");
  menu.className = "hy-menu";
  menu.setAttribute("data-handy-menu", "true");
  menu.setAttribute("role", "menu");
  for (const item of items) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "hy-menu-item";
    button.setAttribute("role", "menuitem");
    if (item.danger === true) button.setAttribute("data-danger", "true");
    button.textContent = item.label;
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      closeActiveMenu();
      item.onSelect?.();
    });
    menu.appendChild(button);
  }
  document.body.appendChild(menu);
  const rect = anchor.getBoundingClientRect();
  const width = menu.offsetWidth;
  const height = menu.offsetHeight;
  const left = Math.max(
    8,
    Math.min(window.innerWidth - width - 8, rect.right - width)
  );
  const top = rect.bottom + 6 + height > window.innerHeight - 8 ? Math.max(8, rect.top - height - 6) : rect.bottom + 6;
  menu.style.left = `${left}px`;
  menu.style.top = `${top}px`;
  const onPointerDown = (event) => {
    if (event.target instanceof Node && menu.contains(event.target)) return;
    closeActiveMenu();
  };
  const onKeyDown = (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closeActiveMenu();
    }
  };
  const onScroll = () => closeActiveMenu();
  window.addEventListener("pointerdown", onPointerDown, true);
  window.addEventListener("keydown", onKeyDown, true);
  window.addEventListener("resize", onScroll);
  window.addEventListener("scroll", onScroll, true);
  activeMenu = {
    element: menu,
    cleanup() {
      window.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("scroll", onScroll, true);
    }
  };
}
function openModal({
  title,
  description,
  body,
  confirmLabel,
  onConfirm,
  danger = false,
  validate
}) {
  if (typeof document === "undefined") return;
  const backdrop = document.createElement("div");
  backdrop.className = "hy-modal-backdrop";
  backdrop.setAttribute("data-handy-modal", "true");
  const panel = document.createElement("div");
  panel.className = "hy-modal";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "true");
  panel.setAttribute("aria-label", title);
  const heading = document.createElement("h2");
  heading.className = "hy-modal-title";
  heading.textContent = title;
  panel.appendChild(heading);
  if (description !== void 0 && description !== "") {
    const copy = document.createElement("div");
    copy.className = "hy-modal-desc";
    copy.textContent = description;
    panel.appendChild(copy);
  }
  if (body !== void 0) panel.appendChild(body);
  const error = document.createElement("div");
  error.className = "hy-modal-error";
  panel.appendChild(error);
  const actions = document.createElement("div");
  actions.className = "hy-modal-actions";
  const cancel = document.createElement("button");
  cancel.type = "button";
  cancel.className = "hy-btn";
  cancel.textContent = handyT("common.cancel");
  const confirm = document.createElement("button");
  confirm.type = "button";
  confirm.className = danger ? "hy-btn hy-btn-danger-text" : "hy-btn hy-btn-primary";
  confirm.textContent = confirmLabel;
  actions.append(cancel, confirm);
  panel.appendChild(actions);
  backdrop.appendChild(panel);
  document.body.appendChild(backdrop);
  const close = () => {
    document.removeEventListener("keydown", onKeyDown, true);
    backdrop.remove();
  };
  const submit = () => {
    const problem = validate?.();
    if (problem !== void 0 && problem !== "") {
      error.textContent = problem;
      return;
    }
    close();
    onConfirm?.();
  };
  const onKeyDown = (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    }
    if (event.key === "Enter" && event.target instanceof HTMLElement && event.target.tagName === "INPUT") {
      event.preventDefault();
      submit();
    }
  };
  cancel.addEventListener("click", close);
  confirm.addEventListener("click", submit);
  backdrop.addEventListener("pointerdown", (event) => {
    if (event.target === backdrop) close();
  });
  document.addEventListener("keydown", onKeyDown, true);
  globalThis.setTimeout(() => {
    panel.querySelector("input")?.focus();
    panel.querySelector("input")?.select?.();
  }, 0);
  return { close, panel, error };
}
function showTextDialog({
  title,
  description,
  placeholder,
  initialValue = "",
  confirmLabel,
  onConfirm
}) {
  const input = document.createElement("input");
  input.className = "hy-input";
  input.placeholder = placeholder ?? "";
  input.value = initialValue;
  const modal = openModal({
    title,
    description,
    body: input,
    confirmLabel,
    validate: () => input.value.trim() === "" ? handyT("groups.emptyName") : void 0,
    onConfirm: () => onConfirm(input.value.trim())
  });
  return modal;
}
function showConfirmDialog({
  title,
  description,
  confirmLabel,
  danger = false,
  onConfirm
}) {
  return openModal({ title, description, confirmLabel, danger, onConfirm });
}
function showChoiceDialog({ title, description, options, extra, onSelect }) {
  const list = document.createElement("div");
  list.className = "hy-modal-list";
  for (const option of options) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "hy-modal-option";
    const label = document.createElement("span");
    label.textContent = option.label;
    button.appendChild(label);
    if (option.detail !== void 0) {
      const detail = document.createElement("span");
      detail.className = "hy-modal-option-detail";
      detail.textContent = option.detail;
      button.appendChild(detail);
    }
    button.addEventListener("click", () => {
      modal.close();
      onSelect(option.value);
    });
    list.appendChild(button);
  }
  if (extra !== void 0) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "hy-modal-option";
    button.style.color = "var(--hy-brand)";
    button.textContent = extra.label;
    button.addEventListener("click", () => {
      modal.close();
      onSelect(extra.value);
    });
    list.appendChild(button);
  }
  const modal = openModal({
    title,
    description,
    body: list,
    confirmLabel: handyT("common.cancel"),
    onConfirm: () => {
    }
  });
  const footer = modal.panel.querySelector(".hy-modal-actions");
  if (footer !== null) {
    footer.textContent = "";
    const close = document.createElement("button");
    close.type = "button";
    close.className = "hy-btn";
    close.textContent = handyT("common.cancel");
    close.addEventListener("click", () => modal.close());
    footer.appendChild(close);
  }
  return modal;
}

// src/session.js
function currentSessionId(list) {
  if (list === null || typeof list !== "object") return void 0;
  return Object.values(list.byId ?? {}).find(
    (row) => (row.retainedBy?.mainView ?? 0) > 0
  )?.id;
}
function sessionTitle(summary, t) {
  const title = typeof summary?.displayTitle === "string" && summary.displayTitle.trim() !== "" ? summary.displayTitle.trim() : typeof summary?.title === "string" && summary.title.trim() !== "" ? summary.title.trim() : "";
  return title === "" ? t("common.untitled") : title;
}
function excerpt(text, max = 72) {
  const clean = String(text ?? "").replace(/\s+/g, " ").trim();
  if (clean === "") return "";
  return clean.length > max ? `${clean.slice(0, max)}\u2026` : clean;
}
function formatTime(ms, locale) {
  if (!Number.isFinite(ms) || ms <= 0) return "\u2014";
  try {
    return new Intl.DateTimeFormat(locale === "en" ? "en" : "zh-CN", {
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    }).format(new Date(ms));
  } catch {
    return new Date(ms).toLocaleString();
  }
}
function textOfContent(content) {
  if (!Array.isArray(content)) return "";
  const parts = [];
  for (const block of content) {
    if (block === null || typeof block !== "object") continue;
    if (block.type === "text" && typeof block.text === "string" && block.text.trim() !== "") {
      parts.push(block.text);
    }
  }
  return parts.join("\n").trim();
}
function eventOf(entry) {
  if (entry === null || typeof entry !== "object") return void 0;
  return entry.event ?? entry;
}
function parseTurns(entries) {
  const events = [];
  for (const entry of entries ?? []) {
    const event = eventOf(entry);
    if (event === null || typeof event !== "object") continue;
    if (!Number.isSafeInteger(event.seq) || event.seq < 0) continue;
    events.push(event);
  }
  events.sort((left, right) => left.seq - right.seq);
  const turns = /* @__PURE__ */ new Map();
  let currentTurn = null;
  let pendingPrompts = [];
  let forkCut = null;
  const ensure = (number) => {
    let row = turns.get(number);
    if (row === void 0) {
      row = {
        turn: number,
        prompt: "",
        reply: "",
        startSeq: null,
        endSeq: null,
        lastSeq: null,
        completed: false,
        time: null
      };
      turns.set(number, row);
    }
    return row;
  };
  for (const event of events) {
    if (event.type === "session/end-seed" && event.data?.inherited === true && forkCut === null) {
      forkCut = event.seq > 0 ? event.seq - 1 : 0;
    }
    if (event.type === "user/message") {
      const source = event.data?.source;
      if (source !== void 0 && source !== null && source.kind !== "user")
        continue;
      const text = textOfContent(event.data?.content);
      if (text === "") continue;
      if (currentTurn !== null) {
        const row = ensure(currentTurn);
        row.prompt = row.prompt === "" ? text : `${row.prompt}
${text}`;
        row.time ?? (row.time = event.time);
        row.lastSeq = event.seq;
      } else {
        pendingPrompts.push({ text, time: event.time, seq: event.seq });
      }
      continue;
    }
    if (event.type === "turn/start") {
      const number = event.data?.turn;
      if (!Number.isSafeInteger(number) || number < 0) continue;
      currentTurn = number;
      const row = ensure(number);
      row.startSeq ?? (row.startSeq = event.seq);
      row.time ?? (row.time = event.time);
      if (pendingPrompts.length > 0) {
        row.prompt = pendingPrompts.map((item) => item.text).join("\n");
        row.time = pendingPrompts[0].time ?? row.time;
        row.lastSeq = Math.max(
          row.lastSeq ?? 0,
          ...pendingPrompts.map((item) => item.seq)
        );
        pendingPrompts = [];
      }
      continue;
    }
    if (event.type === "assistant/message") {
      const number = event.data?.turn;
      if (!Number.isSafeInteger(number) || number < 0) continue;
      const row = ensure(number);
      if (pendingPrompts.length > 0 && row.prompt === "") {
        row.prompt = pendingPrompts.map((item) => item.text).join("\n");
        row.time = pendingPrompts[0].time ?? row.time;
        row.lastSeq = Math.max(
          row.lastSeq ?? 0,
          ...pendingPrompts.map((item) => item.seq)
        );
        pendingPrompts = [];
      }
      const text = textOfContent(event.data?.message?.content);
      if (text !== "")
        row.reply = row.reply === "" ? text : `${row.reply}
${text}`;
      row.lastSeq = event.seq;
      row.time ?? (row.time = event.time);
      continue;
    }
    if (event.type === "turn/end") {
      const number = event.data?.turn;
      if (!Number.isSafeInteger(number) || number < 0) continue;
      const row = ensure(number);
      row.endSeq = event.seq;
      row.completed = true;
      row.lastSeq = event.seq;
      if (currentTurn === number) currentTurn = null;
    }
  }
  if (pendingPrompts.length > 0 && currentTurn !== null) {
    const row = ensure(currentTurn);
    row.prompt = [row.prompt, ...pendingPrompts.map((item) => item.text)].filter(Boolean).join("\n");
    row.lastSeq = Math.max(
      row.lastSeq ?? 0,
      ...pendingPrompts.map((item) => item.seq)
    );
  }
  const result = [...turns.values()].filter(
    (row) => row.startSeq !== null || row.completed || row.prompt !== "" || row.reply !== ""
  ).sort((left, right) => left.turn - right.turn);
  return { turns: result, forkCut };
}
function forkableTurns(entries) {
  return parseTurns(entries).turns.filter((row) => {
    if (row.prompt === "" && row.reply === "") return false;
    return Number.isSafeInteger(row.endSeq) || Number.isSafeInteger(row.lastSeq) || Number.isSafeInteger(row.startSeq);
  });
}
function readEntries(ctx, sessionId) {
  const binding = ctx.get("sessions")?.binding(sessionId);
  return binding?.eventSource?.getSnapshot?.()?.entries;
}

// src/actions.js
function makeActions(ctx, t, locale) {
  const say = (key, vars, kind = "info") => {
    commit(
      {
        toast: {
          id: uid("toast"),
          kind,
          message: fmt(t, key, vars)
        }
      },
      { persist: false }
    );
  };
  const workspaceItems = () => ctx.get("workspaces")?.list?.getSnapshot?.()?.items ?? [];
  const workspaceOfSession = (sessionId) => workspaceItems().find(
    (workspace) => workspace.sessionIds.includes(sessionId)
  );
  const workspaceById = (workspaceId) => workspaceItems().find((workspace) => workspace.workspaceId === workspaceId);
  const groupsInWorkspace = (workspaceId) => state.groups.filter((group) => group.workspaceId === workspaceId);
  const groupDepth = (groupId) => {
    let depth = 1;
    let cursor = state.groups.find((group) => group.id === groupId);
    const seen = /* @__PURE__ */ new Set();
    while (cursor?.parentId !== null && cursor?.parentId !== void 0) {
      if (seen.has(cursor.id)) return 99;
      seen.add(cursor.id);
      cursor = state.groups.find((group) => group.id === cursor.parentId);
      depth += 1;
      if (depth > 3) return depth;
    }
    return depth;
  };
  const descendantGroupIds = (groupId) => {
    const result = [groupId];
    for (let index = 0; index < result.length; index += 1) {
      for (const group of state.groups) {
        if (group.parentId === result[index]) result.push(group.id);
      }
    }
    return result;
  };
  const assignSession = (groupId, sessionId) => {
    const target = state.groups.find((group) => group.id === groupId);
    if (target === void 0) return null;
    const workspace = workspaceOfSession(sessionId);
    if (workspace === void 0 || workspace.workspaceId !== target.workspaceId) {
      say("groups.crossWorkspace", void 0, "error");
      return null;
    }
    const groups = state.groups.map((group) => {
      const without = group.sessionIds.filter((id) => id !== sessionId);
      if (group.id === groupId) {
        return {
          ...group,
          sessionIds: [...without, sessionId],
          expanded: true
        };
      }
      return without.length === group.sessionIds.length ? group : { ...group, sessionIds: without };
    });
    commit({ groups });
    return target;
  };
  const openSession = (sessionId) => {
    if (typeof sessionId !== "string" || sessionId === "") return;
    try {
      ctx.get("uiWorkspace")?.openSession(sessionId);
    } catch (error) {
      console.warn("dsh-handy: cannot open session", error);
    }
  };
  const copy = async (text) => {
    try {
      if (globalThis.navigator?.clipboard?.writeText !== void 0) {
        await globalThis.navigator.clipboard.writeText(text);
      } else {
        const area = document.createElement("textarea");
        area.value = text;
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        area.remove();
      }
      say("toast.copied");
      return true;
    } catch {
      say("toast.copyFailed", void 0, "error");
      return false;
    }
  };
  const jumpToTurn = (sessionId, turn) => {
    openSession(sessionId);
    let attempts = 0;
    const tick = () => {
      const element = document.querySelector(
        `[data-turn-tail="${Number(turn)}"]`
      );
      if (element !== null) {
        element.scrollIntoView({ block: "center", behavior: "smooth" });
        return;
      }
      attempts += 1;
      if (attempts < 24) globalThis.setTimeout(tick, 250);
    };
    globalThis.setTimeout(tick, 180);
  };
  const api2 = {
    say,
    openSession,
    copy,
    jumpToTurn,
    copySessionHandyData(sourceId, childId) {
      if (typeof sourceId !== "string" || sourceId === "" || typeof childId !== "string" || childId === "" || sourceId === childId) {
        return;
      }
      const notebooks = { ...state.notebooks ?? {} };
      const keyInfo = { ...state.keyInfo ?? {} };
      let changed = false;
      if (typeof state.notebooks?.[sourceId] === "string") {
        notebooks[childId] = state.notebooks[sourceId];
        changed = true;
      }
      const sourceKeyInfo = state.keyInfo?.[sourceId];
      if (sourceKeyInfo !== void 0) {
        keyInfo[childId] = {
          ...sourceKeyInfo,
          items: sourceKeyInfo.items.map((item) => ({ ...item })),
          panel: sourceKeyInfo.panel === void 0 ? { right: 16, top: 88 } : { ...sourceKeyInfo.panel }
        };
        changed = true;
      }
      if (changed) commit({ notebooks, keyInfo });
    },
    dismissToast() {
      commit({ toast: null }, { persist: false });
    },
    toggleHighlight(sessionId) {
      if (typeof sessionId !== "string" || sessionId === "") return;
      const highlights = { ...state.highlights };
      const active = highlights[sessionId] !== void 0;
      if (active) delete highlights[sessionId];
      else highlights[sessionId] = { at: Date.now() };
      commit({ highlights });
      say(active ? "toast.highlightOff" : "toast.highlightOn");
    },
    toggleWorkspacePin(workspaceId) {
      if (typeof workspaceId !== "string" || workspaceId === "") return;
      const pinnedWorkspaces = { ...state.pinnedWorkspaces ?? {} };
      const active = pinnedWorkspaces[workspaceId] !== void 0;
      if (active) delete pinnedWorkspaces[workspaceId];
      else pinnedWorkspaces[workspaceId] = { at: Date.now() };
      commit({ pinnedWorkspaces });
      say(active ? "toast.workspaceUnpinned" : "toast.workspacePinned");
    },
    setNotebook(sessionId, text) {
      if (typeof sessionId !== "string" || sessionId === "") return;
      const notebooks = { ...state.notebooks ?? {} };
      const value = typeof text === "string" ? text : "";
      if (value === "") delete notebooks[sessionId];
      else notebooks[sessionId] = value;
      commit({ notebooks });
    },
    clearNotebook(sessionId) {
      api2.setNotebook(sessionId, "");
      say("toast.notebookCleared");
    },
    setKeyInfoCollapsed(sessionId, collapsed) {
      if (typeof sessionId !== "string" || sessionId === "") return;
      const keyInfo = { ...state.keyInfo ?? {} };
      const entry = keyInfo[sessionId] ?? {
        collapsed: true,
        items: [],
        panel: { right: 16, top: 88 }
      };
      keyInfo[sessionId] = { ...entry, collapsed: collapsed === true };
      commit({ keyInfo });
    },
    setKeyInfoPanelPos(sessionId, pos) {
      if (typeof sessionId !== "string" || sessionId === "") return;
      const keyInfo = { ...state.keyInfo ?? {} };
      const entry = keyInfo[sessionId] ?? {
        collapsed: true,
        items: [],
        panel: { right: 16, top: 88 }
      };
      const right = Number.isFinite(pos?.right) ? Math.max(0, pos.right) : entry.panel?.right ?? 16;
      const top = Number.isFinite(pos?.top) ? Math.max(0, pos.top) : entry.panel?.top ?? 88;
      keyInfo[sessionId] = {
        ...entry,
        panel: { right, top }
      };
      commit({ keyInfo });
    },
    addKeyInfoItem(sessionId, seed = {}) {
      if (typeof sessionId !== "string" || sessionId === "") return null;
      const keyInfo = { ...state.keyInfo ?? {} };
      const entry = keyInfo[sessionId] ?? {
        collapsed: true,
        items: [],
        panel: { right: 16, top: 88 }
      };
      const item = {
        id: uid("key"),
        name: typeof seed.name === "string" ? seed.name : "",
        value: typeof seed.value === "string" ? seed.value : "",
        note: typeof seed.note === "string" ? seed.note : "",
        collapsed: false
      };
      keyInfo[sessionId] = {
        ...entry,
        collapsed: false,
        items: [...entry.items, item]
      };
      commit({ keyInfo });
      return item.id;
    },
    setKeyInfoItemCollapsed(sessionId, itemId, collapsed) {
      if (typeof sessionId !== "string" || sessionId === "") return;
      const entry = state.keyInfo?.[sessionId];
      if (entry === void 0) return;
      commit({
        keyInfo: {
          ...state.keyInfo ?? {},
          [sessionId]: {
            ...entry,
            items: entry.items.map(
              (item) => item.id === itemId ? { ...item, collapsed: collapsed === true } : item
            )
          }
        }
      });
    },
    setAllKeyInfoItemsCollapsed(sessionId, collapsed) {
      if (typeof sessionId !== "string" || sessionId === "") return;
      const entry = state.keyInfo?.[sessionId];
      if (entry === void 0) return;
      commit({
        keyInfo: {
          ...state.keyInfo ?? {},
          [sessionId]: {
            ...entry,
            items: entry.items.map((item) => ({
              ...item,
              collapsed: collapsed === true
            }))
          }
        }
      });
    },
    updateKeyInfoItem(sessionId, itemId, patch) {
      if (typeof sessionId !== "string" || sessionId === "") return;
      const entry = state.keyInfo?.[sessionId];
      if (entry === void 0) return;
      const items = entry.items.map((item) => {
        if (item.id !== itemId) return item;
        return {
          ...item,
          name: typeof patch?.name === "string" ? patch.name : item.name,
          value: typeof patch?.value === "string" ? patch.value : item.value,
          note: typeof patch?.note === "string" ? patch.note : item.note
        };
      });
      commit({
        keyInfo: {
          ...state.keyInfo ?? {},
          [sessionId]: { ...entry, items }
        }
      });
    },
    removeKeyInfoItem(sessionId, itemId) {
      if (typeof sessionId !== "string" || sessionId === "") return;
      const entry = state.keyInfo?.[sessionId];
      if (entry === void 0) return;
      commit({
        keyInfo: {
          ...state.keyInfo ?? {},
          [sessionId]: {
            ...entry,
            items: entry.items.filter((item) => item.id !== itemId)
          }
        }
      });
    },
    async sendKeyInfo(sessionId, text) {
      if (typeof sessionId !== "string" || sessionId === "") {
        say("keyInfo.noSession", void 0, "error");
        return false;
      }
      const body = String(text ?? "").trim();
      if (body === "") {
        say("keyInfo.noItems", void 0, "error");
        return false;
      }
      const binding = ctx.get("sessions")?.binding(sessionId);
      const session = binding?.session;
      if (session?.prompt === void 0) {
        say("keyInfo.noSession", void 0, "error");
        return false;
      }
      try {
        const result = await session.prompt(
          [{ type: "text", text: body }],
          "queue"
        );
        if (result?.ok === false) {
          throw new Error(
            `${result.error?.code ?? "prompt"}: ${result.error?.message ?? ""}`
          );
        }
        say("toast.keyInfoInjected");
        return true;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        if (message.includes("writer-held") || message.includes("active write handle")) {
          say("keyInfo.sessionInUse", void 0, "error");
        } else {
          say("toast.keyInfoFailed", { message }, "error");
        }
        return false;
      }
    },
    createGroup(workspaceId, parentId, rawName, sessionId) {
      const name2 = String(rawName ?? "").trim();
      const workspace = workspaceById(workspaceId);
      if (workspace === void 0) {
        say("groups.noWorkspace", void 0, "error");
        return null;
      }
      if (name2 === "") {
        say("groups.emptyName", void 0, "error");
        return null;
      }
      const siblings = state.groups.filter(
        (group2) => group2.workspaceId === workspaceId && group2.parentId === (parentId ?? null)
      );
      if (siblings.some(
        (group2) => group2.name.toLowerCase() === name2.toLowerCase()
      )) {
        say("groups.duplicate", void 0, "error");
        return null;
      }
      if (parentId !== null && parentId !== void 0) {
        const parent = state.groups.find((group2) => group2.id === parentId);
        if (parent === void 0 || parent.workspaceId !== workspaceId || groupDepth(parent.id) >= 3) {
          say("groups.depthLimit", void 0, "error");
          return null;
        }
      }
      const group = {
        id: uid("group"),
        workspaceId,
        parentId: parentId ?? null,
        name: name2,
        sessionIds: [],
        expanded: true,
        createdAt: Date.now()
      };
      commit({ groups: [...state.groups, group] });
      say("toast.groupCreated", { name: name2 });
      if (typeof sessionId === "string" && sessionId !== "")
        assignSession(group.id, sessionId);
      return state.groups.find((candidate) => candidate.id === group.id) ?? group;
    },
    promptCreateGroup(workspaceId, parentId = null, sessionId = null) {
      const parent = parentId === null ? void 0 : state.groups.find((group) => group.id === parentId);
      if (parentId !== null && (parent === void 0 || groupDepth(parentId) >= 3)) {
        say("groups.depthLimit", void 0, "error");
        return;
      }
      showTextDialog({
        title: parent === void 0 ? t("groups.createTitle") : t("groups.createChildTitle"),
        description: parent === void 0 ? t("groups.createDescription") : fmt(t, "groups.createChildDescription", { name: parent.name }),
        placeholder: t("groups.namePlaceholder"),
        confirmLabel: t("groups.create"),
        onConfirm: (name2) => {
          api2.createGroup(workspaceId, parentId, name2, sessionId);
        }
      });
    },
    renameGroup(groupId, rawName) {
      const name2 = String(rawName ?? "").trim();
      if (name2 === "") return;
      const target = state.groups.find((group) => group.id === groupId);
      if (target === void 0) return;
      if (state.groups.some(
        (group) => group.id !== groupId && group.workspaceId === target.workspaceId && group.parentId === target.parentId && group.name.toLowerCase() === name2.toLowerCase()
      )) {
        say("groups.duplicate", void 0, "error");
        return;
      }
      commit({
        groups: state.groups.map(
          (group) => group.id === groupId ? { ...group, name: name2 } : group
        )
      });
    },
    promptRenameGroup(groupId) {
      const group = state.groups.find((candidate) => candidate.id === groupId);
      if (group === void 0) return;
      showTextDialog({
        title: t("groups.renameTitle"),
        initialValue: group.name,
        placeholder: t("groups.namePlaceholder"),
        confirmLabel: t("common.save"),
        onConfirm: (name2) => api2.renameGroup(groupId, name2)
      });
    },
    deleteGroup(groupId) {
      const group = state.groups.find((candidate) => candidate.id === groupId);
      if (group === void 0) return;
      const removeIds = new Set(descendantGroupIds(groupId));
      const movedSessions = state.groups.filter((candidate) => removeIds.has(candidate.id)).flatMap((candidate) => candidate.sessionIds);
      const groups = state.groups.filter((candidate) => !removeIds.has(candidate.id)).map((candidate) => {
        if (candidate.id !== group.parentId) return candidate;
        return {
          ...candidate,
          sessionIds: [
            .../* @__PURE__ */ new Set([...candidate.sessionIds, ...movedSessions])
          ]
        };
      });
      commit({ groups });
      say("toast.groupDeleted");
    },
    promptDeleteGroup(groupId) {
      const group = state.groups.find((candidate) => candidate.id === groupId);
      if (group === void 0) return;
      const children = descendantGroupIds(groupId).length - 1;
      showConfirmDialog({
        title: t("groups.deleteTitle"),
        description: children > 0 ? fmt(t, "groups.deleteNestedDescription", {
          name: group.name,
          n: children
        }) : fmt(t, "groups.deleteDescription", { name: group.name }),
        confirmLabel: t("common.delete"),
        danger: true,
        onConfirm: () => api2.deleteGroup(groupId)
      });
    },
    toggleGroup(groupId) {
      commit({
        groups: state.groups.map(
          (group) => group.id === groupId ? { ...group, expanded: !group.expanded } : group
        )
      });
    },
    addSessionToGroup(groupId, sessionId) {
      if (typeof sessionId !== "string" || sessionId === "") return;
      const target = assignSession(groupId, sessionId);
      if (target !== null) say("toast.groupAdded", { name: target.name });
    },
    removeSessionFromGroup(groupId, sessionId) {
      commit({
        groups: state.groups.map(
          (group) => group.id === groupId ? {
            ...group,
            sessionIds: group.sessionIds.filter((id) => id !== sessionId)
          } : group
        )
      });
      say("toast.groupRemoved");
    },
    pickGroupForSession(sessionId) {
      const workspace = workspaceOfSession(sessionId);
      if (workspace === void 0) {
        say("groups.noWorkspace", void 0, "error");
        return;
      }
      const groups = groupsInWorkspace(workspace.workspaceId);
      if (groups.length === 0) {
        api2.promptCreateGroup(workspace.workspaceId, null, sessionId);
        return;
      }
      const options = groups.slice().sort((left, right) => left.createdAt - right.createdAt).map((group) => ({
        value: group.id,
        label: `${"\u2014 ".repeat(Math.max(0, groupDepth(group.id) - 1))}${group.name}`
      }));
      showChoiceDialog({
        title: t("groups.pickGroup"),
        description: t("groups.pickGroupDescription"),
        options,
        extra: {
          label: t("groups.createAndAdd"),
          value: "__new__"
        },
        onSelect: (value) => {
          if (value === "__new__") {
            api2.promptCreateGroup(workspace.workspaceId, null, sessionId);
            return;
          }
          api2.addSessionToGroup(value, sessionId);
        }
      });
    },
    pickSessionForGroup(groupId) {
      const group = state.groups.find((candidate) => candidate.id === groupId);
      if (group === void 0) return;
      const workspace = workspaceById(group.workspaceId);
      if (workspace === void 0) return;
      const sessions = ctx.get("sessions")?.list?.getSnapshot?.()?.byId ?? {};
      const options = workspace.sessionIds.filter((id) => !group.sessionIds.includes(id)).map((id) => sessions[id]).filter((session) => session !== void 0).map((session) => ({
        value: session.id,
        label: sessionTitle(session, t),
        detail: formatTime(session.updatedAt, locale)
      }));
      if (options.length === 0) {
        say("groups.noUngroupedSessions", void 0, "error");
        return;
      }
      showChoiceDialog({
        title: t("groups.addSessionTitle"),
        description: fmt(t, "groups.addSessionDescription", {
          name: group.name
        }),
        options,
        onSelect: (sessionId) => api2.addSessionToGroup(groupId, sessionId)
      });
    },
    createSessionInGroup(groupId) {
      const group = state.groups.find((candidate) => candidate.id === groupId);
      if (group === void 0) return;
      const workspace = workspaceById(group.workspaceId);
      if (workspace === void 0) return;
      try {
        ctx.get("uiWorkspace")?.startSession(group.workspaceId, { clearPreviousDraft: false });
      } catch (error) {
        say(
          "groups.createSessionFailed",
          { message: error instanceof Error ? error.message : String(error) },
          "error"
        );
        return;
      }
      let attempts = 0;
      const tick = () => {
        const list = ctx.get("sessions")?.list?.getSnapshot?.();
        const current = currentSessionId(list);
        if (typeof current === "string" && workspaceOfSession(current)?.workspaceId === group.workspaceId) {
          const target = assignSession(groupId, current);
          if (target !== null) say("toast.groupAdded", { name: target.name });
          return;
        }
        attempts += 1;
        if (attempts < 30) globalThis.setTimeout(tick, 150);
      };
      globalThis.setTimeout(tick, 180);
    },
    showGroupMenu(anchor, groupId) {
      const group = state.groups.find((candidate) => candidate.id === groupId);
      if (group === void 0) return;
      const items = [
        {
          label: t("groups.addSession"),
          onSelect: () => api2.pickSessionForGroup(groupId)
        },
        {
          label: t("groups.newSession"),
          onSelect: () => api2.createSessionInGroup(groupId)
        }
      ];
      if (groupDepth(groupId) < 3) {
        items.push({
          label: t("groups.newChild"),
          onSelect: () => api2.promptCreateGroup(group.workspaceId, groupId)
        });
      }
      items.push(
        {
          label: t("common.rename"),
          onSelect: () => api2.promptRenameGroup(groupId)
        },
        {
          label: t("groups.deleteGroup"),
          danger: true,
          onSelect: () => api2.promptDeleteGroup(groupId)
        }
      );
      showMenu(anchor, items);
    },
    showSessionMenu(anchor, sessionId, groupId) {
      showMenu(anchor, [
        { label: t("common.open"), onSelect: () => api2.openSession(sessionId) },
        {
          label: t("groups.moveSession"),
          onSelect: () => api2.pickGroupForSession(sessionId)
        },
        {
          label: t("groups.removeSession"),
          onSelect: () => api2.removeSessionFromGroup(groupId, sessionId)
        },
        {
          label: state.highlights[sessionId] === void 0 ? t("menu.highlight") : t("menu.unhighlight"),
          onSelect: () => api2.toggleHighlight(sessionId)
        }
      ]);
    },
    recordFork(childId, parentId, atSeq, turn) {
      if (typeof childId !== "string" || typeof parentId !== "string") return;
      commit({
        forks: {
          ...state.forks,
          [childId]: {
            parentId,
            atSeq: Number.isSafeInteger(atSeq) ? atSeq : null,
            turn: Number.isSafeInteger(turn) ? turn : null,
            createdAt: Date.now()
          }
        }
      });
    },
    savePromptTemplate(input) {
      const title = typeof input?.title === "string" ? input.title.trim() : "";
      const content = typeof input?.content === "string" ? input.content : "";
      if (title === "") {
        say("templates.titleRequired", void 0, "error");
        return null;
      }
      if (content.trim() === "") {
        say("templates.contentRequired", void 0, "error");
        return null;
      }
      const existingId = typeof input?.id === "string" ? input.id : "";
      const existing = state.promptTemplates.find(
        (item) => item.id === existingId
      );
      const now = Date.now();
      let saved;
      let promptTemplates;
      if (existing !== void 0) {
        saved = { ...existing, title, content, updatedAt: now };
        promptTemplates = state.promptTemplates.map(
          (item) => item === existing ? saved : item
        );
      } else {
        saved = { id: uid("tpl"), title, content, createdAt: now, updatedAt: now };
        promptTemplates = [...state.promptTemplates, saved];
      }
      commit({ promptTemplates });
      return saved;
    },
    deletePromptTemplate(templateId) {
      if (typeof templateId !== "string" || templateId === "") return false;
      const remaining = state.promptTemplates.filter(
        (item) => item.id !== templateId
      );
      if (remaining.length === state.promptTemplates.length) return false;
      commit({ promptTemplates: remaining });
      return true;
    },
    insertPromptTemplate(sessionId, content) {
      if (typeof sessionId !== "string" || sessionId === "") {
        say("templates.noSession", void 0, "error");
        return false;
      }
      const text = String(content ?? "");
      if (text.trim() === "") {
        say("templates.contentRequired", void 0, "error");
        return false;
      }
      try {
        const conversation = ctx.get("conversation");
        const input = conversation?.input?.shell?.(sessionId);
        if (typeof input?.actions?.setDraft !== "function") {
          say("templates.noComposer", void 0, "error");
          return false;
        }
        const snapshot = input.snapshot ?? input.getSnapshot?.() ?? {};
        const current = typeof snapshot.draft === "string" ? snapshot.draft : "";
        const next = current.trim() === "" ? text : `${current.replace(/\s+$/u, "")}
${text}`;
        input.actions.setDraft(next);
        globalThis.setTimeout?.(() => {
          try {
            document.querySelector("[data-composer-input]")?.focus?.();
          } catch {
          }
        }, 40);
        return true;
      } catch (error) {
        say(
          "templates.insertFailed",
          { message: error instanceof Error ? error.message : String(error) },
          "error"
        );
        return false;
      }
    },
    async sendPromptTemplate(sessionId, content) {
      if (typeof sessionId !== "string" || sessionId === "") {
        say("templates.noSession", void 0, "error");
        return false;
      }
      const body = String(content ?? "").trim();
      if (body === "") {
        say("templates.contentRequired", void 0, "error");
        return false;
      }
      const binding = ctx.get("sessions")?.binding?.(sessionId);
      const session = binding?.session;
      if (session?.prompt === void 0) {
        say("templates.noSession", void 0, "error");
        return false;
      }
      try {
        const result = await session.prompt(
          [{ type: "text", text: body }],
          "queue"
        );
        if (result?.ok === false) {
          throw new Error(
            `${result.error?.code ?? "prompt"}: ${result.error?.message ?? ""}`
          );
        }
        say("toast.templateSent");
        return true;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        if (message.includes("writer-held") || message.includes("active write handle")) {
          say("keyInfo.sessionInUse", void 0, "error");
        } else {
          say("toast.templateFailed", { message }, "error");
        }
        return false;
      }
    }
  };
  return api2;
}

// src/styles.js
var CSS = `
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
    `style[data-plugin-css=${JSON.stringify(key)}]`
  );
  if (existing !== null) {
    if (existing.textContent !== CSS) existing.textContent = CSS;
    return;
  }
  const tag = document.createElement("style");
  tag.dataset.plugin = "dsh-handy";
  tag.dataset.pluginCss = key;
  tag.textContent = CSS;
  (document.head ?? document.documentElement).appendChild(tag);
}

// src/shared-ui.js
function useSessionsSnapshot(ctx) {
  const sessions = ctx.get("sessions");
  const subscribe = useCallback(
    (listener) => sessions.list.subscribe(listener),
    [sessions]
  );
  const getSnapshot = useCallback(
    () => sessions.list.getSnapshot(),
    [sessions]
  );
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
function useWorkspacesSnapshot(ctx) {
  const workspaces = ctx.get("workspaces");
  const subscribe = useCallback(
    (listener) => workspaces.list.subscribe(listener),
    [workspaces]
  );
  const getSnapshot = useCallback(
    () => workspaces.list.getSnapshot(),
    [workspaces]
  );
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
function useMenuItemClose(useMenuOpenState) {
  const [, setOpen] = useMenuOpenState();
  return useCallback(() => setOpen(false), [setOpen]);
}
function MenuRow({ onSelect, disabled, separatorBefore, children }) {
  const Component = primitives.MenuItemButton;
  if (typeof Component === "function") {
    return h(
      Component,
      {
        onSelect,
        disabled: disabled === true,
        separatorBefore: separatorBefore === true
      },
      children
    );
  }
  return h(
    "button",
    {
      type: "button",
      role: "menuitem",
      className: "hy-tab-menu-item",
      disabled: disabled === true,
      onClick: onSelect,
      "data-separator-before": separatorBefore === true ? "" : void 0
    },
    children
  );
}

// src/highlight.js
function StarButton({ sessionId, store: store2, actions, t }) {
  const state2 = useHandy();
  const active = state2.highlights[sessionId] !== void 0;
  return h(
    "button",
    {
      type: "button",
      className: "hy-row-action",
      "data-on": active ? "true" : "false",
      "aria-label": t(active ? "row.unhighlight" : "row.highlight"),
      title: t(active ? "row.unhighlight" : "row.highlight"),
      "aria-pressed": active,
      onClick: (event) => {
        event.preventDefault();
        event.stopPropagation();
        actions.toggleHighlight(sessionId);
      }
    },
    active ? "\u2605" : "\u2606"
  );
}
function HighlightMenuItem({ sessionId, useMenuOpenState, store: store2, actions, t }) {
  const state2 = useHandy();
  const active = state2.highlights[sessionId] !== void 0;
  const close = useMenuItemClose(useMenuOpenState);
  return h(
    MenuRow,
    {
      separatorBefore: true,
      onSelect: () => {
        close();
        actions.toggleHighlight(sessionId);
      }
    },
    active ? t("menu.unhighlight") : t("menu.highlight")
  );
}
function syncHighlightRows() {
  if (typeof document === "undefined") return;
  const highlighted = state.highlights;
  for (const row of document.querySelectorAll('[data-row-key^="session:"]')) {
    const key = row.getAttribute("data-row-key");
    const sessionId = key === null ? "" : key.slice("session:".length);
    if (highlighted[sessionId] !== void 0)
      row.setAttribute("data-handy-highlight", "true");
    else row.removeAttribute("data-handy-highlight");
  }
}
function installHighlightObserver(ctx) {
  return ctx.effect(() => {
    if (typeof document === "undefined") return () => {
    };
    let scheduled = false;
    const schedule = () => {
      if (scheduled) return;
      scheduled = true;
      const run = () => {
        scheduled = false;
        syncHighlightRows();
      };
      if (typeof requestAnimationFrame === "function")
        requestAnimationFrame(run);
      else globalThis.setTimeout(run, 16);
    };
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { childList: true, subtree: true });
    const unsubscribe = store.subscribe(schedule);
    schedule();
    return () => {
      observer.disconnect();
      unsubscribe();
    };
  }, "dsh-handy: row highlight observer");
}
function installStorageSync(ctx) {
  return ctx.effect(() => {
    if (typeof window === "undefined") return () => {
    };
    const onStorage = (event) => {
      if (event.key !== STORAGE_KEY) return;
      const next = loadState();
      commit(
        {
          highlights: next.highlights,
          groups: next.groups,
          forks: next.forks,
          pinnedWorkspaces: next.pinnedWorkspaces,
          notebooks: next.notebooks,
          keyInfo: next.keyInfo,
          promptTemplates: next.promptTemplates
        },
        { persist: false }
      );
      syncHighlightRows();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, "dsh-handy: cross-window storage sync");
}

// src/menu-items.js
function GroupMenuItem({ sessionId, useMenuOpenState, store: store2, actions, t }) {
  const close = useMenuItemClose(useMenuOpenState);
  return h(
    MenuRow,
    {
      onSelect: () => {
        close();
        actions.pickGroupForSession(sessionId);
      }
    },
    t("menu.addGroup")
  );
}

// src/file-tabs.js
function closeTabIds(sidebar, ids) {
  if (sidebar === null || sidebar === void 0) return;
  for (const id of [...ids].reverse()) {
    try {
      sidebar.close(id);
    } catch (error) {
      console.warn("dsh-handy: close tab failed", id, error);
    }
  }
}
function TabMenuAction({ tab, dismiss, mode, sessionId, t }) {
  const controller = globalThis.__dshHandySidebarRight;
  if (tab === null || typeof tab !== "object") return null;
  const tabId = tab.id;
  if (typeof tabId !== "string" || tabId === "") return null;
  const safeTabId = String(tabId).replaceAll('"', '\\"');
  const tabElement = typeof document !== "undefined" ? document.querySelector(`[data-dockkit-tab="${safeTabId}"]`) : null;
  if (tabElement === null) return null;
  const pane = tabElement.closest("[data-dockkit-pane], [data-dockkit-float]");
  const paneTabs = pane === null ? [] : [...pane.querySelectorAll("[data-dockkit-tab]")].map((element) => element.dataset.dockkitTab).filter(Boolean);
  const safeSessionId = String(sessionId).replaceAll('"', '\\"');
  const allTabs = typeof document === "undefined" ? [] : [
    ...document.querySelectorAll(
      `[data-sidebar-right-session="${safeSessionId}"] [data-dockkit-tab]`
    )
  ].map((element) => element.dataset.dockkitTab).filter(Boolean);
  const index = paneTabs.indexOf(tabId);
  let disabled = false;
  let ids = [];
  let label = "";
  if (mode === "current") {
    label = t("file.closeCurrent");
    ids = [tabId];
  } else if (mode === "left") {
    label = t("file.closeLeft");
    ids = index > 0 ? paneTabs.slice(0, index) : [];
    disabled = ids.length === 0;
  } else if (mode === "right") {
    label = t("file.closeRight");
    ids = index >= 0 ? paneTabs.slice(index + 1) : [];
    disabled = ids.length === 0;
  } else {
    label = t("file.closeAll");
    ids = allTabs;
    disabled = ids.length === 0;
  }
  return h(
    MenuRow,
    {
      separatorBefore: mode === "current",
      disabled,
      onSelect: () => {
        dismiss?.();
        closeTabIds(controller ?? globalThis.__dshHandySidebarRight, ids);
      }
    },
    label
  );
}

// src/toast.js
function HandyToast({ store: store2, actions, t }) {
  const state2 = useHandy();
  const toast = state2.toast;
  useEffect(() => {
    if (toast === null) return void 0;
    const timer = globalThis.setTimeout(() => actions.dismissToast(), 2800);
    return () => globalThis.clearTimeout(timer);
  }, [toast?.id, actions]);
  if (toast === null) return null;
  return h(
    "div",
    {
      className: "hy-toast",
      "data-kind": toast.kind === "error" ? "error" : "info",
      role: "status"
    },
    h("span", { "aria-hidden": "true" }, toast.kind === "error" ? "!" : "\u2713"),
    h("span", null, toast.message)
  );
}

// src/notebook.js
function NotebookView({
  sessionId: viewSessionId,
  handySessionId,
  handyActions,
  t: viewT
}) {
  const state2 = useHandy();
  const sid = viewSessionId ?? handySessionId;
  const stored = sid === void 0 ? "" : state2.notebooks?.[sid] ?? "";
  const [draft, setDraft] = useState(stored);
  const timer = useRef(null);
  const latest = useRef(stored);
  useEffect(() => {
    latest.current = stored;
    setDraft(stored);
  }, [sid, stored]);
  useEffect(
    () => () => {
      if (timer.current !== null) {
        globalThis.clearTimeout(timer.current);
        timer.current = null;
        if (sid !== void 0) handyActions?.setNotebook(sid, latest.current);
      }
    },
    [sid, handyActions]
  );
  const flush = (value) => {
    if (timer.current !== null) {
      globalThis.clearTimeout(timer.current);
      timer.current = null;
    }
    if (sid !== void 0) handyActions?.setNotebook(sid, value);
  };
  const onChange = (value) => {
    latest.current = value;
    setDraft(value);
    if (timer.current !== null) globalThis.clearTimeout(timer.current);
    timer.current = globalThis.setTimeout(() => {
      timer.current = null;
      if (sid !== void 0) handyActions?.setNotebook(sid, value);
    }, 250);
  };
  const count = [...draft].length;
  const t = typeof viewT === "function" ? viewT : (key) => key;
  if (sid === void 0) {
    return h(
      "div",
      { className: "hy-notebook" },
      h("div", { className: "hy-empty" }, t("common.noSession"))
    );
  }
  return h(
    "div",
    { className: "hy-notebook" },
    h(
      "div",
      { className: "hy-notebook-head" },
      h(
        "div",
        { className: "hy-notebook-head-copy" },
        h("h2", { className: "hy-notebook-title" }, t("notebook.title")),
        h("div", { className: "hy-notebook-hint" }, t("notebook.hint"))
      ),
      h(
        "span",
        { className: "hy-notebook-count" },
        t("notebook.chars", { n: count })
      )
    ),
    h("textarea", {
      className: "hy-notebook-editor",
      value: draft,
      placeholder: t("notebook.placeholder"),
      "aria-label": t("notebook.title"),
      onChange: (event) => onChange(event.target.value),
      onBlur: () => flush(draft)
    }),
    h(
      "div",
      { className: "hy-notebook-foot" },
      h(
        "button",
        {
          type: "button",
          className: "hy-btn hy-btn-sm",
          onClick: () => {
            if (timer.current !== null) {
              globalThis.clearTimeout(timer.current);
              timer.current = null;
            }
            latest.current = "";
            setDraft("");
            handyActions?.clearNotebook(sid);
          }
        },
        t("notebook.clear")
      ),
      h(
        "button",
        {
          type: "button",
          className: "hy-btn hy-btn-sm",
          onClick: () => handyActions?.copy(draft)
        },
        t("notebook.copy")
      ),
      h("span", { className: "hy-notebook-saved" }, t("notebook.saved"))
    )
  );
}

// src/groups.js
function FolderGlyph({ open }) {
  return h(
    "svg",
    {
      width: 16,
      height: 16,
      viewBox: "0 0 16 16",
      fill: "none",
      "aria-hidden": "true",
      strokeWidth: 1
    },
    h("path", {
      d: open ? "M1.5 3.1c0-.55.45-1 1-1h2.93c.24 0 .48.09.66.25l1.62 1.43c.18.16.41.25.66.25h4.12c.55 0 1 .44 1 1v1.1H1.5V3.1Z" : "M1.5 3.1c0-.55.45-1 1-1h2.93c.24 0 .48.09.66.25l1.62 1.43c.18.16.41.25.66.25h4.12c.55 0 1 .44 1 1v7.85c0 .55-.45 1-1 1h-11c-.55 0-1-.45-1-1V3.1Z",
      stroke: "currentColor"
    }),
    h("path", {
      d: open ? "M1.85 6.4h12.3l-1.2 5.4c-.1.45-.5.77-.96.77H2.4c-.6 0-1.04-.55-.9-1.13L2.7 6.4h-.85Z" : "M3.6 7.7h8.8",
      stroke: "currentColor"
    })
  );
}
function GroupSessionLine({
  session,
  group,
  depth,
  state: state2,
  actions,
  t,
  locale,
  currentId
}) {
  const highlighted = state2.highlights[session.id] !== void 0;
  return h(
    "div",
    {
      className: "hy-gsession",
      role: "treeitem",
      "data-current": session.id === currentId ? "true" : "false",
      "data-highlight": highlighted ? "true" : "false",
      style: { paddingLeft: `${34 + (depth - 1) * 14}px` },
      title: sessionTitle(session, t),
      draggable: true,
      onDragStart: (event) => {
        if (event.target instanceof Element && event.target.closest("button, a, input, textarea")) {
          event.preventDefault();
          return;
        }
        startSessionDrag(event, session.id, group.workspaceId);
      },
      onDragEnd: endSessionDrag,
      onClick: () => actions.openSession(session.id),
      onKeyDown: (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          actions.openSession(session.id);
        }
      },
      tabIndex: 0
    },
    h("span", { className: "hy-gsession-dot", "aria-hidden": "true" }),
    h("span", { className: "hy-gsession-title" }, sessionTitle(session, t)),
    h(
      "span",
      { className: "hy-gsession-time" },
      formatTime(session.updatedAt, locale)
    ),
    h(
      "button",
      {
        type: "button",
        className: "hy-gsession-star",
        "data-on": highlighted ? "true" : "false",
        title: t(highlighted ? "row.unhighlight" : "row.highlight"),
        "aria-label": t(highlighted ? "row.unhighlight" : "row.highlight"),
        onClick: (event) => {
          event.stopPropagation();
          actions.toggleHighlight(session.id);
        }
      },
      highlighted ? "\u2605" : "\u2606"
    ),
    h(
      "button",
      {
        type: "button",
        className: "hy-gsession-menu",
        title: t("groups.sessionMenu"),
        "aria-label": t("groups.sessionMenu"),
        onClick: (event) => {
          event.stopPropagation();
          actions.showSessionMenu(event.currentTarget, session.id, group.id);
        }
      },
      "\u22EF"
    )
  );
}
function GroupBranch({
  groupId,
  depth,
  groups,
  workspace,
  sessions,
  state: state2,
  actions,
  t,
  locale,
  currentId
}) {
  const group = groups.find((candidate) => candidate.id === groupId);
  if (group === void 0 || group.workspaceId !== workspace.workspaceId)
    return null;
  const children = groups.filter((candidate) => candidate.parentId === groupId).sort((left, right) => left.createdAt - right.createdAt);
  const rows = group.sessionIds.filter((id) => workspace.sessionIds.includes(id)).map((id) => sessions[id]).filter((session) => session !== void 0);
  const branchContainsCurrent = (id) => {
    const candidate = groups.find((group2) => group2.id === id);
    if (candidate === void 0) return false;
    if (candidate.sessionIds.includes(currentId)) return true;
    return groups.some(
      (child) => child.parentId === id && branchContainsCurrent(child.id)
    );
  };
  const containsCurrent = branchContainsCurrent(groupId);
  return h(
    "div",
    { className: "hy-groups", role: "group" },
    h(
      "div",
      {
        className: "hy-group-row",
        role: "treeitem",
        "aria-expanded": group.expanded,
        "data-current": containsCurrent ? "true" : "false",
        style: { paddingLeft: `${18 + (depth - 1) * 14}px` },
        onDragOver: (event) => {
          if (draggedSession === null) return;
          event.preventDefault();
          if (event.dataTransfer !== null)
            event.dataTransfer.dropEffect = "move";
          event.currentTarget.setAttribute(
            "data-handy-drop",
            draggedSession.workspaceId === group.workspaceId ? "true" : "invalid"
          );
        },
        onDragLeave: (event) => {
          if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget))
            return;
          event.currentTarget.removeAttribute("data-handy-drop");
        },
        onDrop: (event) => {
          event.preventDefault();
          const dragged = draggedSession;
          endSessionDrag();
          if (dragged === null) return;
          if (dragged.workspaceId !== group.workspaceId) {
            actions.say("groups.crossWorkspace", void 0, "error");
            return;
          }
          actions.addSessionToGroup(groupId, dragged.sessionId);
        },
        onClick: () => actions.toggleGroup(groupId),
        onKeyDown: (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            actions.toggleGroup(groupId);
          }
        },
        tabIndex: 0
      },
      h(
        "span",
        { className: "hy-group-chevron", "aria-hidden": "true" },
        group.expanded ? "\u25BE" : "\u25B8"
      ),
      h(
        "span",
        { className: "hy-group-folder" },
        h(FolderGlyph, { open: group.expanded })
      ),
      h("span", { className: "hy-group-name", title: group.name }, group.name),
      h("span", { className: "hy-group-count" }, String(rows.length)),
      h(
        "button",
        {
          type: "button",
          className: "hy-group-menu",
          title: t("groups.groupMenu"),
          "aria-label": t("groups.groupMenu"),
          onClick: (event) => {
            event.stopPropagation();
            actions.showGroupMenu(event.currentTarget, groupId);
          }
        },
        "\u22EF"
      )
    ),
    group.expanded ? h(
      "div",
      { role: "group" },
      children.map(
        (child) => h(GroupBranch, {
          key: child.id,
          groupId: child.id,
          depth: depth + 1,
          groups,
          workspace,
          sessions,
          state: state2,
          actions,
          t,
          locale,
          currentId
        })
      ),
      rows.map(
        (session) => h(GroupSessionLine, {
          key: session.id,
          session,
          group,
          depth,
          state: state2,
          actions,
          t,
          locale,
          currentId
        })
      )
    ) : null
  );
}
function WorkspaceGroupLayer({ workspaceId, ctx, store: store2, actions, t, locale }) {
  const state2 = useHandy();
  const sessions = useSessionsSnapshot(ctx).byId ?? {};
  const workspaces = useWorkspacesSnapshot(ctx);
  const workspace = workspaces.items?.find(
    (item) => item.workspaceId === workspaceId
  );
  if (workspace === void 0) return null;
  const groups = state2.groups.filter(
    (group) => group.workspaceId === workspaceId
  );
  if (groups.length === 0) return null;
  const roots = groups.filter((group) => group.parentId === null).sort((left, right) => left.createdAt - right.createdAt);
  const currentId = currentSessionId({ byId: sessions });
  return h(
    "div",
    { className: "hy-groups-layer", "data-workspace-id": workspaceId },
    roots.map(
      (group) => h(GroupBranch, {
        key: group.id,
        groupId: group.id,
        depth: 1,
        groups,
        workspace,
        sessions,
        state: state2,
        actions,
        t,
        locale,
        currentId
      })
    )
  );
}
function mountReactRoot(container) {
  if (ReactDOMClient?.createRoot !== void 0)
    return ReactDOMClient.createRoot(container);
  if (ReactDOM?.createRoot !== void 0) return ReactDOM.createRoot(container);
  if (ReactDOM?.render !== void 0) {
    return {
      render(element) {
        ReactDOM.render(element, container);
      },
      unmount() {
        ReactDOM.unmountComponentAtNode(container);
      }
    };
  }
  return null;
}
function installGroupSidebar(ctx, actions, t, locale) {
  return ctx.effect(() => {
    if (typeof document === "undefined") return () => {
    };
    const layers = /* @__PURE__ */ new Map();
    let scheduled = false;
    let sessionWorkspace = /* @__PURE__ */ new Map();
    const sync = () => {
      const rows = [
        ...document.querySelectorAll('[data-row-key^="workspace:"]')
      ];
      const workspaceIds = new Set(
        rows.map(
          (row) => row.getAttribute("data-row-key")?.slice("workspace:".length)
        ).filter(Boolean)
      );
      const activeGroups = state.groups.filter(
        (group) => workspaceIds.has(group.workspaceId)
      );
      const seen = /* @__PURE__ */ new Set();
      for (const row of rows) {
        const workspaceId = row.getAttribute("data-row-key")?.slice("workspace:".length);
        if (!workspaceId) continue;
        const groups = activeGroups.filter(
          (group) => group.workspaceId === workspaceId
        );
        const section = row.parentElement?.parentElement ?? row.parentElement;
        if (section === null || section === void 0) continue;
        const placeLayer = (container) => {
          const overflow = [...section.children].find(
            (child) => child.getAttribute?.("data-row-key")?.startsWith("overflow:")
          );
          if (container.parentElement !== section || container.nextElementSibling !== (overflow ?? null)) {
            section.insertBefore(container, overflow ?? null);
          }
        };
        if (groups.length === 0) {
          const existing = layers.get(workspaceId);
          if (existing !== void 0) {
            existing.root.unmount();
            existing.container.remove();
            layers.delete(workspaceId);
          }
          continue;
        }
        let layer = layers.get(workspaceId);
        const created = layer === void 0 || !layer.container.isConnected;
        if (created) {
          if (layer !== void 0) {
            try {
              layer.root.unmount();
            } catch {
            }
          }
          const container = document.createElement("div");
          container.setAttribute("data-handy-group-layer", workspaceId);
          placeLayer(container);
          const root = mountReactRoot(container);
          if (root === null) {
            container.remove();
            continue;
          }
          layer = { container, root };
          layers.set(workspaceId, layer);
        } else placeLayer(layer.container);
        const visible = row.getAttribute("aria-expanded") === "true";
        if (layer.container.style.display !== (visible ? "" : "none")) {
          layer.container.style.display = visible ? "" : "none";
        }
        if (created) {
          layer.root.render(
            h(WorkspaceGroupLayer, {
              workspaceId,
              ctx,
              store,
              actions,
              t,
              locale
            })
          );
        }
        seen.add(workspaceId);
      }
      for (const [workspaceId, layer] of [...layers]) {
        if (seen.has(workspaceId)) continue;
        try {
          layer.root.unmount();
        } catch {
        }
        layer.container.remove();
        layers.delete(workspaceId);
      }
      const workspaceSnapshot = ctx.get("workspaces")?.list?.getSnapshot?.();
      const workspaceSessionSets = new Map(
        (workspaceSnapshot?.items ?? []).map((item) => [
          item.workspaceId,
          new Set(item.sessionIds)
        ])
      );
      sessionWorkspace = /* @__PURE__ */ new Map();
      for (const item of workspaceSnapshot?.items ?? []) {
        for (const sessionId of item.sessionIds)
          sessionWorkspace.set(sessionId, item.workspaceId);
      }
      const grouped = /* @__PURE__ */ new Set();
      for (const group of activeGroups) {
        if (!seen.has(group.workspaceId)) continue;
        const members = workspaceSessionSets.get(group.workspaceId);
        if (members === void 0) continue;
        for (const sessionId of group.sessionIds) {
          if (members.has(sessionId)) grouped.add(sessionId);
        }
      }
      for (const row of document.querySelectorAll(
        '[data-row-key^="session:"]'
      )) {
        const sessionId = row.getAttribute("data-row-key")?.slice("session:".length);
        const host = row.parentElement ?? row;
        if (!row.hasAttribute("data-handy-draggable") && typeof sessionId === "string") {
          row.setAttribute("data-handy-draggable", "true");
          row.draggable = true;
          row.addEventListener("dragstart", (event) => {
            const target = event.target;
            if (target instanceof Element && target.closest("button, a, input, textarea")) {
              event.preventDefault();
              return;
            }
            const id = row.getAttribute("data-row-key")?.slice("session:".length);
            startSessionDrag(event, id, sessionWorkspace.get(id));
          });
          row.addEventListener("dragend", endSessionDrag);
        }
        if (row.draggable !== true) row.draggable = true;
        const desired = grouped.has(sessionId) ? "none" : "";
        if (host.style.display !== desired) host.style.display = desired;
      }
    };
    const schedule = () => {
      if (scheduled) return;
      scheduled = true;
      const run = () => {
        scheduled = false;
        sync();
      };
      if (typeof requestAnimationFrame === "function")
        requestAnimationFrame(run);
      else globalThis.setTimeout(run, 16);
    };
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-expanded"]
    });
    const disposeStore = store.subscribe(schedule);
    const sessions = ctx.get("sessions");
    const disposeSessions = sessions?.list?.subscribe?.(schedule);
    const workspaces = ctx.get("workspaces");
    const disposeWorkspaces = workspaces?.list?.subscribe?.(schedule);
    schedule();
    return () => {
      observer.disconnect();
      disposeStore();
      disposeSessions?.();
      disposeWorkspaces?.();
      for (const layer of layers.values()) {
        try {
          layer.root.unmount();
        } catch {
        }
        layer.container.remove();
      }
      layers.clear();
    };
  }, "dsh-handy: sidebar session groups");
}
function installWorkspaceMenu(ctx, actions, t) {
  return ctx.effect(() => {
    if (typeof document === "undefined") return () => {
    };
    let scheduled = false;
    const sync = () => {
      const row = [
        ...document.querySelectorAll('[data-row-key^="workspace:"]')
      ].find((candidate) => String(candidate.className).includes("menuOpen"));
      if (row === void 0) return;
      const workspaceId = row.getAttribute("data-row-key")?.slice("workspace:".length);
      if (!workspaceId) return;
      const menus = [...document.querySelectorAll('[role="menu"]')].filter(
        (menu2) => !menu2.hasAttribute("data-handy-menu")
      );
      const menu = menus.at(-1);
      if (menu === void 0 || menu.querySelector("[data-handy-ws-menu]") !== null)
        return;
      const items = [...menu.querySelectorAll('[role="menuitem"]')];
      if (items.length === 0) return;
      const danger = items.some(
        (item) => String(item.className).includes("danger")
      );
      if (!danger) return;
      const firstWrap = items[0].parentElement;
      if (firstWrap === null) return;
      const clone = firstWrap.cloneNode(true);
      clone.setAttribute("data-handy-ws-menu", "true");
      const button = clone.querySelector('[role="menuitem"]');
      if (button === null) return;
      const spans = button.querySelectorAll("span");
      if (spans[0] !== void 0) {
        spans[0].innerHTML = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" stroke-width="1"><path d="M8 3v10M3 8h10" stroke="currentColor"/></svg>';
      }
      if (spans[spans.length - 1] !== void 0) {
        spans[spans.length - 1].textContent = t("groups.action");
      } else {
        button.textContent = t("groups.action");
      }
      button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        const outsidePointer = typeof PointerEvent === "function" ? new PointerEvent("pointerdown", {
          bubbles: true,
          cancelable: true
        }) : new MouseEvent("pointerdown", {
          bubbles: true,
          cancelable: true
        });
        document.body.dispatchEvent(outsidePointer);
        document.dispatchEvent(
          new KeyboardEvent("keydown", {
            key: "Escape",
            bubbles: true,
            cancelable: true
          })
        );
        globalThis.setTimeout(
          () => actions.promptCreateGroup(workspaceId, null),
          0
        );
      });
      const lastWrap = items[items.length - 1].parentElement;
      if (lastWrap?.parentElement)
        lastWrap.parentElement.insertBefore(clone, lastWrap);
    };
    const schedule = () => {
      if (scheduled) return;
      scheduled = true;
      const run = () => {
        scheduled = false;
        sync();
      };
      if (typeof requestAnimationFrame === "function")
        requestAnimationFrame(run);
      else globalThis.setTimeout(run, 16);
    };
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "aria-expanded"]
    });
    schedule();
    return () => observer.disconnect();
  }, "dsh-handy: workspace menu entry");
}

// src/attention-order.js
function runningSubagentCount(sessionId, list, statuses) {
  const children = list?.projectionsBySession?.[sessionId]?.values?.subagentCatalog;
  if (!Array.isArray(children)) return 0;
  return children.reduce(
    (count, child) => count + (statuses?.get?.(child.id)?.running === true || list?.byId?.[child.id]?.running === true ? 1 : 0),
    0
  );
}
function isSessionRunning(sessionId, list, statuses) {
  return statuses?.get?.(sessionId)?.running === true || list?.byId?.[sessionId]?.running === true || runningSubagentCount(sessionId, list, statuses) > 0;
}
function createSessionAttention() {
  const held = /* @__PURE__ */ new Map();
  return {
    /**
     * Fold the latest snapshots into the held set.
     * @param list - Session list snapshot.
     * @param statuses - `uiSession.sessionStatus` snapshot.
     */
    update(list, statuses) {
      const current = currentSessionId(list);
      const ids = /* @__PURE__ */ new Set([
        ...Object.keys(list?.byId ?? {}),
        ...statuses?.keys?.() ?? [],
        ...held.keys()
      ]);
      for (const sessionId of ids) {
        const running = isSessionRunning(sessionId, list, statuses);
        const unread = statuses?.get?.(sessionId)?.completionUnread === true;
        const existing = held.get(sessionId);
        if (running) {
          if (existing === void 0)
            held.set(sessionId, { readInView: false });
          else existing.readInView = false;
          continue;
        }
        if (unread) {
          if (existing === void 0)
            held.set(sessionId, { readInView: false });
          continue;
        }
        if (existing === void 0) continue;
        if (sessionId === current) {
          existing.readInView = true;
          continue;
        }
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
    }
  };
}
function prioritizedWorkspaceIds(workspaceItems, { attended = /* @__PURE__ */ new Set(), pinnedSessionIds = [], pinnedWorkspaces = [] } = {}) {
  const pinnedSessions = new Set(pinnedSessionIds);
  const manualPins = new Set(pinnedWorkspaces);
  const promoted = [];
  const ordinary = [];
  for (const workspace of workspaceItems ?? []) {
    const id = workspace.workspaceId;
    const isPromoted = manualPins.has(id) || workspace.sessionIds.some(
      (sessionId) => attended.has(sessionId) || pinnedSessions.has(sessionId)
    );
    (isPromoted ? promoted : ordinary).push(id);
  }
  return [...promoted, ...ordinary];
}

// src/workspace-sort.js
function installWorkspaceSort(ctx) {
  return ctx.effect(() => {
    if (typeof document === "undefined") return () => {
    };
    let scheduled = false;
    const attention = createSessionAttention();
    const sessionBaselines = /* @__PURE__ */ new Map();
    const previousAttended = /* @__PURE__ */ new Map();
    const rowSlot = (row) => {
      const parent = row.parentElement;
      if (parent === null) return null;
      const wrapped = String(parent.tagName).toLowerCase() === "span" && parent.children?.length === 1 && parent.children[0] === row;
      return {
        item: wrapped ? parent : row,
        container: wrapped ? parent.parentElement : parent
      };
    };
    const workspaceSlot = (row) => {
      const slot = rowSlot(row);
      if (slot === null || slot.container === null) return null;
      return { section: slot.container, parent: slot.container.parentElement };
    };
    const readSnapshots = () => {
      const sessions2 = ctx.get("sessions");
      const workspaces2 = ctx.get("workspaces");
      const statusSource2 = ctx.get("uiSession.sessionStatus");
      const statuses = statusSource2?.getSnapshot?.() ?? /* @__PURE__ */ new Map();
      return {
        list: sessions2?.list?.getSnapshot?.(),
        workspaces: workspaces2?.list?.getSnapshot?.(),
        statuses
      };
    };
    const syncSessionRows = (list, statuses, nativePinned) => {
      const groups = /* @__PURE__ */ new Map();
      for (const row of document.querySelectorAll(
        '[data-row-key^="session:"]'
      )) {
        const sessionId = row.getAttribute("data-row-key")?.slice("session:".length);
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
          pinned: nativePinned.has(sessionId)
        });
        groups.set(parent, entries);
      }
      for (const [parent, entries] of groups) {
        const present = new Set(entries.map((entry) => entry.sessionId));
        const known = sessionBaselines.has(parent);
        let baseline = known ? sessionBaselines.get(parent).filter((id) => present.has(id)) : entries.map((entry) => entry.sessionId);
        if (known) {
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
        }
        if (known) {
          const stable = entries.filter(
            (entry) => !entry.attended && previousAttended.get(entry.sessionId) === false
          ).map((entry) => entry.sessionId);
          const stableSet = new Set(stable);
          const baselineStable = baseline.filter((id) => stableSet.has(id));
          if (baselineStable.length === stable.length && baselineStable.some((id, index) => id !== stable[index])) {
            let cursor = 0;
            baseline = baseline.map(
              (id) => stableSet.has(id) ? stable[cursor++] : id
            );
          }
        }
        sessionBaselines.set(parent, baseline);
        for (const entry of entries) {
          previousAttended.set(entry.sessionId, entry.attended);
        }
        const rank = new Map(
          baseline.map((sessionId, index) => [sessionId, index])
        );
        const sorted = entries.slice().sort(
          (left, right) => Number(left.attended ? 0 : left.pinned ? 1 : 2) - Number(right.attended ? 0 : right.pinned ? 1 : 2) || (rank.get(left.sessionId) ?? 0) - (rank.get(right.sessionId) ?? 0)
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
      const presentSessions = /* @__PURE__ */ new Set();
      for (const entries of groups.values()) {
        for (const entry of entries) presentSessions.add(entry.sessionId);
      }
      for (const sessionId of [...previousAttended.keys()]) {
        if (!presentSessions.has(sessionId)) previousAttended.delete(sessionId);
      }
    };
    const syncWorkspaces = (workspaces2) => {
      const workspaceItems = workspaces2?.items ?? [];
      const pinnedSessionIds = workspaces2?.pinnedSessionIds ?? [];
      const manualPinned = Object.keys(state.pinnedWorkspaces ?? {});
      const pinnedSessionSet = new Set(pinnedSessionIds);
      const manualPinnedSet = new Set(manualPinned);
      const pinnedWorkspaceIds = /* @__PURE__ */ new Set();
      for (const workspace of workspaceItems) {
        if (manualPinnedSet.has(workspace.workspaceId) || workspace.sessionIds.some(
          (sessionId) => pinnedSessionSet.has(sessionId)
        )) {
          pinnedWorkspaceIds.add(workspace.workspaceId);
        }
      }
      const target = prioritizedWorkspaceIds(workspaceItems, {
        attended: new Set(attention.ids()),
        pinnedSessionIds,
        pinnedWorkspaces: manualPinned
      });
      const rank = new Map(target.map((id, index) => [id, index]));
      const groups = /* @__PURE__ */ new Map();
      let fallbackIndex = 0;
      for (const row of document.querySelectorAll(
        '[data-row-key^="workspace:"]'
      )) {
        const workspaceId = row.getAttribute("data-row-key")?.slice("workspace:".length);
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
        if (typeof workspaceId !== "string" || workspaceId === "" || section === null || section === void 0 || parent === null || parent === void 0) {
          fallbackIndex += 1;
          continue;
        }
        const entries = groups.get(parent) ?? [];
        entries.push({
          section,
          index: rank.get(workspaceId) ?? target.length + fallbackIndex
        });
        groups.set(parent, entries);
        fallbackIndex += 1;
      }
      for (const entries of groups.values()) {
        const sorted = entries.slice().sort((left, right) => left.index - right.index);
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
      const { list, workspaces: workspaces2, statuses } = readSnapshots();
      attention.update(list, statuses);
      syncSessionRows(
        list,
        statuses,
        new Set(workspaces2?.pinnedSessionIds ?? [])
      );
      syncWorkspaces(workspaces2);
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
      store.subscribe(schedule)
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
        "[data-handy-workspace-pinned]"
      )) {
        row.removeAttribute("data-handy-workspace-pinned");
      }
    };
  }, "dsh-handy: active and pinned sidebar order");
}

// src/fork-copy.js
var WRAPPED = Symbol("dsh-handy.fork-copy");
function installForkCopy(ctx, actions) {
  return ctx.inject(
    ["sessions"],
    (serviceCtx) => serviceCtx.effect(() => {
      const sessions = serviceCtx.get("sessions");
      const original = sessions?.fork;
      if (typeof original !== "function") return () => {
      };
      if (original[WRAPPED] === true) return () => {
      };
      const wrapped = async function forkWithHandyData(opts) {
        const sourceId = typeof opts?.sessionId === "string" ? opts.sessionId : void 0;
        const copy = (childId2) => {
          if (typeof childId2 === "string" && childId2 !== "" && sourceId !== void 0) {
            actions.copySessionHandyData(sourceId, childId2);
          }
        };
        const originalOnCreated = opts?.onCreated;
        const next = typeof originalOnCreated === "function" ? {
          ...opts,
          onCreated: (childId2) => {
            copy(childId2);
            originalOnCreated(childId2);
          }
        } : opts;
        const childId = await original.call(this, next);
        copy(childId);
        return childId;
      };
      wrapped[WRAPPED] = true;
      try {
        sessions.fork = wrapped;
      } catch (error) {
        console.warn("dsh-handy: cannot wrap session fork", error);
        return () => {
        };
      }
      return () => {
        if (sessions.fork === wrapped) sessions.fork = original;
      };
    }, "dsh-handy: fork data copy")
  );
}

// src/composer-history.js
var COMPOSER = "[data-composer-input]";
var MAX_HISTORY = 100;
var LINE_TOLERANCE = 0.75;
function promptHistory(entries) {
  const texts = [];
  for (const entry of entries ?? []) {
    const event = eventOf(entry);
    if (event === null || typeof event !== "object") continue;
    if (event.type !== "user/message") continue;
    const source = event.data?.source;
    if (source !== void 0 && source !== null && source.kind !== "user")
      continue;
    const text = textOfContent(event.data?.content);
    if (text === "") continue;
    if (texts[texts.length - 1] === text) continue;
    texts.push(text);
  }
  return texts.slice(-MAX_HISTORY);
}
function sessionInput(ctx, sessionId) {
  const conversation = ctx.get("conversation");
  const input = conversation?.input;
  if (typeof input?.shell !== "function") return void 0;
  try {
    return input.shell(sessionId);
  } catch (error) {
    console.warn("dsh-handy: history input unavailable", error);
    return void 0;
  }
}
function caretAtEdge(root, edge) {
  if (typeof window === "undefined" || typeof window.getSelection !== "function")
    return false;
  const selection = window.getSelection();
  if (selection === null || selection.rangeCount === 0) return false;
  if (!selection.isCollapsed) return false;
  const range = selection.getRangeAt(0);
  if (!root.contains(range.startContainer)) return false;
  const caret = range.getBoundingClientRect();
  const box = root.getBoundingClientRect();
  if (box.height === 0 || caret.width === 0 && caret.height === 0) return false;
  const style = window.getComputedStyle(root);
  const lineHeight = parseFloat(style.lineHeight);
  const fontSize = parseFloat(style.fontSize);
  const line = lineHeight > 0 ? lineHeight : (fontSize > 0 ? fontSize : 14) * 1.5;
  const paddingTop = parseFloat(style.paddingTop) || 0;
  const paddingBottom = parseFloat(style.paddingBottom) || 0;
  if (edge === "start")
    return caret.top - (box.top + paddingTop) < line * LINE_TOLERANCE;
  return box.bottom - paddingBottom - caret.bottom < line * LINE_TOLERANCE;
}
function installComposerHistory(ctx) {
  return ctx.effect(() => {
    if (typeof document === "undefined") return () => {
    };
    const state2 = {
      sessionId: void 0,
      items: [],
      index: -1,
      savedDraft: "",
      applied: void 0,
      navigating: false
    };
    const clear = () => {
      state2.items = [];
      state2.index = -1;
      state2.savedDraft = "";
      state2.applied = void 0;
      state2.navigating = false;
    };
    const composerOf = (target) => {
      if (typeof Element === "undefined" || !(target instanceof Element))
        return null;
      return target.closest(COMPOSER);
    };
    const applyDraft = (input, text) => {
      try {
        input.actions?.setDraft?.(text);
        state2.applied = text;
      } catch (error) {
        console.warn("dsh-handy: history draft write failed", error);
        clear();
      }
    };
    const onKeyDown = (event) => {
      if (event.defaultPrevented) return;
      if (event.isComposing || event.keyCode === 229) return;
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey)
        return;
      const root = composerOf(event.target);
      if (root === null) return;
      if (root.getAttribute("aria-disabled") === "true") return;
      const sessionId = currentSessionId(
        ctx.get("sessions")?.list?.getSnapshot?.()
      );
      if (typeof sessionId !== "string" || sessionId === "") {
        clear();
        return;
      }
      if (sessionId !== state2.sessionId) {
        clear();
        state2.sessionId = sessionId;
      }
      if (event.key !== "ArrowUp" && event.key !== "ArrowDown" && event.key !== "Escape")
        return;
      const input = sessionInput(ctx, sessionId);
      if (input === void 0) return;
      if (typeof input.actions?.setDraft !== "function") return;
      const snapshot = input.snapshot ?? {};
      const draft = typeof snapshot.draft === "string" ? snapshot.draft : "";
      if (state2.navigating && state2.applied !== void 0 && draft !== state2.applied && draft !== `${state2.applied}
`) {
        clear();
      }
      if (snapshot.phase !== void 0 && snapshot.phase !== "plain") return;
      const attachments = Array.isArray(snapshot.attachmentIds) ? snapshot.attachmentIds.length : 0;
      const occurrences = Array.isArray(snapshot.occurrences) ? snapshot.occurrences.length : 0;
      let quotes = 0;
      try {
        const projection = input.projection ?? {};
        if (Array.isArray(projection.quotes)) quotes = projection.quotes.length;
      } catch {
        quotes = 0;
      }
      if (event.key === "ArrowUp") {
        if (!state2.navigating) {
          if (draft.trim() !== "" || attachments > 0 || occurrences > 0 || quotes > 0)
            return;
          let items;
          try {
            items = promptHistory(readEntries(ctx, sessionId));
          } catch (error) {
            console.warn("dsh-handy: history read failed", error);
            return;
          }
          if (items.length === 0) return;
          event.preventDefault();
          event.stopPropagation();
          state2.items = items;
          state2.savedDraft = draft;
          state2.index = items.length - 1;
          state2.navigating = true;
          applyDraft(input, items[state2.index]);
          return;
        }
        if (!caretAtEdge(root, "start")) return;
        event.preventDefault();
        event.stopPropagation();
        if (state2.index > 0) {
          state2.index -= 1;
          applyDraft(input, state2.items[state2.index]);
        }
        return;
      }
      if (event.key === "ArrowDown" && state2.navigating) {
        if (!caretAtEdge(root, "end")) return;
        event.preventDefault();
        event.stopPropagation();
        if (state2.index < state2.items.length - 1) {
          state2.index += 1;
          applyDraft(input, state2.items[state2.index]);
          return;
        }
        const restore = state2.savedDraft;
        clear();
        applyDraft(input, restore);
        return;
      }
      if (event.key === "Escape" && state2.navigating) {
        event.preventDefault();
        event.stopPropagation();
        const restore = state2.savedDraft;
        clear();
        applyDraft(input, restore);
      }
    };
    const onUserEdit = (event) => {
      if (!state2.navigating) return;
      if (composerOf(event.target) === null) return;
      clear();
    };
    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("beforeinput", onUserEdit, true);
    document.addEventListener("compositionstart", onUserEdit, true);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("beforeinput", onUserEdit, true);
      document.removeEventListener("compositionstart", onUserEdit, true);
    };
  }, "dsh-handy: composer history");
}

// src/search-model.js
function contentText(content) {
  if (!Array.isArray(content)) return "";
  const parts = [];
  for (const block of content) {
    if (block !== null && typeof block === "object" && block.type === "text" && typeof block.text === "string" && block.text.trim() !== "") {
      parts.push(block.text);
    }
  }
  return parts.join("\n").trim();
}
function collectSearchableMessages(entries) {
  const events = [];
  for (const entry of entries ?? []) {
    const event = eventOf(entry);
    if (event === null || typeof event !== "object") continue;
    if (!Number.isSafeInteger(event.seq) || event.seq < 0) continue;
    events.push(event);
  }
  events.sort((left, right) => left.seq - right.seq);
  const messages = [];
  let currentTurn = null;
  let pendingUsers = [];
  const pushUser = (pending, turn) => {
    messages.push({
      id: `user:${pending.seq}`,
      role: "user",
      turn,
      step: null,
      text: pending.text,
      seq: pending.seq,
      time: pending.time ?? null
    });
  };
  const flushPending = (turn) => {
    for (const pending of pendingUsers) pushUser(pending, turn);
    pendingUsers = [];
  };
  for (const event of events) {
    if (event.type === "turn/start") {
      const turn = event.data?.turn;
      if (!Number.isSafeInteger(turn) || turn < 0) continue;
      currentTurn = turn;
      if (pendingUsers.length > 0) flushPending(turn);
      continue;
    }
    if (event.type === "turn/end") {
      const turn = event.data?.turn;
      if (currentTurn === turn) currentTurn = null;
      continue;
    }
    if (event.type === "user/message") {
      const source = event.data?.source;
      if (source !== void 0 && source !== null && source.kind !== "user")
        continue;
      const text = contentText(event.data?.content);
      if (text === "") continue;
      const pending = { text, seq: event.seq, time: event.time };
      if (currentTurn !== null) pushUser(pending, currentTurn);
      else pendingUsers.push(pending);
      continue;
    }
    if (event.type === "assistant/message") {
      const turn = event.data?.turn;
      if (!Number.isSafeInteger(turn) || turn < 0) continue;
      if (pendingUsers.length > 0) flushPending(turn);
      const text = contentText(event.data?.message?.content);
      if (text === "") continue;
      messages.push({
        id: `assistant:${event.seq}`,
        role: "assistant",
        turn,
        step: Number.isSafeInteger(event.data?.step) ? event.data.step : null,
        text,
        seq: event.seq,
        time: event.time ?? null
      });
    }
  }
  return messages.sort(
    (left, right) => left.turn - right.turn || left.seq - right.seq || (left.role === "user" ? -1 : 1)
  );
}
function makeSnippet(text, index, matchLength, radius = 52) {
  const start = Math.max(0, index - radius);
  const end = Math.min(text.length, index + matchLength + radius);
  const before = text.slice(start, index).replace(/\s+/g, " ");
  const match = text.slice(index, index + matchLength);
  const after = text.slice(index + matchLength, end).replace(/\s+/g, " ");
  return {
    before: `${start > 0 ? "\u2026" : ""}${before}`,
    match,
    after: `${after}${end < text.length ? "\u2026" : ""}`
  };
}
function searchMessages(messages, rawQuery) {
  const query = String(rawQuery ?? "").trim();
  if (query === "") return { query, results: [], totalMatches: 0 };
  const needle = query.toLocaleLowerCase();
  const results = [];
  let totalMatches = 0;
  for (const message of messages) {
    const haystack = message.text.toLocaleLowerCase();
    let from = 0;
    let first = -1;
    let count = 0;
    for (; ; ) {
      const index = haystack.indexOf(needle, from);
      if (index < 0) break;
      if (first < 0) first = index;
      count += 1;
      from = index + Math.max(1, needle.length);
    }
    if (first < 0) continue;
    totalMatches += count;
    results.push({
      ...message,
      matchCount: count,
      snippet: makeSnippet(message.text, first, query.length)
    });
  }
  return { query, results, totalMatches };
}

// src/conversation-search.js
var HIGHLIGHT_NAME = "handy-conversation-search";
var HIT_CLASS = "hy-search-hit";
var PANEL_WIDTH = 430;
var SEARCH_SHORTCUT_ID = "handy.conversationSearch";
var INITIAL_SEARCH = Object.freeze({
  open: false,
  sessionId: void 0,
  query: "",
  activeIndex: 0,
  results: [],
  totalMatches: 0,
  searched: false,
  loading: false,
  historyError: false,
  focusToken: 0
});
var searchState = INITIAL_SEARCH;
var searchListeners = /* @__PURE__ */ new Set();
var searchOpeners = /* @__PURE__ */ new Map();
function getSearchState() {
  return searchState;
}
function subscribeSearch(listener) {
  searchListeners.add(listener);
  return () => searchListeners.delete(listener);
}
function setSearchState(patch) {
  searchState = { ...searchState, ...patch };
  for (const listener of [...searchListeners]) {
    try {
      listener();
    } catch {
    }
  }
}
function openConversationSearch(sessionId) {
  if (typeof sessionId !== "string" || sessionId === "") return;
  const fromState = searchState;
  const sameSession = fromState.sessionId === sessionId;
  setSearchState({
    open: true,
    sessionId,
    query: sameSession ? fromState.query : "",
    activeIndex: sameSession ? fromState.activeIndex : 0,
    results: sameSession ? fromState.results : [],
    totalMatches: sameSession ? fromState.totalMatches : 0,
    searched: sameSession ? fromState.searched : false,
    loading: false,
    historyError: false,
    focusToken: (fromState.focusToken ?? 0) + 1
  });
}
function closeConversationSearch() {
  if (!searchState.open) return;
  activeJump += 1;
  clearSearchTarget();
  setSearchState({ open: false, loading: false });
}
var activeJump = 0;
var targetTimer = null;
function clearSearchTarget() {
  if (typeof document !== "undefined") {
    for (const node of document.querySelectorAll(`.${HIT_CLASS}`)) {
      node.classList.remove(HIT_CLASS);
    }
  }
  if (targetTimer !== null) {
    globalThis.clearTimeout?.(targetTimer);
    targetTimer = null;
  }
  try {
    globalThis.CSS?.highlights?.delete?.(HIGHLIGHT_NAME);
  } catch {
  }
}
function delay(ms) {
  return new Promise((resolve) => globalThis.setTimeout(resolve, ms));
}
function normalizeText(text) {
  return String(text ?? "").replace(/\s+/g, " ").trim();
}
function messageVisible(element) {
  if (element === null || !element.isConnected) return false;
  if (element.closest("[hidden]") !== null) return false;
  try {
    if (element.getClientRects().length === 0) return false;
    return window.getComputedStyle(element).visibility !== "hidden";
  } catch {
    return true;
  }
}
function findTurnNavButton(turn) {
  if (typeof document === "undefined") return null;
  for (const button of document.querySelectorAll("nav button[data-index]")) {
    const label = button.getAttribute("aria-label") ?? "";
    const numbers = label.match(/\d+/g) ?? [];
    if (numbers.some((number) => Number(number) === turn)) return button;
  }
  return null;
}
function messageElements(turn, role) {
  const all = role === "user" ? [
    ...document.querySelectorAll(
      `[data-chat-turn="${turn}"][data-chat-flow-kind="user"], [data-chat-turn="${turn}"][data-chat-flow-kind="steering"]`
    )
  ] : [
    ...document.querySelectorAll(
      `[data-chat-turn="${turn}"][data-chat-flow-kind="assistant-step"]`
    )
  ];
  if (role === "user") return all;
  return all.filter((node) => {
    const part = node.getAttribute("data-chat-group-part");
    return part === null || part === "" || part === "response";
  });
}
function chooseMessageElement(turn, role, text, query) {
  const candidates = messageElements(turn, role);
  if (candidates.length === 0) return null;
  const needle = normalizeText(query).toLocaleLowerCase();
  const sample = normalizeText(text).toLocaleLowerCase().slice(0, 80);
  let best = candidates[0];
  let bestScore = -1;
  for (const node of candidates) {
    const rendered = normalizeText(node.textContent).toLocaleLowerCase();
    let score = 0;
    if (needle !== "" && rendered.includes(needle)) score += 6;
    if (sample !== "" && rendered.includes(sample)) score += 3;
    if (messageVisible(node)) score += 1;
    if (role === "assistant" && node.getAttribute("data-chat-group-part") === "response") score += 1;
    if (score > bestScore) {
      best = node;
      bestScore = score;
    }
  }
  return best;
}
async function revealMessage(element, token) {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    if (token !== activeJump) return false;
    if (messageVisible(element)) return true;
    const hidden = [];
    let node = element;
    while (node !== null && node !== document.body) {
      if (node.hasAttribute?.("hidden")) hidden.push(node);
      node = node.parentElement;
    }
    for (const ancestor of hidden) {
      try {
        ancestor.dispatchEvent(new Event("beforematch", { bubbles: true }));
      } catch {
      }
    }
    const group = element.closest("[data-chat-group-key]");
    if (group !== null) {
      const collapsed = group.querySelector('button[aria-expanded="false"]');
      collapsed?.click?.();
    }
    await delay(80);
  }
  return messageVisible(element);
}
function applyTextHighlight(element, query) {
  const registry = globalThis.CSS?.highlights;
  const HighlightCtor = globalThis.Highlight;
  if (registry === void 0 || typeof HighlightCtor !== "function") return;
  const needle = normalizeText(query).toLocaleLowerCase();
  if (needle === "") return;
  const walker = document.createTreeWalker(element, 4);
  const ranges = [];
  let node = walker.nextNode();
  while (node !== null) {
    const parent = node.parentElement;
    const excluded = parent !== null && parent.closest(
      '[data-chat-group-part="reasoning"], [data-turn-process-inline], [data-turn-process-hidden], [aria-hidden="true"]'
    ) !== null;
    if (!excluded) {
      const text = node.nodeValue ?? "";
      const lower = text.toLocaleLowerCase();
      let from = 0;
      for (; ; ) {
        const index = lower.indexOf(needle, from);
        if (index < 0) break;
        const range = document.createRange();
        range.setStart(node, index);
        range.setEnd(node, index + query.trim().length);
        ranges.push(range);
        from = index + Math.max(1, needle.length);
      }
    }
    node = walker.nextNode();
  }
  try {
    if (ranges.length > 0) {
      registry.set(HIGHLIGHT_NAME, new HighlightCtor(...ranges));
    }
  } catch {
  }
}
function markMessage(element, query, token) {
  if (token !== activeJump) return;
  element.scrollIntoView({ block: "center", behavior: "smooth" });
  for (const old of document.querySelectorAll(`.${HIT_CLASS}`)) {
    old.classList.remove(HIT_CLASS);
  }
  element.classList.add(HIT_CLASS);
  applyTextHighlight(element, query);
  if (targetTimer !== null) globalThis.clearTimeout(targetTimer);
  targetTimer = globalThis.setTimeout(() => {
    targetTimer = null;
    element.classList.remove(HIT_CLASS);
    try {
      globalThis.CSS?.highlights?.delete?.(HIGHLIGHT_NAME);
    } catch {
    }
  }, 3200);
}
async function jumpToResult(result, query) {
  const token = ++activeJump;
  clearSearchTarget();
  try {
    const navButton = findTurnNavButton(result.turn);
    if (navButton !== null) navButton.click();
  } catch {
  }
  const deadline = Date.now() + 8e3;
  let element = null;
  while (token === activeJump && Date.now() < deadline) {
    element = chooseMessageElement(
      result.turn,
      result.role,
      result.text,
      query
    );
    if (element !== null) {
      const visible = await revealMessage(element, token);
      if (token !== activeJump) return;
      if (visible) {
        markMessage(element, query, token);
        return;
      }
    }
    await delay(90);
  }
  if (token !== activeJump || element === null) return;
  markMessage(element, query, token);
}
var cachedMessages = { entries: null, messages: [] };
function messagesFor(entries) {
  const list = entries ?? [];
  if (cachedMessages.entries === list) return cachedMessages.messages;
  const messages = collectSearchableMessages(list);
  cachedMessages = { entries: list, messages };
  return messages;
}
function visibleSearchTrigger() {
  if (typeof document === "undefined") return null;
  for (const element of document.querySelectorAll(".hy-search-trigger")) {
    if (typeof element.getClientRects === "function" && element.getClientRects().length === 0)
      continue;
    return element;
  }
  return null;
}
function panelPlacement(trigger) {
  const viewportWidth = globalThis.innerWidth ?? 1200;
  const viewportHeight = globalThis.innerHeight ?? 800;
  const width = Math.min(
    PANEL_WIDTH,
    Math.max(280, viewportWidth - 24)
  );
  const rect = trigger?.getBoundingClientRect?.();
  if (rect !== void 0 && rect.width > 0 && rect.height > 0) {
    const left = Math.min(
      Math.max(12, rect.right - width),
      Math.max(12, viewportWidth - width - 12)
    );
    const top = Math.min(
      Math.max(12, rect.bottom + 8),
      Math.max(12, viewportHeight - 150)
    );
    return { left, top, width };
  }
  return {
    left: Math.max(12, viewportWidth - width - 18),
    top: 64,
    width
  };
}
function chatViewVisible() {
  if (typeof document === "undefined") return false;
  const candidates = document.querySelectorAll(
    "[data-conversation-overscroll], [data-chat-flow]"
  );
  for (const element of candidates) {
    if (element.closest?.("[data-step-process-content]")) continue;
    if (typeof element.getClientRects === "function" && element.getClientRects().length === 0)
      continue;
    try {
      if (window.getComputedStyle(element).visibility === "hidden") continue;
    } catch {
    }
    return true;
  }
  return false;
}
function visibleTriggerSessionId(ctx) {
  for (const entry of searchOpeners.values()) {
    const trigger = entry.getTrigger?.();
    if (trigger !== null && trigger !== void 0 && (typeof trigger.getClientRects !== "function" || trigger.getClientRects().length > 0)) {
      const id = entry.getSessionId?.();
      if (typeof id === "string" && id !== "") return id;
    }
  }
  return currentSessionId(ctx.get("sessions")?.list?.getSnapshot?.());
}
function SearchIcon() {
  return h(
    "svg",
    {
      width: 14,
      height: 14,
      viewBox: "0 0 16 16",
      fill: "none",
      "aria-hidden": "true"
    },
    h("circle", {
      cx: 7,
      cy: 7,
      r: 4.5,
      stroke: "currentColor",
      strokeWidth: 1.4
    }),
    h("path", {
      d: "m10.5 10.5 3.2 3.2",
      stroke: "currentColor",
      strokeWidth: 1.4,
      strokeLinecap: "round"
    })
  );
}
function ArrowIcon({ up }) {
  return h(
    "svg",
    {
      width: 13,
      height: 13,
      viewBox: "0 0 16 16",
      fill: "none",
      "aria-hidden": "true"
    },
    h("path", {
      d: up ? "m3.5 10 4.5-4.5L12.5 10" : "m3.5 6 4.5 4.5L12.5 6",
      stroke: "currentColor",
      strokeWidth: 1.5,
      strokeLinecap: "round",
      strokeLinejoin: "round"
    })
  );
}
function CloseIcon() {
  return h(
    "svg",
    {
      width: 13,
      height: 13,
      viewBox: "0 0 16 16",
      fill: "none",
      "aria-hidden": "true"
    },
    h("path", {
      d: "m4 4 8 8m0-8-8 8",
      stroke: "currentColor",
      strokeWidth: 1.5,
      strokeLinecap: "round"
    })
  );
}
function installConversationSearch(ctx, t) {
  return ctx.inject(["shortcuts"], (shortcutCtx) => {
    shortcutCtx.effect(() => {
      const shortcuts = shortcutCtx.get("shortcuts");
      if (typeof shortcuts?.register !== "function") return () => {
      };
      try {
        return shortcuts.register({
          id: SEARCH_SHORTCUT_ID,
          label: () => t("search.shortcutLabel"),
          aliases: [
            "\u641C\u7D22\u5F53\u524D\u4F1A\u8BDD",
            "\u641C\u7D22\u6D88\u606F",
            "search messages",
            "find in conversation",
            "conversation search"
          ],
          defaults: {
            "desktop:macos": { code: "KeyF", modifiers: ["primary"] },
            "desktop:windows": { code: "KeyF", modifiers: ["primary"] },
            "desktop:linux": { code: "KeyF", modifiers: ["primary"] }
          },
          regions: ["page", "editable"],
          modals: [],
          resolve: (context) => {
            if (context?.modal !== null && context?.modal !== void 0)
              return { status: "pass" };
            if (context?.region === "terminal") return { status: "pass" };
            const target = context?.target;
            if (target?.closest?.(".xterm, [data-sidebar-right-session]"))
              return { status: "pass" };
            if (!chatViewVisible()) return { status: "pass" };
            const sessionId = visibleTriggerSessionId(ctx);
            if (typeof sessionId !== "string" || sessionId === "")
              return { status: "pass" };
            return {
              status: "handled",
              run: () => openConversationSearch(sessionId)
            };
          }
        });
      } catch (error) {
        console.warn("dsh-handy: search shortcut registration failed", error);
        return () => {
        };
      }
    }, "dsh-handy: conversation search shortcut");
  });
}
function ConversationSearchPanel({ handySearchContext, t }) {
  const search = useSyncExternalStore(
    subscribeSearch,
    getSearchState,
    getSearchState
  );
  const active = search.open;
  const sessionId = search.sessionId;
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const hasNavigated = useRef(false);
  const [placement, setPlacement] = useState(() => panelPlacement(null));
  const ctx = handySearchContext;
  useEffect(() => {
    hasNavigated.current = false;
  }, [search.query, sessionId]);
  useEffect(() => {
    if (!active) return void 0;
    let cancelled = false;
    const query2 = search.query.trim();
    if (query2 === "") {
      return () => {
        cancelled = true;
      };
    }
    const binding = ctx.get("sessions")?.binding?.(sessionId);
    const session = binding?.session;
    const publish = (loading, historyError = false) => {
      if (cancelled) return;
      const current = getSearchState();
      if (!current.open || current.sessionId !== sessionId || current.query.trim() !== query2)
        return;
      const entries = readEntries(ctx, sessionId) ?? [];
      const { results, totalMatches } = searchMessages(
        messagesFor(entries),
        query2
      );
      setSearchState({
        results,
        totalMatches,
        searched: true,
        loading,
        historyError,
        activeIndex: results.length === 0 ? 0 : Math.min(current.activeIndex, results.length - 1)
      });
    };
    publish(Boolean(session?.getSnapshot?.().hasMore), false);
    let noProgress = 0;
    void (async () => {
      if (session === void 0) {
        publish(false, false);
        return;
      }
      await delay(200);
      if (cancelled) return;
      while (!cancelled) {
        const snapshot = session.getSnapshot?.();
        if (snapshot === void 0 || snapshot.openState !== "open" || !snapshot.hasMore) {
          publish(false, snapshot?.historyLoadStatus === "error");
          return;
        }
        if (snapshot.historyLoadStatus === "error") {
          publish(false, true);
          return;
        }
        if (snapshot.loadingOlder) {
          await delay(120);
          continue;
        }
        const before = (readEntries(ctx, sessionId) ?? []).length;
        try {
          await session.loadOlder();
        } catch {
          publish(false, true);
          return;
        }
        if (cancelled) return;
        const after = session.getSnapshot?.();
        if (after === void 0) return;
        const error = after.historyLoadStatus === "error";
        const more = !error && after.hasMore;
        publish(more, error);
        if (error || !more) return;
        const now = (readEntries(ctx, sessionId) ?? []).length;
        if (now <= before) {
          noProgress += 1;
          if (noProgress >= 4) return;
          await delay(150);
        } else {
          noProgress = 0;
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [active, sessionId, search.query, ctx]);
  useEffect(() => {
    if (!active) return void 0;
    const input = inputRef.current;
    if (input !== null) {
      input.focus({ preventScroll: true });
      input.select?.();
    }
    return void 0;
  }, [active, search.focusToken]);
  useEffect(() => {
    if (!active) return void 0;
    const update = () => setPlacement(panelPlacement(visibleSearchTrigger()));
    update();
    const trigger = visibleSearchTrigger();
    let observer = null;
    if (typeof ResizeObserver === "function" && trigger !== null) {
      observer = new ResizeObserver(update);
      observer.observe(trigger);
    }
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [active, search.focusToken, search.sessionId]);
  useEffect(() => {
    if (!active) return void 0;
    const row = listRef.current?.querySelector(
      `[data-search-index="${search.activeIndex}"]`
    );
    row?.scrollIntoView?.({ block: "nearest" });
    return void 0;
  }, [active, search.activeIndex, search.results]);
  useEffect(
    () => () => {
      activeJump += 1;
      clearSearchTarget();
    },
    []
  );
  const query = search.query;
  const hasQuery = query.trim() !== "";
  let status = "";
  if (hasQuery) {
    if (!search.searched && search.loading) status = t("search.loading");
    else if (search.results.length === 0 && search.searched)
      status = t("search.noResults");
    else if (search.results.length > 0)
      status = fmt(t, "search.position", {
        n: search.activeIndex + 1,
        total: search.results.length
      });
  }
  const move = (direction) => {
    const current = getSearchState();
    const total = current.results.length;
    if (total === 0) return;
    let index;
    if (!hasNavigated.current) {
      index = direction < 0 ? total - 1 : 0;
      hasNavigated.current = true;
    } else {
      index = (current.activeIndex + direction + total) % total;
    }
    setSearchState({ activeIndex: index });
    void jumpToResult(current.results[index], current.query.trim());
  };
  const select = (index) => {
    const current = getSearchState();
    const result = current.results[index];
    if (result === void 0) return;
    hasNavigated.current = true;
    setSearchState({ activeIndex: index });
    void jumpToResult(result, current.query.trim());
  };
  if (!active || typeof document === "undefined") return null;
  const width = placement.width;
  const left = placement.left;
  const top = placement.top;
  const panel = h(
    "div",
    {
      className: "hy-search-panel",
      "data-handy-search": "true",
      role: "search",
      "aria-label": t("search.title"),
      style: {
        left: `${left}px`,
        top: `${top}px`,
        width: `${width}px`
      }
    },
    h(
      "div",
      { className: "hy-search-row" },
      h("span", { className: "hy-search-icon" }, h(SearchIcon)),
      h("input", {
        ref: inputRef,
        className: "hy-search-input",
        type: "search",
        value: query,
        placeholder: t("search.placeholder"),
        "aria-label": t("search.placeholder"),
        autoComplete: "off",
        spellCheck: false,
        onChange: (event) => {
          hasNavigated.current = false;
          setSearchState({
            query: event.target.value,
            activeIndex: 0,
            results: [],
            totalMatches: 0,
            searched: false,
            loading: false,
            historyError: false
          });
        },
        onKeyDown: (event) => {
          if (event.isComposing || event.keyCode === 229) return;
          if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            closeConversationSearch();
            return;
          }
          if (event.key === "Enter") {
            event.preventDefault();
            event.stopPropagation();
            move(event.shiftKey ? -1 : 1);
          }
        }
      }),
      h(
        "span",
        {
          className: "hy-search-status",
          role: "status",
          "aria-live": "polite",
          "data-loading": search.loading ? "true" : "false"
        },
        status,
        search.loading && search.searched ? h("span", { className: "hy-search-spinner", "aria-hidden": "true" }) : null
      ),
      h(
        "button",
        {
          type: "button",
          className: "hy-search-nav",
          title: t("search.prev"),
          "aria-label": t("search.prev"),
          disabled: search.results.length === 0,
          onMouseDown: (event) => event.preventDefault(),
          onClick: () => move(-1)
        },
        h(ArrowIcon, { up: true })
      ),
      h(
        "button",
        {
          type: "button",
          className: "hy-search-nav",
          title: t("search.next"),
          "aria-label": t("search.next"),
          disabled: search.results.length === 0,
          onMouseDown: (event) => event.preventDefault(),
          onClick: () => move(1)
        },
        h(ArrowIcon, { up: false })
      ),
      h(
        "button",
        {
          type: "button",
          className: "hy-search-nav hy-search-close",
          title: t("search.close"),
          "aria-label": t("search.close"),
          onMouseDown: (event) => event.preventDefault(),
          onClick: () => closeConversationSearch()
        },
        h(CloseIcon)
      )
    ),
    hasQuery && search.results.length > 0 ? h(
      "div",
      {
        ref: listRef,
        className: "hy-search-results",
        role: "listbox",
        "aria-label": t("search.results")
      },
      search.results.map(
        (result, index) => h(
          "button",
          {
            key: result.id,
            type: "button",
            className: "hy-search-result",
            role: "option",
            "aria-selected": index === search.activeIndex,
            "data-active": index === search.activeIndex ? "true" : "false",
            "data-search-index": index,
            onMouseDown: (event) => event.preventDefault(),
            onClick: () => select(index)
          },
          h(
            "span",
            { className: "hy-search-result-head" },
            h(
              "span",
              {
                className: "hy-search-role",
                "data-role": result.role
              },
              result.role === "user" ? t("search.user") : t("search.assistant")
            ),
            h(
              "span",
              { className: "hy-search-turn" },
              fmt(t, "search.turn", { turn: result.turn })
            ),
            result.matchCount > 1 ? h(
              "span",
              { className: "hy-search-count" },
              fmt(t, "search.matches", { n: result.matchCount })
            ) : null
          ),
          h(
            "span",
            { className: "hy-search-snippet" },
            result.snippet.before,
            h("mark", null, result.snippet.match),
            result.snippet.after
          )
        )
      )
    ) : null,
    h(
      "div",
      { className: "hy-search-foot" },
      h(
        "span",
        { className: "hy-search-hint" },
        hasQuery ? t("search.footer") : t("search.emptyHint")
      ),
      search.historyError ? h(
        "span",
        { className: "hy-search-warning" },
        t("search.historyError")
      ) : search.totalMatches > 0 ? h(
        "span",
        { className: "hy-search-total" },
        fmt(t, "search.total", { n: search.totalMatches })
      ) : null
    )
  );
  return typeof createPortal === "function" ? createPortal(panel, document.body) : panel;
}
function useSearchShortcutKeys(ctx) {
  const subscribeRef = useRef(null);
  if (subscribeRef.current === null) {
    subscribeRef.current = (listener) => {
      const catalog = ctx?.get?.("shortcuts")?.catalog;
      return typeof catalog?.subscribe === "function" ? catalog.subscribe(listener) : () => {
      };
    };
  }
  return useSyncExternalStore(
    subscribeRef.current,
    () => {
      const rows = ctx?.get?.("shortcuts")?.catalog?.getSnapshot?.();
      const row = Array.isArray(rows) ? rows.find((candidate) => candidate.id === SEARCH_SHORTCUT_ID) : void 0;
      return Array.isArray(row?.keys) ? row.keys.join("") : "";
    },
    () => ""
  );
}
function ConversationSearch({ sessionId, handySearchContext, t }) {
  const search = useSyncExternalStore(
    subscribeSearch,
    getSearchState,
    getSearchState
  );
  const ctx = handySearchContext;
  const resolvedSessionId = typeof sessionId === "string" && sessionId !== "" ? sessionId : currentSessionId(ctx?.get?.("sessions")?.list?.getSnapshot?.());
  const active = search.open && search.sessionId === resolvedSessionId;
  const triggerRef = useRef(null);
  const tokenRef = useRef(null);
  const shortcutKeys = useSearchShortcutKeys(ctx);
  const triggerLabel = shortcutKeys === "" ? t("search.trigger") : fmt(t, "search.triggerWithKeys", { keys: shortcutKeys });
  if (tokenRef.current === null) tokenRef.current = {};
  useEffect(() => {
    const token = tokenRef.current;
    searchOpeners.set(token, {
      getSessionId: () => resolvedSessionId,
      getTrigger: () => triggerRef.current
    });
    return () => {
      searchOpeners.delete(token);
    };
  }, [resolvedSessionId]);
  return h(
    "button",
    {
      ref: triggerRef,
      type: "button",
      className: "hy-search-trigger",
      "data-handy-search-trigger": "true",
      title: triggerLabel,
      "aria-label": triggerLabel,
      "aria-expanded": active,
      onClick: () => openConversationSearch(resolvedSessionId)
    },
    h(SearchIcon)
  );
}

// src/skills-manager.js
var API_BASE = "/handy-skills";
var MAX_ZIP_BYTES = 8 * 1024 * 1024;
var CATEGORIES = ["user", "project", "builtin"];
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
  const chunk = 32768;
  for (let index = 0; index < bytes.length; index += chunk) {
    binary += String.fromCharCode.apply(
      null,
      bytes.subarray(index, index + chunk)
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
      "aria-hidden": "true"
    },
    h("path", {
      d: "M3 2.5h7.2L13 5.3v8.2H3V2.5Z",
      stroke: "currentColor",
      strokeWidth: 1.3,
      strokeLinejoin: "round"
    }),
    h("path", {
      d: "M5.4 7.3h5.2M5.4 9.6h5.2M5.4 11.6h3.2",
      stroke: "currentColor",
      strokeWidth: 1.2,
      strokeLinecap: "round"
    })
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
function directoryOf(relativePath) {
  const value = String(relativePath ?? "");
  const at = value.lastIndexOf("/");
  return at < 0 ? "" : value.slice(0, at);
}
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
  const [collapsed, setCollapsed] = useState(() => /* @__PURE__ */ new Set());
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
      const row = ctx?.get?.("sessions")?.list?.getSnapshot?.()?.byId?.[sessionId];
      return typeof row?.cwd === "string" && row.cwd !== "" ? row.cwd : void 0;
    } catch {
      return void 0;
    }
  };
  const queryFor = (skill, relativePath) => {
    const params = new URLSearchParams();
    const cwd = getCwd();
    if (cwd !== void 0) params.set("cwd", cwd);
    params.set("path", skillKey(skill));
    if (relativePath !== void 0) params.set("relative", relativePath);
    return `?${params.toString()}`;
  };
  const defaultScope = () => activeCategory === "project" && getCwd() !== void 0 ? "project" : "user";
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
    setCollapsed(/* @__PURE__ */ new Set());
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
      if (typeof preferredDoc === "string" && files.some((entry) => entry.path === preferredDoc)) {
        nextDoc = preferredDoc;
      }
      if (nextDoc === null) {
        nextDoc = files.find((entry) => entry.path === "SKILL.md")?.path ?? files.find((entry) => !entry.binary && !entry.tooLarge)?.path ?? files[0]?.path ?? null;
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
    if (skill === null || skill === void 0) return;
    const changed = selectedIdRef.current !== skill.id;
    if (changed) {
      setCollapsed(/* @__PURE__ */ new Set());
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
      const queryString = cwd === void 0 ? "" : `?cwd=${encodeURIComponent(cwd)}`;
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
          (skill) => sameKey(skill.path, selectKey) || sameKey(skill.id, selectKey)
        );
        if (next !== void 0) {
          await openSkill(next);
        } else {
          clearSelection();
        }
        return list;
      }
      if (selectedIdRef.current !== null) {
        const next = list.find((skill) => skill.id === selectedIdRef.current);
        if (next === void 0) clearSelection();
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
    if (!open) return void 0;
    void refresh();
    setNotice("");
    setConfirmDelete(false);
    return void 0;
  }, [open]);
  useEffect(() => {
    if (!open) return void 0;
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
      if (target instanceof Element && (target.closest("input, textarea, select") !== null || target.getAttribute("role") === "combobox"))
        return;
      event.preventDefault();
      event.stopPropagation();
      if (!busy) closeModal();
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [open, busy, menu, creating]);
  useEffect(() => {
    if (!open || menu === null) return void 0;
    const onDown = (event) => {
      const target = event.target;
      if (target instanceof Element && target.closest("[data-handy-skills-menu]") !== null)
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
    if (current !== void 0 && categoryOf(current) !== category) {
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
    [skills, selectedId]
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
      return [skill.name, skill.description, skill.source].filter((value) => typeof value === "string").some((value) => value.toLocaleLowerCase().includes(needle));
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
      if (successKey !== void 0) setNotice(t(successKey));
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
    if (next !== void 0) await openSkill(next, preferredDoc);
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
          content
        })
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
          relativePath: relative
        })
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
        body: JSON.stringify({ cwd: getCwd(), path: skillKey(selected) })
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
        body: JSON.stringify({ cwd: getCwd(), path: skillKey(selected) })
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
    const deletingCurrent = openPath !== null && (openPath === target.path || openPath.startsWith(`${target.path}/`));
    const preferred = deletingCurrent ? "SKILL.md" : openPath;
    void runAction(async () => {
      await api("/doc/delete", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          cwd: getCwd(),
          path: skillKey(selected),
          relativePath: target.path
        })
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
      path: target.targetPath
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
      confirm: false
    });
  };
  const menuItemsFor = (current) => {
    if (current === null || treeInfo.writable !== true) return [];
    const items = [
      {
        key: "new-doc",
        label: t("skills.newDoc"),
        run: () => beginCreate("file", current.parent)
      },
      {
        key: "new-dir",
        label: t("skills.newDir"),
        run: () => beginCreate("dir", current.parent)
      }
    ];
    if (current.targetKind === "dir") {
      items.push({
        key: "delete",
        label: current.confirm ? t("skills.deleteDirConfirm") : t("skills.deleteDir"),
        danger: true,
        run: requestMenuDelete
      });
    } else if (current.targetKind === "file") {
      items.push({
        key: "delete",
        label: current.confirm ? t("skills.deleteDocConfirm") : t("skills.deleteDoc"),
        danger: true,
        run: requestMenuDelete
      });
    } else if (current.targetKind === "skill") {
      items.push({
        key: "delete-skill",
        label: current.confirm ? t("skills.deleteSkillConfirm") : t("skills.deleteSkill"),
        danger: true,
        run: requestMenuDelete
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
    let name2 = creating.name.trim();
    if (name2 === "") {
      setError(t("skills.nameRequired"));
      return;
    }
    if (/[\\/:*?"<>|]/.test(name2) || name2 === "." || name2 === ".." || /[. ]$/.test(name2)) {
      setError(t("skills.nameInvalid"));
      return;
    }
    if (kind === "file" && !name2.includes(".")) name2 += ".md";
    if (parent === "" && name2.toLowerCase() === "skill.md") {
      setError(t("skills.skillDocExists"));
      return;
    }
    const relative = parent === "" ? name2 : `${parent}/${name2}`;
    const preferred = docPath;
    void runAction(async () => {
      if (kind === "dir") {
        await api("/dir/create", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            cwd: getCwd(),
            path: skillKey(selected),
            relativePath: relative
          })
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
            content: ""
          })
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
    const name2 = newSkill.name.trim();
    const description = newSkill.description.trim();
    if (name2 === "") {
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
          name: name2,
          description
        })
      });
      focusDocRef.current = "SKILL.md";
      setNewSkill(emptyNewSkill(scope));
      setActiveCategory(scope === "project" ? "project" : "user");
      setMode("view");
      await refresh(result.path);
    }, "skills.created");
  };
  const importZip = (file) => {
    if (file === null || file === void 0) return;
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
          dataBase64: base64
        })
      });
      setActiveCategory(scope === "project" ? "project" : "user");
      setMode("view");
      await refresh(result.path);
      setNotice(
        fmt(t, "skills.uploaded", { name: result.name ?? filename })
      );
    });
  };
  const onZipPicked = (event) => {
    const file = event.target?.files?.[0];
    if (event.target !== null && event.target !== void 0)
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
          modelInvocable: field === "model" ? value : selected.modelInvocable,
          userInvocable: field === "user" ? value : selected.userInvocable
        })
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
      onClick: () => setOpen(true)
    },
    h(SkillsIcon)
  );
  if (!open || typeof document === "undefined") return button;
  const scopeOptions = [
    { value: "user", label: t("skills.scopeUser"), always: true },
    { value: "project", label: t("skills.scopeProject"), always: false }
  ];
  const renderScopeSelect = (value, onChange) => h(
    "label",
    { className: "hy-skills-field" },
    h("span", { className: "hy-skills-label" }, t("skills.scopeLabel")),
    h(
      "select",
      {
        className: "hy-skills-input",
        value,
        "aria-label": t("skills.scopeLabel"),
        onChange: (event) => onChange(event.target.value)
      },
      scopeOptions.filter((option) => option.always || getCwd() !== void 0).map(
        (option) => h("option", { key: option.value, value: option.value }, option.label)
      )
    )
  );
  const docEditable = selected !== null && docPath !== null && docInfo?.editable === true && treeInfo.writable === true;
  const categoryLabel = (category) => category === "user" ? t("skills.tabUser") : category === "project" ? t("skills.tabProject") : t("skills.tabBuiltin");
  const body = h(
    "div",
    {
      className: "hy-skills-modal",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": t("skills.title"),
      "data-handy-skills": "true"
    },
    h(
      "div",
      { className: "hy-skills-head" },
      h(
        "div",
        { className: "hy-skills-head-copy" },
        h("h2", { className: "hy-skills-title" }, t("skills.title")),
        h("div", { className: "hy-skills-subtitle" }, t("skills.subtitle"))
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
            onClick: () => void refresh()
          },
          t("skills.refresh")
        ),
        h(
          "button",
          {
            type: "button",
            className: "hy-btn hy-btn-sm",
            disabled: busy,
            onClick: openImportPane
          },
          t("skills.importZip")
        ),
        h(
          "button",
          {
            type: "button",
            className: "hy-btn hy-btn-sm hy-btn-primary-soft",
            disabled: busy,
            onClick: openNewPane
          },
          t("skills.new")
        ),
        h(
          "button",
          {
            type: "button",
            className: "hy-skills-close",
            title: t("skills.close"),
            "aria-label": t("skills.close"),
            disabled: busy,
            onClick: closeModal
          },
          "\xD7"
        )
      )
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
            onChange: (event) => setQuery(event.target.value)
          })
        ),
        h(
          "div",
          {
            className: "hy-skills-tabs",
            role: "tablist",
            "aria-label": t("skills.categoriesLabel")
          },
          CATEGORIES.map(
            (category) => h(
              "button",
              {
                key: category,
                type: "button",
                role: "tab",
                className: "hy-skills-tab",
                "aria-selected": activeCategory === category,
                "data-active": activeCategory === category ? "true" : "false",
                "data-category": category,
                onClick: () => switchCategory(category)
              },
              h("span", null, categoryLabel(category)),
              h("span", { className: "hy-skills-tab-count" }, String(counts[category]))
            )
          )
        ),
        h(
          "div",
          {
            className: "hy-skills-list",
            role: "listbox",
            "aria-label": t("skills.listLabel")
          },
          loading && skills.length === 0 ? h("div", { className: "hy-skills-placeholder" }, t("skills.loading")) : filtered.length === 0 ? h(
            "div",
            { className: "hy-skills-placeholder" },
            skills.length === 0 ? t("skills.empty") : counts[activeCategory] === 0 ? t("skills.emptyCategory") : t("skills.noMatch")
          ) : filtered.map((skill) => {
            const state2 = stateLabel(skill);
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
                onClick: () => selectSkill(skill)
              },
              h(
                "span",
                { className: "hy-skills-item-top" },
                h("span", { className: "hy-skills-item-name" }, skill.name),
                h(
                  "span",
                  {
                    className: "hy-skills-dot",
                    "data-state": state2,
                    "aria-hidden": "true"
                  }
                )
              ),
              h(
                "span",
                { className: "hy-skills-item-meta" },
                h(
                  "span",
                  { className: "hy-skills-source", "data-source": source },
                  t(`skills.source.${source}`)
                ),
                skill.shadowed ? h("span", { className: "hy-skills-shadowed" }, t("skills.shadowed")) : null,
                skill.valid ? null : h("span", { className: "hy-skills-invalid" }, t("skills.invalid"))
              ),
              skill.description !== "" ? h("span", { className: "hy-skills-item-desc" }, skill.description) : null
            );
          })
        )
      ),
      mode === "new" ? h(
        "div",
        { className: "hy-skills-detail" },
        h(
          "div",
          { className: "hy-skills-editor-pane" },
          h("h3", { className: "hy-skills-detail-title" }, t("skills.new")),
          h("p", { className: "hy-skills-new-hint" }, t("skills.newHint")),
          renderScopeSelect(
            newSkill.scope,
            (value) => setNewSkill({ ...newSkill, scope: value })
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
              onChange: (event) => setNewSkill({ ...newSkill, name: event.target.value })
            })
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
              onChange: (event) => setNewSkill({ ...newSkill, description: event.target.value })
            })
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
                }
              },
              t("skills.cancel")
            ),
            h(
              "button",
              {
                type: "button",
                className: "hy-btn hy-btn-sm hy-btn-primary-soft",
                disabled: busy,
                onClick: createSkill
              },
              busy ? t("skills.working") : t("skills.create")
            )
          )
        )
      ) : mode === "import" ? h(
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
              }
            },
            h("div", { className: "hy-skills-upload-title" }, t("skills.uploadTitle")),
            h("div", { className: "hy-skills-upload-hint" }, t("skills.uploadHint")),
            h(
              "button",
              {
                type: "button",
                className: "hy-btn hy-btn-sm hy-btn-primary-soft",
                disabled: busy || loading,
                onClick: () => fileRef.current?.click?.()
              },
              busy ? t("skills.uploading") : t("skills.chooseZip")
            ),
            h("input", {
              ref: fileRef,
              type: "file",
              className: "hy-skills-file",
              accept: ".zip,application/zip,application/x-zip-compressed",
              "aria-label": t("skills.chooseZip"),
              onChange: onZipPicked
            })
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
                }
              },
              t("skills.cancel")
            )
          )
        )
      ) : h(
        "div",
        { className: "hy-skills-detail" },
        selected === null ? h(
          "div",
          { className: "hy-skills-empty" },
          h(
            "div",
            { className: "hy-skills-empty-title" },
            skills.length === 0 ? t("skills.empty") : t("skills.emptyHint")
          )
        ) : h(
          "div",
          { className: "hy-skills-workspace" },
          h(
            "div",
            { className: "hy-skills-docs" },
            h(
              "div",
              {
                className: "hy-skills-docs-head",
                onContextMenu: (event) => openMenu(event, {
                  parent: "",
                  targetKind: "root",
                  targetPath: "",
                  targetName: ""
                })
              },
              h(
                "span",
                { className: "hy-skills-docs-title" },
                t("skills.docsTitle")
              )
            ),
            h(
              "div",
              {
                className: "hy-skills-doc-tree",
                role: "tree",
                "aria-label": t("skills.docsTitle"),
                onContextMenu: (event) => openMenu(event, {
                  parent: "",
                  targetKind: "root",
                  targetPath: "",
                  targetName: ""
                })
              },
              treeLoading ? h(
                "div",
                { className: "hy-skills-placeholder" },
                t("skills.loading")
              ) : treeInfo.entries.length === 0 ? h(
                "div",
                { className: "hy-skills-placeholder" },
                t("skills.noDocs")
              ) : visibleEntries.map(
                (item) => item.kind === "dir" ? h(
                  "button",
                  {
                    key: `dir:${item.path}`,
                    type: "button",
                    className: "hy-skills-doc is-dir",
                    role: "treeitem",
                    "data-kind": "dir",
                    "aria-expanded": collapsed.has(item.path) ? "false" : "true",
                    style: {
                      paddingLeft: `${8 + item.depth * 12}px`
                    },
                    title: item.path,
                    onClick: () => toggleDir(item.path),
                    onContextMenu: (event) => openMenu(event, {
                      parent: item.path,
                      targetKind: "dir",
                      targetPath: item.path,
                      targetName: item.name
                    })
                  },
                  h(
                    "span",
                    {
                      className: "hy-skills-doc-glyph",
                      "aria-hidden": "true"
                    },
                    collapsed.has(item.path) ? "\u25B8" : "\u25BE"
                  ),
                  h(
                    "span",
                    { className: "hy-skills-doc-name" },
                    item.name
                  )
                ) : h(
                  "button",
                  {
                    key: `file:${item.path}`,
                    type: "button",
                    className: "hy-skills-doc",
                    role: "treeitem",
                    "data-kind": "file",
                    "data-active": docPath === item.path ? "true" : "false",
                    "data-binary": item.binary || item.tooLarge ? "true" : "false",
                    style: {
                      paddingLeft: `${8 + item.depth * 12}px`
                    },
                    title: item.path,
                    onClick: () => void loadDoc(selected, item.path),
                    onContextMenu: (event) => openMenu(event, {
                      parent: directoryOf(item.path),
                      targetKind: isSkillFile(item.path) ? "skill" : "file",
                      targetPath: item.path,
                      targetName: item.name
                    })
                  },
                  h(
                    "span",
                    {
                      className: "hy-skills-doc-glyph",
                      "aria-hidden": "true"
                    },
                    "\xB7"
                  ),
                  h(
                    "span",
                    { className: "hy-skills-doc-name" },
                    item.name
                  )
                )
              )
            )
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
                  "data-source": sourceKey(selected)
                },
                t(`skills.source.${sourceKey(selected)}`)
              ),
              selected.writable ? h("span", { className: "hy-skills-rw" }, t("skills.editable")) : h("span", { className: "hy-skills-rw" }, t("skills.readOnly"))
            ),
            selected.valid ? null : h(
              "div",
              { className: "hy-skills-warning" },
              fmt(t, "skills.invalidDetail", {
                message: selected.error ?? ""
              })
            ),
            selected.description !== "" ? h(
              "p",
              { className: "hy-skills-description" },
              selected.description
            ) : null,
            selected.path !== null && selected.path !== void 0 ? h(
              "div",
              { className: "hy-skills-path", title: selected.path },
              selected.path
            ) : null,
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
                  title: docDirty ? t("skills.toggleDirty") : void 0,
                  onClick: () => toggleInvocation("model", !selected.modelInvocable)
                },
                t("skills.modelInvocable")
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
                  title: docDirty ? t("skills.toggleDirty") : void 0,
                  onClick: () => toggleInvocation("user", !selected.userInvocable)
                },
                t("skills.userInvocable")
              )
            ),
            h(
              "div",
              { className: "hy-skills-content-head" },
              h(
                "span",
                { className: "hy-skills-label" },
                docPath ?? t("skills.contentLabel")
              ),
              docDirty ? h(
                "span",
                { className: "hy-skills-dirty" },
                t("skills.dirty")
              ) : null
            ),
            docLoading ? h(
              "div",
              { className: "hy-skills-empty" },
              t("skills.loading")
            ) : docPath === null ? h(
              "div",
              { className: "hy-skills-readonly-hint" },
              t("skills.selectDocHint")
            ) : docInfo?.binary || docInfo?.tooLarge ? h(
              "div",
              { className: "hy-skills-warning" },
              docInfo?.tooLarge ? t("skills.docTooLarge") : t("skills.binaryHint")
            ) : h("textarea", {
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
              }
            }),
            selected.writable ? h(
              "div",
              {
                className: "hy-skills-actions hy-skills-editor-actions"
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
                  }
                },
                t("skills.revert")
              ),
              h(
                "button",
                {
                  type: "button",
                  className: "hy-btn hy-btn-sm hy-btn-primary-soft hy-skills-save",
                  disabled: busy || docLoading || !docEditable || !docDirty,
                  onClick: saveDoc
                },
                busy ? t("skills.working") : t("skills.save")
              ),
              docPath !== null && !isSkillFile(docPath) && docInfo !== null ? h(
                "button",
                {
                  type: "button",
                  className: "hy-btn hy-btn-sm hy-skills-delete hy-skills-delete-doc",
                  "data-confirm": confirmDocDelete ? "true" : "false",
                  disabled: busy || docLoading,
                  onClick: deleteDoc
                },
                confirmDocDelete ? t("skills.deleteDocConfirm") : t("skills.deleteDoc")
              ) : null,
              h(
                "button",
                {
                  type: "button",
                  className: "hy-btn hy-btn-sm hy-skills-delete hy-skills-delete-skill",
                  "data-confirm": confirmDelete ? "true" : "false",
                  disabled: busy,
                  onClick: deleteSkill
                },
                confirmDelete ? t("skills.deleteSkillConfirm") : t("skills.deleteSkill")
              )
            ) : h(
              "div",
              { className: "hy-skills-readonly-hint" },
              t("skills.readonlyHint")
            )
          )
        )
      )
    ),
    h(
      "div",
      { className: "hy-skills-foot" },
      error !== "" && creating === null ? h("span", { className: "hy-skills-error", role: "alert" }, error) : notice !== "" ? h("span", { className: "hy-skills-notice", role: "status" }, notice) : h(
        "span",
        { className: "hy-skills-foot-hint" },
        t("skills.footHint")
      ),
      h(
        "span",
        { className: "hy-skills-count" },
        fmt(t, "skills.count", { n: filtered.length })
      )
    )
  );
  const menuEl = menu === null ? null : h(
    "div",
    {
      className: "hy-skills-menu",
      role: "menu",
      "data-handy-skills-menu": "true",
      style: { left: `${menu.x}px`, top: `${menu.y}px` }
    },
    h(
      "div",
      { className: "hy-skills-menu-title", title: menu.targetPath || void 0 },
      menu.targetKind === "root" ? t("skills.contextRoot") : menu.targetPath
    ),
    menuItemsFor(menu).map(
      (item) => h(
        "button",
        {
          key: item.key,
          type: "button",
          role: "menuitem",
          className: "hy-skills-menu-item",
          "data-danger": item.danger ? "true" : "false",
          "data-action": item.key,
          onClick: item.run
        },
        item.label
      )
    )
  );
  const promptEl = creating === null ? null : h(
    "div",
    {
      className: "hy-skills-prompt-backdrop",
      onMouseDown: (event) => {
        if (event.target === event.currentTarget) cancelCreating();
      }
    },
    h(
      "div",
      {
        className: "hy-skills-prompt",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": creating.kind === "dir" ? t("skills.newDir") : t("skills.newDoc")
      },
      h(
        "div",
        { className: "hy-skills-prompt-title" },
        creating.kind === "dir" ? t("skills.newDir") : t("skills.newDoc")
      ),
      h(
        "div",
        { className: "hy-skills-prompt-loc" },
        fmt(t, "skills.creatingIn", {
          path: creating.parent === "" ? t("skills.contextRoot") : `${creating.parent}/`
        })
      ),
      h("input", {
        className: "hy-skills-input hy-skills-prompt-input",
        type: "text",
        autoFocus: true,
        value: creating.name,
        placeholder: creating.kind === "dir" ? t("skills.dirNamePlaceholder") : t("skills.docNamePlaceholder"),
        "aria-label": creating.kind === "dir" ? t("skills.dirNameLabel") : t("skills.docNameLabel"),
        spellCheck: false,
        onChange: (event) => setCreating({ ...creating, name: event.target.value }),
        onKeyDown: (event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            confirmCreating();
          } else if (event.key === "Escape") {
            event.preventDefault();
            cancelCreating();
          }
        }
      }),
      error !== "" ? h(
        "div",
        { className: "hy-skills-prompt-error", role: "alert" },
        error
      ) : null,
      h(
        "div",
        { className: "hy-skills-prompt-actions" },
        h(
          "button",
          {
            type: "button",
            className: "hy-btn hy-btn-sm",
            disabled: busy,
            onClick: cancelCreating
          },
          t("skills.cancel")
        ),
        h(
          "button",
          {
            type: "button",
            className: "hy-btn hy-btn-sm hy-btn-primary-soft",
            disabled: busy,
            onClick: confirmCreating
          },
          busy ? t("skills.working") : t("skills.create")
        )
      )
    )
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
          }
        },
        body,
        menuEl,
        promptEl
      ),
      document.body
    )
  );
}

// src/key-info.js
function keyInfoPresets(t) {
  return [
    {
      key: "target",
      label: t("keyInfo.presetTarget"),
      seed: { name: t("keyInfo.presetTarget") }
    },
    {
      key: "ssh",
      label: t("keyInfo.presetSsh"),
      seed: { name: t("keyInfo.presetSsh") }
    },
    {
      key: "web",
      label: t("keyInfo.presetWeb"),
      seed: { name: t("keyInfo.presetWeb") }
    },
    {
      key: "db",
      label: t("keyInfo.presetDb"),
      seed: { name: t("keyInfo.presetDb") }
    }
  ];
}
function buildKeyInjection(items, t) {
  const lines = [t("keyInfo.injectPreamble")];
  for (const item of items) {
    const name2 = item.name.trim() === "" ? t("keyInfo.untitled") : item.name.trim();
    const value = item.value.trim();
    if (value === "") continue;
    lines.push(fmt(t, "keyInfo.injectItem", { name: name2, value }));
    if (item.note.trim() !== "") {
      lines.push(fmt(t, "keyInfo.injectNote", { note: item.note.trim() }));
    }
  }
  return lines.join("\n");
}

// src/prompt-templates.js
function TemplateGlyph() {
  return h(
    "svg",
    {
      width: 15,
      height: 15,
      viewBox: "0 0 16 16",
      fill: "none",
      "aria-hidden": "true"
    },
    h("path", {
      d: "M7.2 1.8 8.6 5.4l3.6 1.4-3.6 1.4-1.4 3.6-1.4-3.6L2.2 6.8l3.6-1.4L7.2 1.8Z",
      stroke: "currentColor",
      strokeWidth: 1.15,
      strokeLinejoin: "round"
    }),
    h("path", {
      d: "m12.4 9.8.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7.7-1.9Z",
      fill: "currentColor"
    })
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
      "aria-hidden": "true"
    },
    h("path", {
      d: "m4 6.2 4 4 4-4",
      stroke: "currentColor",
      strokeWidth: 1.5,
      strokeLinecap: "round",
      strokeLinejoin: "round"
    })
  );
}
function PromptTemplatesButton({
  sessionId,
  variant = "header",
  handyActions,
  t
}) {
  const appState = useHandy();
  const templates = Array.isArray(appState.promptTemplates) ? appState.promptTemplates : [];
  const keyItems = Array.isArray(appState.keyInfo?.[sessionId]?.items) ? appState.keyInfo[sessionId].items : [];
  const canSendDirect = variant === "header";
  const [open, setOpen] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState(null);
  const [selectedKeyId, setSelectedKeyId] = useState(null);
  const [mode, setMode] = useState("view");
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
    [templates, selectedTemplateId]
  );
  const selectedKey = useMemo(
    () => keyItems.find((item) => item.id === selectedKeyId) ?? null,
    [keyItems, selectedKeyId]
  );
  const tweaked = selectedTemplate !== null && mode === "view" && draftContent !== selectedTemplate.content;
  const filtered = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    if (needle === "") return templates;
    return templates.filter(
      (item) => item.title.toLocaleLowerCase().includes(needle) || item.content.toLocaleLowerCase().includes(needle)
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
  const openModal2 = () => {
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
    else openModal2();
  };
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
  useEffect(() => {
    if (!open) return void 0;
    const onKeyDown = (event) => {
      if (event.key !== "Escape" || event.isComposing) return;
      event.preventDefault();
      event.stopPropagation();
      close();
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, [open]);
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
      if (next !== void 0) {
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
      editing ? { id: selectedTemplate.id, title, content } : { title, content }
    );
    if (saved === null || saved === void 0) {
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
      content: draftContent
    });
    if (saved === null || saved === void 0) {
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
      draftContent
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
        draftContent
      );
      if (sent === true) close();
    } catch (failure) {
      setError(
        fmt(t, "templates.sendFailed", {
          message: failure instanceof Error ? failure.message : String(failure)
        })
      );
    } finally {
      setBusy(null);
    }
  };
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
      handyActions?.say?.("keyInfo.noItems", void 0, "error");
      return;
    }
    setBusy(`key:${item.id}`);
    try {
      await handyActions?.sendKeyInfo?.(
        sessionId,
        buildKeyInjection([item], t)
      );
    } finally {
      setBusy(null);
    }
  };
  const injectAllKeys = async () => {
    if (busy !== null) return;
    const ready = keyItems.filter((item) => item.value.trim() !== "");
    if (ready.length === 0) {
      handyActions?.say?.("keyInfo.noItems", void 0, "error");
      return;
    }
    setBusy("keys:all");
    try {
      await handyActions?.sendKeyInfo?.(
        sessionId,
        buildKeyInjection(ready, t)
      );
    } finally {
      setBusy(null);
    }
  };
  const count = templates.length;
  const trigger = h(
    "button",
    {
      type: "button",
      className: variant === "hero" ? "hy-tpl-trigger hy-tpl-hero-trigger" : "hy-tpl-trigger hy-tpl-header-trigger",
      title: t("templates.button"),
      "aria-label": t("templates.button"),
      "aria-haspopup": "dialog",
      "aria-expanded": open,
      "data-handy-templates-trigger": variant,
      onClick: toggleOpen
    },
    h("span", { className: "hy-tpl-trigger-icon" }, h(TemplateGlyph)),
    variant === "hero" ? h("span", { className: "hy-tpl-trigger-label" }, t("templates.button")) : null,
    variant === "hero" ? h("span", { className: "hy-tpl-trigger-chevron" }, h(ChevronGlyph)) : count > 0 ? h("span", { className: "hy-tpl-trigger-dot" }, String(count)) : null
  );
  if (!open || typeof document === "undefined") {
    return h(
      "span",
      { className: "hy-tpl-anchor", style: { display: "contents" } },
      trigger
    );
  }
  const readyKeyCount = keyItems.filter((item) => item.value.trim() !== "").length;
  const busyAny = busy !== null;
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
        onChange: (event) => setQuery(event.target.value)
      })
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
          t("templates.groupTemplates")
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
            onClick: startCreate
          },
          "\uFF0B"
        )
      ),
      templates.length === 0 ? h(
        "div",
        { className: "hy-tpl-left-empty" },
        t("templates.leftEmptyTemplates")
      ) : filtered.length === 0 ? h("div", { className: "hy-tpl-left-empty" }, t("templates.noMatch")) : h(
        "div",
        {
          className: "hy-tpl-name-list",
          role: "listbox",
          "aria-label": t("templates.groupTemplates")
        },
        filtered.map(
          (item) => h(
            "button",
            {
              key: item.id,
              type: "button",
              role: "option",
              className: "hy-tpl-name-item",
              "data-template-id": item.id,
              "aria-selected": item.id === selectedTemplateId,
              "data-active": item.id === selectedTemplateId ? "true" : "false",
              title: item.title,
              onClick: () => showTemplate(item)
            },
            h("span", { className: "hy-tpl-name-text" }, item.title)
          )
        )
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
            onClick: () => addKeyItem({})
          },
          "\uFF0B"
        )
      ),
      keyItems.length === 0 ? h(
        "div",
        { className: "hy-tpl-left-empty" },
        t("templates.keyEmptyShort")
      ) : h(
        "div",
        {
          className: "hy-tpl-name-list",
          role: "listbox",
          "aria-label": t("keyInfo.title")
        },
        keyItems.map(
          (item) => h(
            "button",
            {
              key: item.id,
              type: "button",
              role: "option",
              className: "hy-tpl-name-item hy-key-name-item",
              "data-key-id": item.id,
              "aria-selected": item.id === selectedKeyId,
              "data-active": item.id === selectedKeyId ? "true" : "false",
              title: item.name.trim() === "" ? t("keyInfo.untitled") : item.name,
              onClick: () => chooseKey(item)
            },
            h(
              "span",
              { className: "hy-tpl-name-text" },
              item.name.trim() === "" ? t("keyInfo.untitled") : item.name
            )
          )
        )
      )
    )
  );
  const renderTemplateForm = (isEdit) => h(
    "div",
    { className: "hy-tpl-detail" },
    h(
      "div",
      { className: "hy-tpl-detail-head" },
      h(
        "div",
        { className: "hy-tpl-detail-title" },
        isEdit ? t("templates.editOriginal") : t("templates.new")
      )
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
          }
        })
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
          }
        })
      ),
      error !== "" ? h("div", { className: "hy-tpl-error", role: "alert" }, error) : null,
      h(
        "div",
        { className: "hy-tpl-form-foot" },
        isEdit ? h(
          "button",
          {
            type: "button",
            className: "hy-tpl-btn hy-tpl-btn-danger hy-tpl-delete-original",
            "data-confirm": confirmDeleteTpl ? "true" : "false",
            disabled: busyAny,
            onClick: deleteOriginal
          },
          confirmDeleteTpl ? t("templates.deleteConfirm") : t("templates.delete")
        ) : h("span"),
        h(
          "div",
          { className: "hy-tpl-form-actions" },
          h(
            "button",
            {
              type: "button",
              className: "hy-tpl-btn",
              disabled: busyAny,
              onClick: cancelForm
            },
            t("templates.cancel")
          ),
          h(
            "button",
            {
              type: "button",
              className: "hy-tpl-btn hy-tpl-btn-primary hy-tpl-save-original",
              disabled: busyAny,
              onClick: saveForm
            },
            t("templates.save")
          )
        )
      )
    )
  );
  const renderTemplateView = () => h(
    "div",
    { className: "hy-tpl-detail" },
    h(
      "div",
      { className: "hy-tpl-detail-head" },
      h(
        "div",
        { className: "hy-tpl-detail-title", title: selectedTemplate.title },
        selectedTemplate.title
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
            onClick: startEditOriginal
          },
          t("templates.editOriginal")
        ),
        h(
          "button",
          {
            type: "button",
            className: "hy-tpl-link hy-tpl-link-danger hy-tpl-delete-original",
            "data-confirm": confirmDeleteTpl ? "true" : "false",
            disabled: busyAny,
            onClick: deleteOriginal
          },
          confirmDeleteTpl ? t("templates.deleteConfirm") : t("templates.delete")
        )
      )
    ),
    h(
      "div",
      { className: "hy-tpl-work-head" },
      h(
        "span",
        { className: "hy-tpl-label" },
        t("templates.tweakLabel")
      ),
      tweaked ? h(
        "span",
        { className: "hy-tpl-badge-tweaked" },
        t("templates.tweakedBadge")
      ) : null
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
      }
    }),
    h(
      "div",
      { className: "hy-tpl-tweak-hint" },
      tweaked ? t("templates.tweakHint") : t("templates.originalHint")
    ),
    saveAsOpen ? h(
      "div",
      { className: "hy-tpl-saveas" },
      h(
        "div",
        { className: "hy-tpl-saveas-hint" },
        t("templates.saveAsNewHint")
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
          }
        }),
        h(
          "button",
          {
            type: "button",
            className: "hy-tpl-btn hy-tpl-saveas-cancel",
            disabled: busyAny,
            onClick: cancelSaveAs
          },
          t("templates.cancel")
        ),
        h(
          "button",
          {
            type: "button",
            className: "hy-tpl-btn hy-tpl-btn-primary hy-tpl-saveas-confirm",
            disabled: busyAny,
            onClick: saveAsNew
          },
          t("templates.saveAsConfirm")
        )
      )
    ) : null,
    error !== "" ? h("div", { className: "hy-tpl-error", role: "alert" }, error) : null,
    h(
      "div",
      { className: "hy-tpl-detail-foot" },
      h(
        "div",
        { className: "hy-tpl-detail-foot-left" },
        tweaked ? h(
          "button",
          {
            type: "button",
            className: "hy-tpl-btn hy-tpl-restore-original",
            disabled: busyAny,
            onClick: restoreOriginal
          },
          t("templates.restoreOriginal")
        ) : null,
        h(
          "button",
          {
            type: "button",
            className: "hy-tpl-btn hy-tpl-saveas-open",
            "aria-expanded": saveAsOpen,
            disabled: busyAny,
            onClick: saveAsOpen ? cancelSaveAs : openSaveAs
          },
          t("templates.saveAsNew")
        )
      ),
      h(
        "div",
        { className: "hy-tpl-detail-foot-right" },
        h(
          "button",
          {
            type: "button",
            className: canSendDirect ? "hy-tpl-btn hy-tpl-fill-btn" : "hy-tpl-btn hy-tpl-btn-primary hy-tpl-fill-btn",
            disabled: busyAny,
            title: t("templates.fillHint"),
            onClick: fillFromDraft
          },
          t("templates.fill")
        ),
        canSendDirect ? h(
          "button",
          {
            type: "button",
            className: "hy-tpl-btn hy-tpl-btn-primary hy-tpl-send-btn",
            disabled: busyAny,
            title: t("templates.sendHint"),
            onClick: () => void sendFromDraft()
          },
          busy === "send" ? t("templates.sending") : t("templates.send")
        ) : null
      )
    ),
    h(
      "div",
      { className: "hy-tpl-view-foot-hint" },
      canSendDirect ? t("templates.hintHeader") : t("templates.hintHero")
    )
  );
  const renderKeyEditor = () => h(
    "div",
    { className: "hy-tpl-detail hy-tpl-key-panel" },
    h(
      "div",
      { className: "hy-tpl-detail-head" },
      h(
        "div",
        { className: "hy-tpl-detail-title" },
        selectedKey.name.trim() === "" ? t("keyInfo.untitled") : selectedKey.name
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
            onClick: () => handyActions?.copy?.(selectedKey.value)
          },
          t("keyInfo.copy")
        ),
        h(
          "button",
          {
            type: "button",
            className: "hy-tpl-link hy-tpl-link-danger hy-key-remove",
            "data-confirm": confirmDeleteKey === selectedKey.id ? "true" : "false",
            disabled: busyAny,
            onClick: () => removeKey(selectedKey)
          },
          confirmDeleteKey === selectedKey.id ? t("templates.keyDeleteConfirm") : t("keyInfo.remove")
        )
      )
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
          onChange: (event) => updateKey(selectedKey, { name: event.target.value })
        })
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
          onChange: (event) => updateKey(selectedKey, { value: event.target.value })
        })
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
          onChange: (event) => updateKey(selectedKey, { note: event.target.value })
        })
      )
    ),
    h(
      "div",
      { className: "hy-tpl-key-presets" },
      h(
        "span",
        { className: "hy-tpl-label" },
        t("templates.keyPresetsLabel")
      ),
      h(
        "div",
        { className: "hy-tpl-key-preset-row" },
        keyInfoPresets(t).map(
          (preset) => h(
            "button",
            {
              key: preset.key,
              type: "button",
              className: "hy-tpl-key-preset",
              disabled: busyAny,
              onClick: () => addKeyItem(preset.seed)
            },
            preset.label
          )
        )
      )
    ),
    h(
      "div",
      { className: "hy-tpl-key-hint" },
      canSendDirect ? t("templates.keyInjectHint") : t("templates.keyHeroHint")
    ),
    h(
      "div",
      { className: "hy-tpl-detail-foot" },
      h(
        "div",
        { className: "hy-tpl-detail-foot-right hy-tpl-key-foot-right" },
        canSendDirect ? h(
          "button",
          {
            type: "button",
            className: "hy-tpl-btn hy-tpl-btn-primary hy-key-inject-one",
            disabled: busyAny || selectedKey.value.trim() === "",
            title: t("keyInfo.injectOne"),
            onClick: () => void injectKeyItem(selectedKey)
          },
          busy === `key:${selectedKey.id}` ? t("keyInfo.injecting") : t("keyInfo.injectOne")
        ) : null,
        canSendDirect ? h(
          "button",
          {
            type: "button",
            className: "hy-tpl-btn hy-key-inject-all",
            disabled: busyAny || readyKeyCount === 0,
            onClick: () => void injectAllKeys()
          },
          busy === "keys:all" ? t("keyInfo.injecting") : fmt(t, "templates.keyInjectAllCount", { n: readyKeyCount })
        ) : null
      )
    )
  );
  const renderEmptyRight = () => h(
    "div",
    { className: "hy-tpl-empty-center" },
    h(
      "div",
      { className: "hy-tpl-empty-title" },
      t("templates.emptyCenterTitle")
    ),
    h("div", { className: "hy-tpl-empty-hint" }, t("templates.emptyCenterHint")),
    error !== "" ? h("div", { className: "hy-tpl-error", role: "alert" }, error) : null,
    h(
      "button",
      {
        type: "button",
        className: "hy-tpl-btn hy-tpl-btn-primary hy-tpl-empty-new",
        onClick: startCreate
      },
      t("templates.new")
    )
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
      }
    },
    h(
      "div",
      {
        className: "hy-tpl-modal",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": t("templates.button"),
        "data-handy-templates": "true",
        "data-variant": variant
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
            fmt(t, "templates.count", { n: count })
          )
        ),
        h(
          "button",
          {
            type: "button",
            className: "hy-tpl-modal-close",
            title: t("templates.close"),
            "aria-label": t("templates.close"),
            onClick: close
          },
          "\xD7"
        )
      ),
      h(
        "div",
        { className: "hy-tpl-modal-body" },
        leftColumn,
        h("div", { className: "hy-tpl-right" }, rightPane)
      )
    )
  );
  return h(
    "span",
    { className: "hy-tpl-anchor", style: { display: "contents" } },
    trigger,
    createPortal(modal, document.body)
  );
}

// src/terminal-runner.js
var TerminalActionError = class extends Error {
  constructor(key, vars, cause) {
    super(key, cause === void 0 ? void 0 : { cause });
    this.name = "TerminalActionError";
    this.i18nKey = key;
    this.i18nVars = vars;
  }
};
function shellFamilyForLang(lang) {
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
      return void 0;
  }
}
function shellKindOf(shell) {
  const raw = typeof shell?.name === "string" && shell.name !== "" ? shell.name : String(shell?.path ?? "").split(/[\\/]/).pop() ?? "";
  return raw.toLowerCase().replace(/\.exe$/u, "");
}
function pickShellForLang(lang, shells) {
  const family = shellFamilyForLang(lang);
  if (family === void 0) return void 0;
  const list = Array.isArray(shells) ? shells : [];
  const byKind = (kind) => list.find((shell) => shellKindOf(shell) === kind);
  if (family === "powershell") return byKind("powershell") ?? byKind("pwsh");
  if (family === "pwsh") return byKind("pwsh") ?? byKind("powershell");
  if (family === "cmd") return byKind("cmd");
  if (family === "bash") {
    const gitBash = list.find(
      (shell) => shellKindOf(shell) === "bash" && /git/iu.test(String(shell.path ?? ""))
    ) ?? list.find((shell) => /git-?bash/iu.test(shellKindOf(shell)));
    if (gitBash !== void 0) return gitBash;
    const plain = byKind("bash");
    if (plain === void 0) return void 0;
    const plainPath = String(plain.path ?? "");
    if (/^[A-Za-z]:[\\/]/u.test(plainPath) || plainPath.startsWith("\\\\")) return void 0;
    return plain;
  }
  return void 0;
}
function missingShellKeyForLang(lang) {
  const family = shellFamilyForLang(lang);
  if (family === "bash") return "terminal.bashMissing";
  if (family === "cmd") return "terminal.cmdMissing";
  return "terminal.powershellMissing";
}
function safeGet(ctx, name2) {
  try {
    const value = ctx?.get?.(name2);
    if (value !== void 0 && value !== null) return value;
  } catch {
  }
  try {
    return ctx?.[name2];
  } catch {
    return void 0;
  }
}
function resolveSessionDirectory(ctx, sessionId) {
  try {
    const sessions = safeGet(ctx, "sessions");
    const state2 = sessions?.list?.getSnapshot?.();
    if (state2 === void 0 || state2 === null) return void 0;
    const projected = state2.projectionsBySession?.[sessionId]?.values?.workingDirectory;
    if (typeof projected === "string" && projected !== "") return projected;
    const row = state2.byId?.[sessionId];
    const legacy = row?.projectionValues?.workingDirectory;
    if (typeof legacy === "string" && legacy !== "") return legacy;
    if (typeof row?.cwd === "string" && row.cwd !== "") return row.cwd;
  } catch {
  }
  return void 0;
}
function isAbsoluteWorkspacePath(value) {
  return typeof value === "string" && (value.startsWith("/") || /^[A-Za-z]:[\\/]/u.test(value) || value.startsWith("\\\\"));
}
function resolveEntryPath(cwd, entryPath) {
  if (typeof entryPath !== "string" || entryPath === "") return void 0;
  if (isAbsoluteWorkspacePath(entryPath)) return entryPath;
  if (typeof cwd !== "string" || cwd === "") return void 0;
  const windowsSpelling = /^[A-Za-z]:/u.test(cwd) || cwd.startsWith("\\\\");
  const separator = windowsSpelling || cwd.includes("\\") ? "\\" : "/";
  const base = cwd.replace(/[/\\]+$/u, "");
  const relative = entryPath.replace(/^(?:\.?[\\/])+/u, "");
  return `${base}${separator}${relative}`;
}
function directoryOfPath(absolutePath) {
  const trimmed = String(absolutePath ?? "").replace(/[/\\]+$/u, "");
  if (trimmed === "") return void 0;
  const cut = Math.max(trimmed.lastIndexOf("/"), trimmed.lastIndexOf("\\"));
  if (cut < 0) return void 0;
  if (cut === 0) return trimmed.slice(0, 1);
  const directory = trimmed.slice(0, cut);
  if (/^[A-Za-z]:$/u.test(directory)) return `${directory}${trimmed[cut]}`;
  return directory;
}
function toPosixPath(value) {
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
function normalizeDirectoryForKind(kind, directory) {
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
function cdCommandForKind(kind, directory) {
  const normalized = normalizeDirectoryForKind(kind, directory);
  if (kind === "cmd") return `cd /d "${normalized}"\r`;
  if (kind === "powershell" || kind === "pwsh") {
    return `Set-Location -LiteralPath '${String(normalized).replace(/'/gu, "''")}'\r`;
  }
  return `cd -- ${shellQuotePosix(normalized)}\r`;
}
function prepareCommandInput(kind, code) {
  const source = String(code ?? "").replace(/\r\n?/gu, "\n").replace(/\n+$/u, "");
  if (source.trim() === "") return { ok: false, errorKey: "terminal.empty" };
  if (!source.includes("\n")) return { ok: true, data: source };
  if (kind === "cmd") return { ok: false, errorKey: "terminal.multilineCmd" };
  if (kind === "bash" || kind === "sh" || kind === "zsh" || kind === "fish") {
    return { ok: true, data: `\x1B[200~${source}\x1B[201~` };
  }
  if (kind === "powershell" || kind === "pwsh") {
    return { ok: true, data: source.split("\n").join("`\r") };
  }
  return { ok: true, data: source };
}
function sleep(ms) {
  return new Promise((resolve) => globalThis.setTimeout(resolve, ms));
}
function waitForWritable(view, timeoutMs = 15e3) {
  return new Promise((resolve, reject) => {
    let settled = false;
    let unsubscribe = () => {
    };
    const finish = (error) => {
      if (settled) return;
      settled = true;
      globalThis.clearTimeout(timer);
      try {
        unsubscribe();
      } catch {
      }
      if (error !== void 0) reject(error);
      else resolve();
    };
    const check = () => {
      let state2;
      try {
        state2 = view.state.getSnapshot();
      } catch (error) {
        finish(error);
        return;
      }
      if (state2.writable === true && state2.info !== void 0) {
        finish();
        return;
      }
      if (state2.phase === "failed" || state2.phase === "closed" || state2.phase === "closing") {
        finish(
          new TerminalActionError("terminal.openFailed", {
            message: state2.error ?? state2.phase
          })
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
    }
    check();
  });
}
function openTerminalTab(ctx, sessionId, shellPath) {
  const sidebarRight = safeGet(ctx, "sidebarRight");
  if (sidebarRight === void 0 || typeof sidebarRight.openTabIn !== "function" || typeof sidebarRight.tabsIn !== "function")
    throw new TerminalActionError("terminal.noSidebar");
  const before = new Set((sidebarRight.tabsIn(sessionId) ?? []).map((tab) => tab.id));
  try {
    sidebarRight.openTabIn(
      sessionId,
      "terminal",
      shellPath === void 0 ? {} : { params: { shellPath } }
    );
  } catch (error) {
    throw new TerminalActionError(
      "terminal.openFailed",
      { message: error?.message ?? String(error) },
      error
    );
  }
  const opened = (sidebarRight.tabsIn(sessionId) ?? []).find(
    (tab) => tab.kind === "terminal" && !before.has(tab.id)
  );
  if (opened === void 0) throw new TerminalActionError("terminal.noSidebar");
  return opened;
}
function viewForOpenedTab(ctx, sessionId, opened, shellPath) {
  const webTerminals = safeGet(ctx, "webTerminals");
  const sidebarRight = safeGet(ctx, "sidebarRight");
  if (webTerminals === void 0 || typeof webTerminals.view !== "function")
    throw new TerminalActionError("terminal.unavailable");
  let contentId = opened.contentId;
  let effectiveShell = shellPath;
  try {
    const navigation = sidebarRight?.tabDomain?.occurrence?.(sessionId, { id: opened.id })?.navigation?.getSnapshot?.();
    if (typeof navigation?.address === "string" && navigation.address !== "")
      contentId = navigation.address;
    if (navigation?.params !== void 0 && "shellPath" in navigation.params)
      effectiveShell = navigation.params.shellPath;
  } catch {
  }
  return webTerminals.view(sessionId, opened.id, contentId, void 0, effectiveShell);
}
async function launchShells(ctx, sessionId) {
  const webTerminals = safeGet(ctx, "webTerminals");
  if (webTerminals === void 0 || typeof webTerminals.launchShells !== "function" || typeof webTerminals.view !== "function")
    throw new TerminalActionError("terminal.unavailable");
  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), 12e3);
  try {
    const result = await webTerminals.launchShells(sessionId, controller.signal);
    return Array.isArray(result?.shells) ? result : { shells: [], selectedShell: void 0 };
  } catch (error) {
    throw new TerminalActionError(
      "terminal.openFailed",
      { message: error?.message ?? String(error) },
      error
    );
  } finally {
    globalThis.clearTimeout(timer);
  }
}
async function runCodeInTerminal(ctx, { sessionId, lang, code, directory, settleMs = 220, cdSettleMs = 200 }) {
  const family = shellFamilyForLang(lang);
  if (family === void 0)
    throw new TerminalActionError("terminal.unsupportedLang", { lang: String(lang ?? "") });
  const launched = await launchShells(ctx, sessionId);
  const shell = pickShellForLang(lang, launched.shells);
  if (shell === void 0) throw new TerminalActionError(missingShellKeyForLang(lang));
  const kind = shellKindOf(shell);
  const prepared = prepareCommandInput(kind, code);
  if (!prepared.ok) throw new TerminalActionError(prepared.errorKey);
  const opened = openTerminalTab(ctx, sessionId, shell.path);
  const view = viewForOpenedTab(ctx, sessionId, opened, shell.path);
  await waitForWritable(view);
  if (settleMs > 0) await sleep(settleMs);
  const targetDirectory = typeof directory === "string" && directory !== "" ? directory : void 0;
  if (targetDirectory !== void 0) {
    view.write(cdCommandForKind(kind, targetDirectory));
    if (cdSettleMs > 0) await sleep(cdSettleMs);
  }
  try {
    view.write(prepared.data);
  } catch (error) {
    throw new TerminalActionError(
      "terminal.openFailed",
      { message: error?.message ?? String(error) },
      error
    );
  }
  return { tabId: opened.id, shell, family, directory: targetDirectory };
}
async function openTerminalHere(ctx, { sessionId, directory, settleMs = 220 }) {
  if (typeof directory !== "string" || directory === "")
    throw new TerminalActionError("terminal.noWorkspace");
  const launched = await launchShells(ctx, sessionId);
  const shell = launched.shells.find((candidate) => candidate.path === launched.selectedShell) ?? launched.shells[0];
  if (shell === void 0) throw new TerminalActionError("terminal.noShells");
  const kind = shellKindOf(shell);
  const opened = openTerminalTab(ctx, sessionId, shell.path);
  const view = viewForOpenedTab(ctx, sessionId, opened, shell.path);
  await waitForWritable(view);
  if (settleMs > 0) await sleep(settleMs);
  view.write(cdCommandForKind(kind, directory));
  return { tabId: opened.id, shell };
}
function reportTerminalError(actions, error) {
  if (error !== null && typeof error === "object" && typeof error.i18nKey === "string") {
    actions?.say?.(error.i18nKey, error.i18nVars, "error");
    return;
  }
  actions?.say?.(
    "terminal.openFailed",
    { message: error?.message ?? String(error) },
    "error"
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
      "aria-hidden": "true"
    },
    h("rect", {
      x: 1.8,
      y: 2.8,
      width: 12.4,
      height: 10.4,
      rx: 2,
      stroke: "currentColor",
      strokeWidth: 1.2
    }),
    h("path", {
      d: "M4.5 6.2 6.8 8 4.5 9.8M8 10h3.2",
      stroke: "currentColor",
      strokeWidth: 1.2,
      strokeLinecap: "round",
      strokeLinejoin: "round"
    })
  );
}
function installTerminalActions(ctx, actions, t) {
  try {
    ctx.effect(
      () => ctx.slots.inject(
        "contextMenu.icon",
        () => ctx.slots.register(
          { name: "contextMenu.icon", key: "handy.terminal" },
          TerminalMenuIcon
        )
      ),
      "dsh-handy: terminal menu icon"
    );
  } catch {
  }
  ctx.inject(["contextMenus"], (menuCtx) => {
    menuCtx.effect(() => {
      const contextMenus = menuCtx.get("contextMenus");
      if (typeof contextMenus?.register !== "function") return () => {
      };
      const register = (target) => contextMenus.register({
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
                  if (absolutePath === void 0) {
                    actions.say("terminal.noWorkspace", void 0, "error");
                    return;
                  }
                  const directory = target === "file" ? directoryOfPath(absolutePath) : absolutePath;
                  if (directory === void 0) {
                    actions.say("terminal.noWorkspace", void 0, "error");
                    return;
                  }
                  await openTerminalHere(ctx, { sessionId, directory });
                } catch (error) {
                  reportTerminalError(actions, error);
                }
              }
            }
          ];
        }
      });
      const disposers = [register("directory"), register("file")];
      return () => {
        for (const dispose of disposers) {
          try {
            dispose?.();
          } catch {
          }
        }
      };
    }, "dsh-handy: open in terminal menu items");
  });
}

// src/markdown-runner.js
var HANDY_MARKDOWN_ID = "dsh-handy.markdown";
var FRONTMATTER = /^\uFEFF?---[ \t]*\r?\n(?:([\s\S]*?)\r?\n)??(?:---|\.\.\.)[ \t]*(?:\r?\n|$)/u;
function splitFrontmatter(text) {
  const match = FRONTMATTER.exec(String(text ?? ""));
  if (match === null) return void 0;
  return { source: match[1] ?? "", body: String(text).slice(match[0].length) };
}
function isAbsolutePath(value) {
  return value.startsWith("/") || /^[a-z]:[/\\]/iu.test(value) || value.startsWith("\\\\");
}
function pathPartsOf(value) {
  const trimmed = value.replace(/[/\\]+$/u, "");
  if (trimmed === "") return { directory: "", name: value };
  const cut = Math.max(trimmed.lastIndexOf("/"), trimmed.lastIndexOf("\\")) + 1;
  return { directory: trimmed.slice(0, cut), name: trimmed.slice(cut) };
}
function localImageUrl(base, documentPath, destination) {
  const suffix = destination.search(/[?#]/u);
  let path;
  try {
    path = decodeURIComponent(suffix === -1 ? destination : destination.slice(0, suffix));
  } catch {
    return void 0;
  }
  if (path.length === 0) return void 0;
  const windowsDrive = /^[a-z]:[/\\]/iu.test(path);
  if (!windowsDrive && /^[a-z][a-z\d+.-]*:/iu.test(path)) return void 0;
  if (!isAbsolutePath(path)) {
    if (documentPath === void 0) return void 0;
    path = pathPartsOf(documentPath).directory + path;
  }
  if (!/^https?:/u.test(base) && !base.startsWith("dsh-app://app/") || !isAbsolutePath(path) || /^[/\\]{2}/u.test(path) || /[\u0000-\u001f\u007f]/u.test(path))
    return void 0;
  try {
    return new URL(`api/file?path=${encodeURIComponent(path)}`, base).href;
  } catch {
    return void 0;
  }
}
function PlayGlyph() {
  return h(
    "svg",
    {
      width: 14,
      height: 14,
      viewBox: "0 0 16 16",
      fill: "none",
      "aria-hidden": "true"
    },
    h("path", {
      d: "M5.2 3.6v8.8a.6.6 0 0 0 .92.5l6.7-4.4a.6.6 0 0 0 0-1l-6.7-4.4a.6.6 0 0 0-.92.5Z",
      stroke: "currentColor",
      strokeWidth: 1.25,
      strokeLinejoin: "round"
    })
  );
}
function RunCodeButton({ lang, code, sessionId, runtime, directory }) {
  const { t, ctx, actions } = runtime;
  const [busy, setBusy] = useState(false);
  const run = async (event) => {
    event?.preventDefault?.();
    event?.stopPropagation?.();
    if (busy) return;
    setBusy(true);
    try {
      await runCodeInTerminal(ctx, { sessionId, lang, code, directory });
    } catch (error) {
      reportTerminalError(actions, error);
    } finally {
      setBusy(false);
    }
  };
  const NativeIcon = primitives.IconPlayOutlineRegular;
  const glyph = typeof NativeIcon === "function" ? h(NativeIcon, { size: 14 }) : h(PlayGlyph);
  const label = t(busy ? "terminal.running" : "terminal.run");
  const button = h(
    "button",
    {
      type: "button",
      className: "hy-md-run",
      "data-markdown-run": lang,
      disabled: busy,
      "aria-busy": busy ? "true" : void 0,
      "aria-label": label,
      onClick: run
    },
    h("span", { className: "hy-md-run-icon", "aria-hidden": "true" }, glyph)
  );
  const Tooltip = primitives.Tooltip;
  return typeof Tooltip === "function" ? h(Tooltip, { label, side: "top", portal: true }, button) : button;
}
function HandyFence({
  lang,
  code,
  streaming,
  labels,
  sessionId,
  runtime,
  directory
}) {
  const { CodeBlock, FenceMathBlock } = primitives;
  const runnable = shellFamilyForLang(lang) !== void 0 && streaming !== true;
  const rootRef = useRef(null);
  const [slot, setSlot] = useState(null);
  useEffect(() => {
    if (!runnable) {
      setSlot(null);
      return void 0;
    }
    const root = rootRef.current;
    const banner = root?.querySelector?.("[data-code-block-banner]");
    const actions = banner?.lastElementChild;
    if (actions === null || actions === void 0 || typeof document === "undefined") {
      setSlot(null);
      return void 0;
    }
    const host = document.createElement("span");
    host.className = "hy-md-run-host";
    host.setAttribute("data-handy-run-host", "true");
    actions.insertBefore(host, actions.firstChild);
    setSlot(host);
    return () => {
      host.remove();
    };
  }, [runnable, lang]);
  if (lang === "math" && !streaming) return h(FenceMathBlock, { code });
  const block = h(CodeBlock, {
    code: `${code}
`,
    lang,
    streaming,
    copyLabel: labels.copyLabel,
    copiedLabel: labels.copiedLabel,
    toolbarLabels: labels.toolbarLabels
  });
  if (!runnable) return block;
  return h(
    "div",
    { ref: rootRef, className: "hy-md-code", "data-handy-runnable": lang },
    block,
    slot === null ? null : createPortal(
      h(RunCodeButton, { lang, code, sessionId, runtime, directory }),
      slot
    )
  );
}
function HandyMarkdownBody(props) {
  const { content, resourceAddress, useResource, sessionId, handyMarkdown } = props;
  const { t, ctx, actions } = handyMarkdown;
  const resource = typeof useResource === "function" ? useResource(resourceAddress) : void 0;
  const absolutePath = resource?.value?.absolutePath;
  const labels = useMemo(
    () => ({
      code: {
        copyLabel: t("markdown.copy"),
        copiedLabel: t("markdown.copied"),
        toolbarLabels: {
          codeLabel: t("markdown.codeBlock"),
          wrapLabel: t("markdown.wrap"),
          unwrapLabel: t("markdown.unwrap")
        }
      },
      footnotes: t("markdown.footnotes")
    }),
    [t]
  );
  const pathImages = useMemo(
    () => ({
      resolve: (value) => localImageUrl(
        typeof document !== "undefined" ? document.baseURI : "http://localhost/",
        absolutePath,
        value
      )
    }),
    [absolutePath]
  );
  const documentDirectory = useMemo(
    () => typeof absolutePath === "string" && absolutePath !== "" ? directoryOfPath(absolutePath) : void 0,
    [absolutePath]
  );
  const runtime = useMemo(
    () => ({ t, ctx, actions }),
    [t, ctx, actions]
  );
  const renderCode = useCallback(
    (fence) => h(HandyFence, {
      lang: fence.lang,
      code: fence.code,
      streaming: fence.streaming,
      labels: labels.code,
      sessionId,
      runtime,
      directory: documentDirectory
    }),
    [labels, sessionId, runtime, documentDirectory]
  );
  if (content === void 0 || content === null || content.kind !== "text") return null;
  const text = content.text;
  const split = splitFrontmatter(text);
  return h(
    "div",
    { className: "hy-md-document", "data-handy-markdown": "true" },
    split === void 0 ? null : h(
      "details",
      { className: "hy-md-frontmatter" },
      h("summary", null, t("markdown.frontmatter")),
      h("pre", null, split.source)
    ),
    h(
      primitives.MarkdownDelegateProvider,
      { renderCode },
      h(primitives.MarkdownText, {
        text: split === void 0 ? text : split.body,
        streaming: false,
        labels,
        pathImages
      })
    )
  );
}
function installMarkdownRenderer(ctx, actions, t) {
  const runtime = { ctx, actions, t };
  const BoundMarkdownBody = (props) => h(HandyMarkdownBody, { ...props, handyMarkdown: runtime });
  ctx.effect(
    () => ctx.slots.inject(
      "sidebar.right.tab.document",
      () => ctx.slots.register(
        { name: "sidebar.right.tab.document", key: HANDY_MARKDOWN_ID },
        BoundMarkdownBody
      )
    ),
    "dsh-handy: markdown document body"
  );
  ctx.effect(() => {
    let disposed = false;
    let disposeRegistration;
    let timer;
    const tryRegister = () => {
      try {
        if (disposed || disposeRegistration !== void 0) return true;
        let registry;
        try {
          registry = ctx.get?.("documentPreviews");
        } catch {
          registry = void 0;
        }
        if (typeof registry?.register !== "function") return false;
        try {
          disposeRegistration = registry.register({
            id: HANDY_MARKDOWN_ID,
            extensions: ["md", "markdown"],
            priority: "extension",
            title: () => t("markdown.viewer"),
            loading: "text-pages",
            wrap: false
          });
        } catch (error) {
          console.warn("dsh-handy: markdown renderer registration failed", error);
          disposeRegistration = () => {
          };
        }
        if (timer !== void 0) {
          globalThis.clearInterval(timer);
          timer = void 0;
        }
        return true;
      } catch (error) {
        console.warn("dsh-handy: markdown renderer registration retry failed", error);
        return false;
      }
    };
    if (!tryRegister()) {
      timer = globalThis.setInterval(() => {
        tryRegister();
      }, 100);
      if (typeof timer?.unref === "function") timer.unref();
    }
    return () => {
      disposed = true;
      if (timer !== void 0) globalThis.clearInterval(timer);
      try {
        disposeRegistration?.();
      } catch {
      }
    };
  }, "dsh-handy: markdown document renderer");
}

// src/plugin.js
function apply(ctx) {
  injectStyle();
  const t = ctx.locale.bind(NS);
  const locale = (ctx.locale.getLocale?.().active ?? "zh") === "en" ? "en" : "zh";
  setHandyT(t);
  const actions = makeActions(ctx, t, locale);
  ctx.effect(
    () => ctx.locale.register(NS, { zh: zhMessages, en: enMessages }),
    "dsh-handy: dictionaries"
  );
  installHighlightObserver(ctx);
  installStorageSync(ctx);
  installGroupSidebar(ctx, actions, t, locale);
  installWorkspaceMenu(ctx, actions, t);
  installWorkspaceSort(ctx);
  ctx.inject(["contextMenus"], (menuCtx) => {
    menuCtx.effect(() => {
      const contextMenus = menuCtx.get("contextMenus");
      if (typeof contextMenus?.register !== "function") return () => {
      };
      return contextMenus.register({
        id: "workspace.handyPin",
        target: "workspace",
        order: 80,
        observe: () => [store, menuCtx.get("workspaces")?.list].filter(Boolean),
        resolve: ({ workspaceId }) => {
          const pinned = store.getSnapshot().pinnedWorkspaces?.[workspaceId] !== void 0;
          return [
            {
              id: "handy-pin-workspace",
              label: t(pinned ? "workspace.unpin" : "workspace.pin"),
              icon: { key: pinned ? "workspace.unpin" : "workspace.pin" },
              run: () => actions.toggleWorkspacePin(workspaceId)
            }
          ];
        }
      });
    }, "dsh-handy: workspace pin menu action");
  });
  installForkCopy(ctx, actions);
  installComposerHistory(ctx);
  installConversationSearch(ctx, t);
  installTerminalActions(ctx, actions, t);
  installMarkdownRenderer(ctx, actions, t);
  ctx.effect(
    () => () => {
      closeActiveMenu();
      for (const node of document.querySelectorAll("[data-handy-modal]"))
        node.remove();
    },
    "dsh-handy: transient overlay cleanup"
  );
  ctx.effect(
    () => ctx.slots.inject(
      "conversation.view",
      () => ctx.slots.register(
        {
          name: "conversation.view",
          id: "handy-notebook",
          order: 30,
          label: () => t("notebook.tab"),
          locale: NS,
          inject: (sessionId) => ({
            handyActions: actions,
            handySessionId: sessionId
          })
        },
        NotebookView
      )
    ),
    "dsh-handy: conversation notebook view"
  );
  ctx.effect(
    () => ctx.slots.inject(
      "sidebar.workspaces.session.row.action",
      () => ctx.slots.register(
        {
          name: "sidebar.workspaces.session.row.action",
          id: "handy-star",
          order: 210,
          inject: () => ({ store, actions, t })
        },
        StarButton
      )
    ),
    "dsh-handy: session star action"
  );
  ctx.effect(
    () => ctx.slots.inject(
      "sidebar.workspaces.session.menu.item",
      function* registerMenu() {
        yield ctx.slots.register(
          {
            name: "sidebar.workspaces.session.menu.item",
            id: "handy-highlight",
            order: 500,
            inject: () => ({ store, actions, t })
          },
          HighlightMenuItem
        );
        yield ctx.slots.register(
          {
            name: "sidebar.workspaces.session.menu.item",
            id: "handy-group",
            order: 510,
            inject: () => ({ store, actions, t })
          },
          GroupMenuItem
        );
      }
    ),
    "dsh-handy: session menu entries"
  );
  ctx.effect(
    () => ctx.slots.inject(
      "sidebar.right.tab.menu.item",
      function* registerTabMenu() {
        const modes = [
          ["handy-close-current", "current", 1001],
          ["handy-close-left", "left", 1002],
          ["handy-close-right", "right", 1003],
          ["handy-close-all", "all", 1004]
        ];
        for (const [id, mode, order] of modes) {
          yield ctx.slots.register(
            {
              name: "sidebar.right.tab.menu.item",
              id,
              order,
              inject: () => ({ store, t })
            },
            (props) => h(TabMenuAction, { ...props, mode, store, t })
          );
        }
      }
    ),
    "dsh-handy: file tab menu entries"
  );
  ctx.effect(
    () => ctx.slots.inject(
      "conversation.hero.options",
      () => ctx.slots.register(
        {
          name: "conversation.hero.options",
          id: "handy-prompt-templates",
          order: 10,
          inject: (sessionId) => ({
            sessionId,
            variant: "hero",
            handyActions: actions,
            t
          })
        },
        PromptTemplatesButton
      )
    ),
    "dsh-handy: prompt templates hero trigger"
  );
  ctx.effect(
    () => ctx.slots.inject(
      "conversation.session.header.utilities",
      () => ctx.slots.register(
        {
          name: "conversation.session.header.utilities",
          id: "handy-prompt-templates",
          order: 45,
          inject: (sessionId) => ({
            sessionId,
            variant: "header",
            handyActions: actions,
            t
          })
        },
        PromptTemplatesButton
      )
    ),
    "dsh-handy: prompt templates header trigger"
  );
  ctx.effect(
    () => ctx.slots.inject(
      "conversation.session.header.utilities",
      () => ctx.slots.register(
        {
          name: "conversation.session.header.utilities",
          id: "handy-skills",
          order: 50,
          inject: (sessionId) => ({
            sessionId,
            handySkillsContext: ctx,
            t
          })
        },
        SkillsButton
      )
    ),
    "dsh-handy: skills manager trigger"
  );
  ctx.effect(
    () => ctx.slots.inject(
      "conversation.session.header.utilities",
      () => ctx.slots.register(
        {
          name: "conversation.session.header.utilities",
          id: "handy-search",
          order: 55,
          inject: (sessionId) => ({
            sessionId,
            handySearchContext: ctx,
            t
          })
        },
        ConversationSearch
      )
    ),
    "dsh-handy: conversation search trigger"
  );
  ctx.effect(
    () => ctx.slots.inject(
      "shell.overlay",
      () => ctx.slots.register(
        {
          name: "shell.overlay",
          id: "handy-search-panel",
          order: 60,
          inject: () => ({ handySearchContext: ctx, t })
        },
        ConversationSearchPanel
      )
    ),
    "dsh-handy: conversation search panel"
  );
  ctx.effect(
    () => ctx.slots.inject(
      "shell.overlay",
      () => ctx.slots.register(
        {
          name: "shell.overlay",
          id: "handy-toast",
          inject: () => ({ store, actions, t })
        },
        HandyToast
      )
    ),
    "dsh-handy: toast overlay"
  );
  ctx.inject(["sidebarRight"], (serviceCtx) => {
    const controller = serviceCtx.get("sidebarRight");
    globalThis.__dshHandySidebarRight = controller;
    serviceCtx.effect(() => {
      globalThis.__dshHandySidebarRight = controller;
      return () => {
        if (globalThis.__dshHandySidebarRight === controller) {
          delete globalThis.__dshHandySidebarRight;
        }
      };
    }, "dsh-handy: sidebar controller bridge");
  });
  ctx.inject(["commandUi"], (commandCtx) => {
    commandCtx.effect(() => {
      try {
        return commandCtx.commandUi.register({
          name: "fork",
          label: () => t("fork.title"),
          description: () => t("fork.description"),
          available: (session) => {
            const sessionId = session?.sessionId ?? session?.session?.sessionId;
            if (typeof sessionId !== "string" || sessionId === "") return false;
            return ctx.get("sessions")?.subagentAddress?.(sessionId) === void 0;
          },
          ui: {
            kind: "popupSelect",
            searchLabels: () => ({
              placeholder: t("fork.search"),
              empty: t("fork.empty"),
              noResults: t("fork.noResults")
            }),
            options: async (context, signal) => {
              signal?.throwIfAborted?.();
              const sessionId = context?.sessionId ?? context?.session?.sessionId;
              if (typeof sessionId !== "string") return [];
              const entries = context?.eventSource?.getSnapshot?.().entries ?? readEntries(ctx, sessionId);
              const turns = forkableTurns(entries).slice().reverse();
              return turns.map((row) => ({
                id: `turn:${row.turn}`,
                label: `${fmt(t, "fork.option", { n: row.turn })} \xB7 ${excerpt(row.prompt || row.reply, 64) || t("fork.turnEmpty")}`,
                detail: fmt(
                  t,
                  row.completed ? "fork.optionDetail" : "fork.optionRunning",
                  {
                    time: formatTime(row.time, locale)
                  }
                ),
                seq: row.endSeq ?? row.lastSeq ?? row.startSeq,
                turn: row.turn,
                group: { name: "turns", label: t("fork.group") }
              }));
            },
            onSelect: async (option, context) => {
              const sessionId = context?.sessionId ?? context?.session?.sessionId;
              if (typeof sessionId !== "string") return;
              try {
                const childId = await ctx.get("sessions").fork({
                  sessionId,
                  atSeq: option.seq,
                  increaseTitle: true
                });
                actions.copySessionHandyData(sessionId, childId);
                actions.recordFork(childId, sessionId, option.seq, option.turn);
                actions.say("toast.forkCreated", { n: option.turn });
                actions.openSession(childId);
              } catch (error) {
                actions.say(
                  "toast.forkFailed",
                  {
                    message: error instanceof Error ? error.message : String(error)
                  },
                  "error"
                );
              }
            }
          }
        });
      } catch (error) {
        console.warn("dsh-handy: /fork registration failed", error);
        return () => {
        };
      }
    }, "dsh-handy: /fork command");
  });
}

// src/client.js
var name = "dsh-handy";
var inject = ["slots", "locale", "uiSession.sessionStatus"];

    return module.exports;
  },
});
