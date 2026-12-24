/**
 * Host-side Skills manager for dsh-handy.
 *
 * DSH stores skills as `SKILL.md` files (YAML frontmatter + Markdown body)
 * inside user and project roots. This module discovers those files, merges
 * in live registry entries (bundled/custom/runtime providers), and exposes
 * owner-only, authenticated HTTP routes used by the browser half.
 */
import { promises as fs } from "node:fs";
import { existsSync } from "node:fs";
import path from "node:path";
import os from "node:os";
import { parse as parseYaml } from "yaml";
import { readZipEntries } from "./skills-zip.js";

/** Route prefix registered on the DSH web server. */
export const SKILLS_ROUTE = "/handy-skills";

const SKILL_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_SKILL_BYTES = 1024 * 1024;
const MAX_BODY_BYTES = 2 * 1024 * 1024;
const MAX_ARCHIVE_BYTES = 8 * 1024 * 1024;
const MAX_ARCHIVE_BODY_BYTES = 24 * 1024 * 1024;
const MAX_ARCHIVE_TOTAL_BYTES = 32 * 1024 * 1024;
const MAX_ARCHIVE_ENTRIES = 1000;
const MAX_ARCHIVE_FILE_BYTES = 16 * 1024 * 1024;
const MAX_DOC_BYTES = 1024 * 1024;
const MAX_TREE_ENTRIES = 500;
const MAX_TREE_DEPTH = 8;
const BINARY_EXTENSIONS = new Set([
  "png", "jpg", "jpeg", "gif", "webp", "bmp", "ico", "svgz", "pdf",
  "zip", "gz", "tgz", "tar", "7z", "rar", "xz", "bz2",
  "woff", "woff2", "ttf", "otf", "eot",
  "exe", "dll", "so", "dylib", "bin", "class", "jar", "o", "a", "lib",
  "mp3", "mp4", "wav", "ogg", "webm", "mov", "avi", "mkv", "flac",
  "docx", "xlsx", "pptx", "odt", "ods", "odp", "epub",
  "pyc", "pyo", "wasm", "sqlite", "db",
]);

/** UI grouping: keep editable user/project skills apart from built-ins. */
function categoryForSource(source) {
  if (source === "user-dsh" || source === "user-agents") return "user";
  if (source === "project-dsh" || source === "project-agents") return "project";
  return "builtin";
}

/** Validate a path relative to one skill directory. */
function normalizeRelativePath(raw, { allowEmpty = false } = {}) {
  if (typeof raw !== "string") throw httpError("relative path is required");
  let value = raw.replace(/\\/g, "/").trim();
  while (value.startsWith("./")) value = value.slice(2);
  while (value.endsWith("/")) value = value.slice(0, -1);
  if (value === "") {
    if (allowEmpty) return "";
    throw httpError("relative path is required");
  }
  if (value.includes("\u0000")) throw httpError("invalid path");
  if (value.startsWith("/") || /^[A-Za-z]:/.test(value) || value.startsWith("~"))
    throw httpError("path must be relative to the skill directory");
  const segments = value.split("/");
  for (const segment of segments) {
    if (segment === "" || segment === "." || segment === "..")
      throw httpError("invalid relative path");
    if (/[<>:"|?*]/.test(segment) || /[\u0000-\u001f]/.test(segment))
      throw httpError(`invalid character in path segment "${segment}"`);
    if (/[. ]$/.test(segment))
      throw httpError(`invalid path segment "${segment}"`);
    if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i.test(segment))
      throw httpError(`reserved path segment "${segment}"`);
  }
  const normalized = segments.join("/");
  if (normalized.length > 240) throw httpError("path is too long");
  return normalized;
}

function httpError(message, status = 400) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function defaultDshHome() {
  return process.env.DSH_HOME
    ? path.resolve(process.env.DSH_HOME)
    : path.join(os.homedir(), ".dsh");
}

function defaultAgentsHome() {
  return process.env.DSH_AGENTS_HOME
    ? path.resolve(process.env.DSH_AGENTS_HOME)
    : path.join(os.homedir(), ".agents");
}

/** Normalized path comparison (case-insensitive on Windows). */
function samePath(left, right) {
  const a = path.resolve(left);
  const b = path.resolve(right);
  return process.platform === "win32"
    ? a.toLowerCase() === b.toLowerCase()
    : a === b;
}

function isInside(parent, child) {
  const rel = path.relative(path.resolve(parent), path.resolve(child));
  return rel !== "" && !rel.startsWith("..") && !path.isAbsolute(rel);
}

/** Nearest ancestor containing `.git`, else the given directory itself. */
function findProjectRoot(cwd) {
  if (typeof cwd !== "string" || cwd.trim() === "") return undefined;
  const start = path.resolve(cwd);
  let current = start;
  for (;;) {
    if (existsSync(path.join(current, ".git"))) return current;
    const parent = path.dirname(current);
    if (parent === current) return start;
    current = parent;
  }
}

/**
 * Skill roots visible to the current workspace. Order follows DSH precedence:
 * project roots first, then user roots.
 */
function rootsFor({ cwd, dshHome, agentsHome }) {
  const roots = [];
  const projectRoot = findProjectRoot(cwd);
  if (projectRoot !== undefined) {
    roots.push({
      key: "project-dsh",
      scope: "project",
      label: "project .dsh/skills",
      path: path.join(projectRoot, ".dsh", "skills"),
      writable: true,
      skipSystem: false,
    });
    roots.push({
      key: "project-agents",
      scope: "project",
      label: "project .agents/skills",
      path: path.join(projectRoot, ".agents", "skills"),
      writable: true,
      skipSystem: false,
    });
  }
  roots.push({
    key: "user-dsh",
    scope: "user",
    label: "user ~/.dsh/skills",
    path: path.join(dshHome, "skills"),
    writable: true,
    skipSystem: true,
  });
  roots.push({
    key: "user-agents",
    scope: "user",
    label: "user ~/.agents/skills",
    path: path.join(agentsHome, "skills"),
    writable: true,
    skipSystem: false,
  });
  return { roots, projectRoot };
}

/** Split `---` YAML frontmatter from the Markdown body. */
function splitFrontmatter(raw) {
  const text = String(raw ?? "").replace(/^\uFEFF/, "");
  const firstEnd = text.indexOf("\n");
  if (firstEnd < 0) return undefined;
  const first = text.slice(0, firstEnd).replace(/\r$/, "");
  if (first !== "---") return undefined;
  let lineStart = firstEnd + 1;
  while (lineStart <= text.length) {
    const next = text.indexOf("\n", lineStart);
    const lineEnd = next < 0 ? text.length : next;
    const line = text.slice(lineStart, lineEnd).replace(/\r$/, "");
    if (line === "---") {
      return {
        yamlText: text.slice(firstEnd + 1, lineStart),
        body: next < 0 ? "" : text.slice(next + 1),
        bodyStart: next < 0 ? text.length : next + 1,
      };
    }
    if (next < 0) return undefined;
    lineStart = next + 1;
  }
  return undefined;
}

function frontmatterBoolean(data, key) {
  if (!Object.hasOwn(data, key)) return undefined;
  const value = data[key];
  if (typeof value === "boolean") return value;
  if (value === 1 || value === "1") return true;
  if (value === 0 || value === "0") return false;
  if (typeof value === "string") {
    switch (value.toLowerCase()) {
      case "true":
      case "yes":
      case "on":
        return true;
      case "false":
      case "no":
      case "off":
        return false;
    }
  }
  throw new TypeError(`frontmatter field "${key}" must be a boolean`);
}

/** Parse a SKILL.md document using the same rules as DSH's filesystem provider. */
function parseSkillText(raw) {
  const parts = splitFrontmatter(raw);
  if (parts === undefined)
    return { ok: false, error: "missing YAML frontmatter" };
  let data;
  try {
    data = parseYaml(parts.yamlText);
  } catch (error) {
    return {
      ok: false,
      error: `invalid YAML frontmatter: ${error?.message ?? String(error)}`,
    };
  }
  if (data === null || typeof data !== "object" || Array.isArray(data))
    return { ok: false, error: "frontmatter must be a YAML mapping" };
  const name = typeof data.name === "string" ? data.name : "";
  const description =
    typeof data.description === "string" ? data.description : "";
  if (name === "" || description === "")
    return { ok: false, error: "frontmatter requires name and description" };
  if (!SKILL_NAME.test(name))
    return { ok: false, error: `invalid skill name "${name}"` };
  for (const legacy of [
    "disableModelInvocation",
    "modelInvocable",
    "userInvocable",
  ]) {
    if (Object.hasOwn(data, legacy))
      return {
        ok: false,
        error: `frontmatter field "${legacy}" is unsupported`,
      };
  }
  let disableModel;
  let userInvocable;
  try {
    disableModel = frontmatterBoolean(data, "disable-model-invocation");
    userInvocable = frontmatterBoolean(data, "user-invocable");
  } catch (error) {
    return { ok: false, error: error?.message ?? String(error) };
  }
  return {
    ok: true,
    name,
    description,
    whenToUse: typeof data.whenToUse === "string" ? data.whenToUse : "",
    modelInvocable: disableModel !== true,
    userInvocable: userInvocable !== false,
    body: parts.body.trim(),
  };
}

/** Insert, replace, or remove one top-level frontmatter key. */
function setFrontmatterFlag(content, key, value) {
  const text = String(content ?? "").replace(/^\uFEFF/, "");
  const lines = text.split("\n");
  if (lines[0].replace(/\r$/, "") !== "---")
    throw httpError("missing YAML frontmatter");
  let end = -1;
  for (let index = 1; index < lines.length; index += 1) {
    if (lines[index].replace(/\r$/, "") === "---") {
      end = index;
      break;
    }
  }
  if (end < 0) throw httpError("missing closing frontmatter delimiter");
  const eol = lines[0].endsWith("\r") ? "\r" : "";
  const pattern = new RegExp(`^${key}\\s*:`);
  let found = false;
  const out = [];
  for (let index = 0; index < lines.length; index += 1) {
    if (index > 0 && index < end && pattern.test(lines[index])) {
      found = true;
      if (value === null) continue;
      out.push(`${key}: ${value}${eol}`);
      continue;
    }
    out.push(lines[index]);
  }
  if (!found && value !== null) {
    let closing = -1;
    for (let index = 1; index < out.length; index += 1) {
      if (out[index].replace(/\r$/, "") === "---") {
        closing = index;
        break;
      }
    }
    if (closing < 0) throw httpError("missing closing frontmatter delimiter");
    out.splice(closing, 0, `${key}: ${value}${eol}`);
  }
  return out.join("\n");
}

function buildSkillContent({ name, description, body, whenToUse }) {
  const lines = ["---", `name: ${name}`, `description: ${JSON.stringify(description)}`];
  if (typeof whenToUse === "string" && whenToUse.trim() !== "")
    lines.push(`whenToUse: ${JSON.stringify(whenToUse.trim())}`);
  lines.push("---", "");
  const trimmed = String(body ?? "").replace(/^\s+|\s+$/g, "");
  if (trimmed !== "") lines.push(trimmed);
  return `${lines.join("\n")}\n`;
}

function titleFromEntryName(name) {
  return name.replace(/\.md$/i, "");
}

/**
 * Create a manager bound to a home layout and an optional live skills registry.
 * @param options - overrides used by tests.
 */
function createSkillsManager(options = {}) {
  const dshHome = options.dshHome ?? defaultDshHome();
  const agentsHome = options.agentsHome ?? defaultAgentsHome();
  const getRegistry = options.getRegistry ?? (() => undefined);

  const layout = (cwd) => rootsFor({ cwd, dshHome, agentsHome });

  /** Scan one root for skill documents. */
  async function scanRoot(root) {
    const out = [];
    let entries;
    try {
      entries = await fs.readdir(root.path, { withFileTypes: true });
    } catch (error) {
      if (error?.code === "ENOENT" || error?.code === "ENOTDIR") return out;
      throw error;
    }
    entries.sort((left, right) => left.name.localeCompare(right.name));
    for (const entry of entries) {
      if (root.skipSystem && entry.name === ".system") continue;
      let locatorPath;
      let directory;
      let kind;
      if (entry.isDirectory()) {
        locatorPath = path.join(root.path, entry.name, "SKILL.md");
        directory = path.join(root.path, entry.name);
        kind = "directory";
      } else if (entry.isFile() && entry.name.endsWith(".md")) {
        locatorPath = path.join(root.path, entry.name);
        directory = null;
        kind = "file";
      } else {
        continue;
      }
      let raw;
      let stat;
      try {
        raw = await fs.readFile(locatorPath, "utf8");
        stat = await fs.stat(locatorPath);
      } catch (error) {
        if (error?.code === "ENOENT" || error?.code === "ENOTDIR") continue;
        throw error;
      }
      const parsed = parseSkillText(raw);
      const fallbackName = titleFromEntryName(
        kind === "directory" ? entry.name : locatorPath,
      );
      out.push({
        id: locatorPath,
        path: locatorPath,
        dir: directory,
        kind,
        rootKey: root.key,
        rootPath: root.path,
        source: root.key,
        category: categoryForSource(root.key),
        scope: root.scope,
        writable: root.writable,
        name: parsed.ok ? parsed.name : fallbackName,
        valid: parsed.ok,
        error: parsed.ok ? null : parsed.error,
        description: parsed.ok ? parsed.description : "",
        whenToUse: parsed.ok ? parsed.whenToUse : "",
        modelInvocable: parsed.ok ? parsed.modelInvocable : true,
        userInvocable: parsed.ok ? parsed.userInvocable : true,
        mtimeMs: stat.mtimeMs,
        size: stat.size,
        content: raw,
        shadowed: false,
        effective: false,
        provider: "filesystem",
      });
    }
    return out;
  }

  async function list(cwd) {
    const { roots } = layout(cwd);
    const scanned = [];
    for (const root of roots) scanned.push(...(await scanRoot(root)));
    let registryEntries = [];
    try {
      const registry = getRegistry();
      if (typeof registry?.list === "function") {
        registryEntries =
          (await registry.list(cwd ? { cwd: path.resolve(cwd) } : {})) ?? [];
      }
    } catch (error) {
      // Registry discovery is a best-effort enrichment; the filesystem scan
      // above remains authoritative for editable skills.
    }
    const byName = new Map();
    for (const entry of registryEntries) {
      if (typeof entry?.name === "string") byName.set(entry.name, entry);
    }
    const seen = new Set();
    for (const entry of scanned) {
      seen.add(
        process.platform === "win32"
          ? path.resolve(entry.path).toLowerCase()
          : path.resolve(entry.path),
      );
      const registry = byName.get(entry.name);
      if (registry !== undefined) {
        const registryPath =
          typeof registry.path === "string" ? registry.path : undefined;
        entry.effective =
          registryPath === undefined ? false : samePath(registryPath, entry.path);
        entry.shadowed = !entry.effective;
      }
    }
    for (const summary of registryEntries) {
      if (typeof summary?.name !== "string") continue;
      const registryPath =
        typeof summary.path === "string" ? summary.path : undefined;
      if (registryPath !== undefined) {
        const key =
          process.platform === "win32"
            ? path.resolve(registryPath).toLowerCase()
            : path.resolve(registryPath);
        if (seen.has(key)) continue;
        seen.add(key);
      }
      let content = "";
      try {
        const registry = getRegistry();
        if (typeof registry?.get === "function") {
          const definition = await registry.get(
            summary.name,
            cwd ? { cwd: path.resolve(cwd) } : {},
          );
          content = typeof definition?.content === "string" ? definition.content : "";
        }
      } catch (error) {
        content = "";
      }
      scanned.push({
        id: registryPath ?? `registry:${summary.name}`,
        path: registryPath ?? null,
        dir: registryPath === undefined ? null : path.dirname(registryPath),
        kind: "external",
        rootKey: "registry",
        rootPath: null,
        source:
          typeof summary.source === "string" ? summary.source : "registry",
        category: categoryForSource(
          typeof summary.source === "string" ? summary.source : "registry",
        ),
        scope: "builtin",
        writable: false,
        name: summary.name,
        valid: true,
        error: null,
        description:
          typeof summary.description === "string" ? summary.description : "",
        whenToUse:
          typeof summary.whenToUse === "string" ? summary.whenToUse : "",
        modelInvocable: summary.invocation?.modelInvocable !== false,
        userInvocable: summary.invocation?.userInvocable !== false,
        mtimeMs: null,
        size: null,
        content,
        shadowed: false,
        effective: true,
        provider:
          typeof summary.provider === "string" ? summary.provider : "registry",
      });
    }
    scanned.sort(
      (left, right) =>
        Number(right.effective) - Number(left.effective) ||
        left.scope.localeCompare(right.scope) ||
        left.name.localeCompare(right.name) ||
        String(left.source).localeCompare(String(right.source)),
    );
    return {
      skills: scanned,
      roots: roots.map((root) => ({
        key: root.key,
        scope: root.scope,
        label: root.label,
        path: root.path,
        writable: root.writable,
      })),
    };
  }

  async function findEntry(cwd, entryPath) {
    if (typeof entryPath !== "string" || entryPath === "")
      throw httpError("path is required");
    const { roots } = layout(cwd);
    for (const root of roots) {
      if (!isInside(root.path, entryPath)) continue;
      for (const entry of await scanRoot(root)) {
        if (samePath(entry.path, entryPath))
          return { entry, root, roots };
      }
    }
    throw httpError("skill not found", 404);
  }

  function creationRoot(cwd, scope) {
    const { roots, projectRoot } = layout(cwd);
    if (scope === "project") {
      if (projectRoot === undefined)
        throw httpError("project skills need a workspace directory");
      return roots.find((candidate) => candidate.key === "project-dsh");
    }
    if (scope === "agents") {
      return roots.find(
        (candidate) =>
          candidate.key ===
          (projectRoot === undefined ? "user-agents" : "project-agents"),
      );
    }
    return roots.find((candidate) => candidate.key === "user-dsh");
  }

  async function resolveSkill(cwd, skillPath) {
    if (typeof skillPath !== "string" || skillPath === "")
      throw httpError("skill path is required");
    try {
      const found = await findEntry(cwd, skillPath);
      return { entry: found.entry, writable: found.root.writable === true };
    } catch (error) {
      if (error?.status !== 404) throw error;
    }
    const listed = await list(cwd);
    const entry = listed.skills.find(
      (candidate) =>
        candidate.id === skillPath ||
        (typeof candidate.path === "string" && samePath(candidate.path, skillPath)),
    );
    if (entry === undefined) throw httpError("skill not found", 404);
    return { entry, writable: false };
  }

  function fileLooksBinary(name, size) {
    if (size > MAX_DOC_BYTES) return false;
    const ext = path.extname(name).slice(1).toLowerCase();
    return BINARY_EXTENSIONS.has(ext);
  }

  async function safeTarget(baseDir, relativePath) {
    const segments = relativePath.split("/");
    let current = baseDir;
    const target = path.join(baseDir, ...segments);
    for (let index = 0; index < segments.length; index += 1) {
      current = path.join(current, segments[index]);
      let stat;
      try {
        stat = await fs.lstat(current);
      } catch (error) {
        // The first missing segment means every deeper segment is missing too
        // (parents are created by the caller); still return the full target.
        if (error?.code === "ENOENT") return target;
        throw error;
      }
      if (stat.isSymbolicLink())
        throw httpError("symbolic links are not allowed in skills");
      if (index < segments.length - 1 && !stat.isDirectory())
        throw httpError(`parent path is not a directory: ${segments.slice(0, index + 1).join("/")}`);
    }
    return target;
  }

  async function readDocBuffer(file) {
    const stat = await fs.stat(file);
    if (stat.size > MAX_DOC_BYTES)
      return { size: stat.size, tooLarge: true, binary: false, content: "" };
    const buffer = await fs.readFile(file);
    const binary = buffer.includes(0);
    if (binary) return { size: stat.size, tooLarge: false, binary: true, content: "" };
    try {
      const content = new TextDecoder("utf-8", { fatal: true }).decode(buffer);
      return { size: stat.size, tooLarge: false, binary: false, content };
    } catch {
      return { size: stat.size, tooLarge: false, binary: true, content: "" };
    }
  }

  async function walkDocs(baseDir, dir, depth, prefix, out) {
    if (out.length >= MAX_TREE_ENTRIES) return;
    let entries;
    try {
      entries = await fs.readdir(dir, { withFileTypes: true });
    } catch (error) {
      if (error?.code === "ENOENT" || error?.code === "ENOTDIR") return;
      throw error;
    }
    entries.sort((left, right) => {
      if (left.isDirectory() !== right.isDirectory())
        return left.isDirectory() ? -1 : 1;
      return left.name.localeCompare(right.name);
    });
    for (const entry of entries) {
      if (out.length >= MAX_TREE_ENTRIES) return;
      if (entry.isSymbolicLink()) continue;
      if (
        entry.name === ".DS_Store" ||
        entry.name === "Thumbs.db" ||
        entry.name === ".git"
      )
        continue;
      const relative = prefix === "" ? entry.name : `${prefix}/${entry.name}`;
      let stat;
      try {
        stat = await fs.lstat(path.join(dir, entry.name));
      } catch {
        continue;
      }
      if (entry.isDirectory()) {
        out.push({ path: relative, name: entry.name, kind: "dir", depth, size: null });
        if (depth < MAX_TREE_DEPTH)
          await walkDocs(baseDir, path.join(dir, entry.name), depth + 1, relative, out);
      } else if (entry.isFile()) {
        out.push({
          path: relative,
          name: entry.name,
          kind: "file",
          depth,
          size: stat.size,
          binary: fileLooksBinary(entry.name, stat.size),
          tooLarge: stat.size > MAX_DOC_BYTES,
        });
      }
    }
  }

  function editableFor(entry, writable, binary, tooLarge) {
    return writable === true && entry.writable === true && !binary && !tooLarge;
  }

  async function tree({ cwd, path: skillPath }) {
    const { entry, writable } = await resolveSkill(cwd, skillPath);
    const entries = [];
    const skillWritable = writable && entry.writable === true && entry.category !== "builtin";
    if (entry.kind === "directory" || (entry.kind === "external" && entry.dir)) {
      let directory = entry.dir;
      if (entry.kind === "external" && !existsSync(directory)) directory = null;
      if (directory !== null && directory !== undefined) {
        await walkDocs(directory, directory, 0, "", entries);
      }
      if (!entries.some((item) => item.path === "SKILL.md")) {
        entries.unshift({
          path: "SKILL.md",
          name: "SKILL.md",
          kind: "file",
          depth: 0,
          size: entry.size ?? (entry.content?.length ?? null),
          binary: false,
          tooLarge: false,
          virtual: entry.dir === null || entry.dir === undefined || !existsSync(entry.dir),
        });
      }
    } else if (entry.kind === "file" && typeof entry.path === "string") {
      entries.push({
        path: path.basename(entry.path),
        name: path.basename(entry.path),
        kind: "file",
        depth: 0,
        size: entry.size ?? null,
        binary: false,
        tooLarge: false,
      });
    } else {
      entries.push({
        path: "SKILL.md",
        name: "SKILL.md",
        kind: "file",
        depth: 0,
        size: entry.content?.length ?? null,
        binary: false,
        tooLarge: false,
        virtual: true,
      });
    }
    const withFlags = entries.map((item) => ({
      ...item,
      editable:
        item.kind === "file"
          ? skillWritable && item.virtual !== true && !item.binary && !item.tooLarge
          : false,
    }));
    return {
      skill: {
        path: entry.path,
        id: entry.id,
        name: entry.name,
        category: entry.category ?? categoryForSource(entry.source),
        writable: skillWritable,
        kind: entry.kind,
      },
      entries: withFlags,
    };
  }

  async function readFile({ cwd, path: skillPath, relativePath }) {
    const { entry, writable } = await resolveSkill(cwd, skillPath);
    const relative = normalizeRelativePath(relativePath);
    const skillWritable =
      writable && entry.writable === true && entry.category !== "builtin";
    if (entry.kind === "file") {
      if (relative !== path.basename(entry.path))
        throw httpError("document not found", 404);
      const info = await readDocBuffer(entry.path);
      return {
        relativePath: relative,
        ...info,
        editable: skillWritable && !info.binary && !info.tooLarge,
      };
    }
    if (entry.dir === null || entry.dir === undefined || !existsSync(entry.dir)) {
      if (relative === "SKILL.md")
        return {
          relativePath: relative,
          size: entry.content?.length ?? 0,
          binary: false,
          tooLarge: false,
          content: entry.content ?? "",
          editable: false,
          virtual: true,
        };
      throw httpError("document not found", 404);
    }
    const file = await safeTarget(entry.dir, relative);
    if (!isInside(entry.dir, file)) throw httpError("document not found", 404);
    let stat;
    try {
      stat = await fs.lstat(file);
    } catch (error) {
      if (error?.code === "ENOENT") throw httpError("document not found", 404);
      throw error;
    }
    if (!stat.isFile()) throw httpError("not a file", 400);
    const info = await readDocBuffer(file);
    return {
      relativePath: relative,
      path: file,
      ...info,
      editable: skillWritable && !info.binary && !info.tooLarge,
    };
  }

  async function writeFile({ cwd, path: skillPath, relativePath, content }) {
    const { entry, writable } = await resolveSkill(cwd, skillPath);
    const relative = normalizeRelativePath(relativePath);
    if (!writable || entry.writable !== true || entry.category === "builtin")
      throw httpError("skill is read-only", 403);
    const text = String(content ?? "");
    if (text.includes("\u0000")) throw httpError("binary content is not allowed");
    if (Buffer.byteLength(text, "utf8") > MAX_DOC_BYTES)
      throw httpError("document is too large");
    if (entry.kind === "file") {
      if (relative !== path.basename(entry.path))
        throw httpError("flat skill files cannot contain other documents", 400);
      if (relative.toLowerCase() === "skill.md" || relative.endsWith(".md")) {
        // Existing flat skill file: validate if it is the skill definition.
      }
      const parsed = parseSkillText(text);
      if (!parsed.ok) throw httpError(parsed.error ?? "invalid skill content");
      await fs.writeFile(entry.path, text, "utf8");
      return { relativePath: relative, path: entry.path };
    }
    if (entry.dir === null || entry.dir === undefined)
      throw httpError("skill directory unavailable", 400);
    if (relative.toLowerCase() === "skill.md") {
      if (Buffer.byteLength(text, "utf8") > MAX_SKILL_BYTES)
        throw httpError("skill content is too large");
      const parsed = parseSkillText(text);
      if (!parsed.ok) throw httpError(parsed.error ?? "invalid skill content");
    }
    const target = await safeTarget(entry.dir, relative);
    if (!isInside(entry.dir, target)) throw httpError("invalid document path");
    if (relative.toLowerCase() === "skill.md" && !existsSync(target))
      throw httpError("SKILL.md is missing", 400);
    if (relative.toLowerCase() !== "skill.md") {
      try {
        const existing = await fs.lstat(target);
        if (existing.isDirectory())
          throw httpError("path is a directory", 400);
      } catch (error) {
        if (error?.code !== "ENOENT") throw error;
      }
    }
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.writeFile(target, text, "utf8");
    return { relativePath: relative, path: target };
  }

  async function makeDir({ cwd, path: skillPath, relativePath }) {
    const { entry, writable } = await resolveSkill(cwd, skillPath);
    if (!writable || entry.writable !== true || entry.category === "builtin")
      throw httpError("skill is read-only", 403);
    if (entry.kind !== "directory" || entry.dir === null || entry.dir === undefined)
      throw httpError("cannot create directories in a flat skill", 400);
    const relative = normalizeRelativePath(relativePath);
    const target = await safeTarget(entry.dir, relative);
    if (!isInside(entry.dir, target)) throw httpError("invalid directory path");
    try {
      const existing = await fs.stat(target);
      if (!existing.isDirectory()) throw httpError("path exists and is not a directory", 400);
      return { relativePath: relative, path: target };
    } catch (error) {
      if (error?.code !== "ENOENT") throw error;
    }
    await fs.mkdir(target, { recursive: true });
    return { relativePath: relative, path: target };
  }

  async function deleteDoc({ cwd, path: skillPath, relativePath }) {
    const { entry, writable } = await resolveSkill(cwd, skillPath);
    if (!writable || entry.writable !== true || entry.category === "builtin")
      throw httpError("skill is read-only", 403);
    const relative = normalizeRelativePath(relativePath);
    if (relative.toLowerCase() === "skill.md")
      throw httpError("SKILL.md cannot be deleted separately", 400);
    if (entry.kind === "file") throw httpError("nothing to delete", 400);
    if (entry.dir === null || entry.dir === undefined)
      throw httpError("skill directory unavailable", 400);
    const target = await safeTarget(entry.dir, relative);
    if (!isInside(entry.dir, target)) throw httpError("invalid document path");
    let stat;
    try {
      stat = await fs.lstat(target);
    } catch (error) {
      if (error?.code === "ENOENT") throw httpError("document not found", 404);
      throw error;
    }
    if (stat.isSymbolicLink()) throw httpError("symbolic links are not allowed");
    if (stat.isDirectory()) await fs.rm(target, { recursive: true });
    else await fs.unlink(target);
    return { ok: true, relativePath: relative };
  }

  async function save({ cwd, path: entryPath, scope, name, description, body, content, docs, dirs }) {
    // Existing file edit.
    if (typeof entryPath === "string" && entryPath !== "") {
      const { entry, root } = await findEntry(cwd, entryPath);
      if (!root.writable || !entryRootWritable(entry, root))
        throw httpError("skill is read-only", 403);
      const next = String(content ?? "");
      if (Buffer.byteLength(next, "utf8") > MAX_SKILL_BYTES)
        throw httpError("skill content is too large");
      const parsed = parseSkillText(next);
      if (!parsed.ok) throw httpError(parsed.error ?? "invalid skill content");
      await fs.writeFile(entry.path, next, "utf8");
      return { path: entry.path };
    }
    // Create a new skill from structured fields.
    const rawName = String(name ?? "").trim();
    if (!SKILL_NAME.test(rawName)) throw httpError("invalid skill name");
    const text = String(description ?? "").trim();
    if (text === "") throw httpError("description is required");
    const root = creationRoot(cwd, scope);
    if (root === undefined) throw httpError("skill root unavailable");
    const dir = path.join(root.path, rawName);
    const flat = path.join(root.path, `${rawName}.md`);
    if (existsSync(dir) || existsSync(flat))
      throw httpError("a skill with this name already exists");
    const next = buildSkillContent({
      name: rawName,
      description: text,
      body,
    });
    const parsed = parseSkillText(next);
    if (!parsed.ok) throw httpError(parsed.error ?? "invalid skill content");
    const plannedDirs = [];
    const dirKeys = new Set();
    for (const rawDir of Array.isArray(dirs) ? dirs : []) {
      const relative = normalizeRelativePath(rawDir);
      const lower = relative.toLowerCase();
      if (lower === "skill.md" || lower.startsWith("skill.md/"))
        throw httpError(`directory conflicts with SKILL.md: ${relative}`);
      if (dirKeys.has(lower)) throw httpError(`duplicate directory: ${relative}`);
      dirKeys.add(lower);
      plannedDirs.push(relative);
    }
    const plannedDocs = [];
    const docKeys = new Set();
    for (const doc of Array.isArray(docs) ? docs : []) {
      if (doc === null || typeof doc !== "object")
        throw httpError("invalid document entry");
      const relative = normalizeRelativePath(doc.path);
      const lower = relative.toLowerCase();
      if (lower === "skill.md" || lower.startsWith("skill.md/"))
        throw httpError(`document conflicts with SKILL.md: ${relative}`);
      const content = String(doc.content ?? "");
      if (content.includes("\u0000"))
        throw httpError(`binary content is not allowed: ${relative}`);
      if (Buffer.byteLength(content, "utf8") > MAX_DOC_BYTES)
        throw httpError(`document is too large: ${relative}`);
      if (docKeys.has(lower)) throw httpError(`duplicate document: ${relative}`);
      docKeys.add(lower);
      for (const dir of dirKeys) {
        if (lower === dir)
          throw httpError(`document and directory share a path: ${relative}`);
      }
      for (const other of docKeys) {
        if (other !== lower && (lower.startsWith(`${other}/`) || other.startsWith(`${lower}/`)))
          throw httpError(`document path conflicts with another document: ${relative}`);
      }
      plannedDocs.push({ relative, content });
    }
    for (const dir of dirKeys) {
      for (const doc of docKeys) {
        if (dir.startsWith(`${doc}/`))
          throw httpError(`directory is inside a file path: ${dir}`);
      }
    }
    await fs.mkdir(dir, { recursive: true });
    try {
      await fs.writeFile(path.join(dir, "SKILL.md"), next, "utf8");
      for (const relative of plannedDirs.slice().sort((a, b) => a.split("/").length - b.split("/").length)) {
        await fs.mkdir(path.join(dir, ...relative.split("/")), { recursive: true });
      }
      for (const doc of plannedDocs) {
        const target = path.join(dir, ...doc.relative.split("/"));
        await fs.mkdir(path.dirname(target), { recursive: true });
        await fs.writeFile(target, doc.content, "utf8");
      }
    } catch (error) {
      try {
        await fs.rm(dir, { recursive: true, force: true });
      } catch {
        // Best-effort cleanup of the directory created above.
      }
      throw error;
    }
    return { path: path.join(dir, "SKILL.md") };
  }

  /**
   * Import a skill from a `.zip` that packs a whole skill directory.
   *
   * Expected layout: one top-level directory containing `SKILL.md` plus any
   * resources (`references/`, `scripts/`, `assets/`, …). A bare `SKILL.md`
   * at the archive root is rejected because the whole directory must be
   * packed, not the single Markdown file.
   */
  async function importArchive({ cwd, scope, filename, dataBase64 }) {
    if (typeof dataBase64 !== "string" || dataBase64.trim() === "")
      throw httpError("archive data is required");
    const cleanBase64 = dataBase64.replace(/\s+/g, "");
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(cleanBase64) || cleanBase64.length % 4 !== 0)
      throw httpError("archive data is not valid base64");
    if (
      typeof filename === "string" &&
      filename !== "" &&
      !/\.zip$/i.test(filename)
    )
      throw httpError("only .zip archives are supported");
    const archive = Buffer.from(cleanBase64, "base64");
    if (archive.length === 0) throw httpError("archive is empty");
    if (archive.length > MAX_ARCHIVE_BYTES)
      throw httpError(
        `archive is too large (max ${MAX_ARCHIVE_BYTES / 1024 / 1024} MB)`,
        413,
      );
    let entries;
    try {
      entries = readZipEntries(archive, {
        maxEntries: MAX_ARCHIVE_ENTRIES,
        maxTotalBytes: MAX_ARCHIVE_TOTAL_BYTES,
        maxFileBytes: MAX_ARCHIVE_FILE_BYTES,
      });
    } catch (error) {
      throw httpError(`invalid zip archive: ${error?.message ?? String(error)}`);
    }
    const ignored = (entryPath) =>
      entryPath === "__MACOSX" ||
      entryPath.startsWith("__MACOSX/") ||
      entryPath.endsWith("/.DS_Store") ||
      entryPath === ".DS_Store" ||
      entryPath.endsWith("/Thumbs.db") ||
      entryPath === "Thumbs.db";
    const useful = entries.filter((entry) => !ignored(entry.path));
    const skillFiles = useful.filter(
      (entry) => !entry.directory && /^[^/]+\/SKILL\.md$/.test(entry.path),
    );
    if (skillFiles.length === 0) {
      if (useful.some((entry) => !entry.directory && entry.path === "SKILL.md"))
        throw httpError(
          "invalid archive layout: pack the whole skill directory (top-level folder such as my-skill/SKILL.md with its resources); do not zip the standalone SKILL.md file",
        );
      throw httpError(
        "archive does not contain a skill directory with SKILL.md",
      );
    }
    if (skillFiles.length > 1)
      throw httpError("archive contains more than one skill directory");
    const topDir = skillFiles[0].path.split("/")[0];
    const prefix = `${topDir}/`;
    for (const entry of useful) {
      if (entry.directory && entry.path === topDir) continue;
      if (!entry.path.startsWith(prefix))
        throw httpError(
          `archive has unexpected top-level entry "${entry.path}"; pack only one skill directory`,
        );
    }
    const rawSkill = skillFiles[0].data.toString("utf8");
    const parsed = parseSkillText(rawSkill);
    if (!parsed.ok) throw httpError(`SKILL.md is invalid: ${parsed.error}`);
    const name = parsed.name;
    const root = creationRoot(cwd, scope);
    if (root === undefined) throw httpError("skill root unavailable");
    const dir = path.join(root.path, name);
    const flat = path.join(root.path, `${name}.md`);
    await fs.mkdir(root.path, { recursive: true });
    if (existsSync(dir) || existsSync(flat))
      throw httpError("a skill with this name already exists");
    const temp = await fs.mkdtemp(path.join(root.path, ".handy-import-"));
    try {
      for (const entry of useful) {
        const relative =
          entry.path === topDir ? "" : entry.path.slice(prefix.length);
        if (relative === "") continue;
        const target = path.join(temp, ...relative.split("/"));
        if (!isInside(temp, target))
          throw httpError(`invalid entry path: ${entry.path}`);
        if (entry.directory) {
          await fs.mkdir(target, { recursive: true });
          continue;
        }
        await fs.mkdir(path.dirname(target), { recursive: true });
        await fs.writeFile(target, entry.data);
      }
      if (existsSync(dir) || existsSync(flat))
        throw httpError("a skill with this name already exists");
      await fs.rename(temp, dir);
    } catch (error) {
      await fs.rm(temp, { recursive: true, force: true }).catch(() => {});
      throw error;
    }
    return {
      path: path.join(dir, "SKILL.md"),
      name,
      files: useful.filter((entry) => !entry.directory).length,
    };
  }

  function entryRootWritable(entry, root) {
    return root.writable === true && entry.writable === true;
  }

  async function remove({ cwd, path: entryPath }) {
    const { entry, root } = await findEntry(cwd, entryPath);
    if (!root.writable || !entryRootWritable(entry, root))
      throw httpError("skill is read-only", 403);
    if (entry.kind === "directory") {
      if (!isInside(root.path, entry.dir))
        throw httpError("refusing to delete outside the skill root");
      await fs.rm(entry.dir, { recursive: true });
    } else {
      if (!isInside(root.path, entry.path))
        throw httpError("refusing to delete outside the skill root");
      await fs.unlink(entry.path);
    }
    return { ok: true };
  }

  async function setInvocation({ cwd, path: entryPath, modelInvocable, userInvocable }) {
    const { entry, root } = await findEntry(cwd, entryPath);
    if (!root.writable || !entryRootWritable(entry, root))
      throw httpError("skill is read-only", 403);
    let next = String(entry.content ?? "");
    if (typeof modelInvocable === "boolean") {
      next = setFrontmatterFlag(
        next,
        "disable-model-invocation",
        modelInvocable ? null : "true",
      );
    }
    if (typeof userInvocable === "boolean") {
      next = setFrontmatterFlag(
        next,
        "user-invocable",
        userInvocable ? null : "false",
      );
    }
    const parsed = parseSkillText(next);
    if (!parsed.ok) throw httpError(parsed.error ?? "invalid skill content");
    await fs.writeFile(entry.path, next, "utf8");
    return { path: entry.path };
  }

  return {
    list,
    save,
    remove,
    setInvocation,
    importArchive,
    tree,
    readFile,
    writeFile,
    makeDir,
    deleteDoc,
    layout,
  };
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.statusCode = status;
  res.setHeader("content-type", "application/json; charset=utf-8");
  res.setHeader("cache-control", "no-store");
  res.end(body);
}

function readJsonBody(req, maxBytes = MAX_BODY_BYTES) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    let settled = false;
    req.on("data", (chunk) => {
      if (settled) return;
      size += chunk.length;
      if (size > maxBytes) {
        settled = true;
        reject(httpError("request body is too large", 413));
        req.destroy?.();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (settled) return;
      settled = true;
      try {
        const text = Buffer.concat(chunks).toString("utf8");
        const parsed = JSON.parse(text);
        if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed))
          throw new Error("body must be a JSON object");
        resolve(parsed);
      } catch (error) {
        reject(httpError(error?.message ?? "invalid JSON body"));
      }
    });
    req.on("error", (error) => {
      if (settled) return;
      settled = true;
      reject(error);
    });
  });
}

/** Create the owner-only HTTP handler backing the browser Skills manager. */
function createSkillsHandler(manager) {
  return async (req, res, peer) => {
    if (peer?.principal?.kind !== "owner") {
      sendJson(res, 403, { ok: false, error: "owner access required" });
      return;
    }
    const url = new URL(String(req.url ?? "/"), "http://localhost");
    const action = url.pathname.slice(SKILLS_ROUTE.length).replace(/^\/+/, "");
    const cwdParam = url.searchParams.get("cwd") ?? undefined;
    if (cwdParam !== undefined && !path.isAbsolute(cwdParam)) {
      sendJson(res, 400, { ok: false, error: "cwd must be an absolute path" });
      return;
    }
    try {
      if (action === "list") {
        if (req.method !== "GET" && req.method !== "HEAD") {
          sendJson(res, 405, { ok: false, error: "method not allowed" });
          return;
        }
        const result = await manager.list(cwdParam);
        sendJson(res, 200, { ok: true, ...result });
        return;
      }
      if (action === "tree" || action === "file") {
        if (req.method !== "GET" && req.method !== "HEAD") {
          sendJson(res, 405, { ok: false, error: "method not allowed" });
          return;
        }
        const skillPath = url.searchParams.get("path") ?? "";
        if (action === "tree") {
          const result = await manager.tree({ cwd: cwdParam, path: skillPath });
          sendJson(res, 200, { ok: true, ...result });
        } else {
          const result = await manager.readFile({
            cwd: cwdParam,
            path: skillPath,
            relativePath: url.searchParams.get("relative") ?? "",
          });
          sendJson(res, 200, { ok: true, ...result });
        }
        return;
      }
      if (
        ![
          "save",
          "delete",
          "invocation",
          "import",
          "doc/save",
          "doc/delete",
          "dir/create",
        ].includes(action)
      ) {
        sendJson(res, 404, { ok: false, error: "unknown skills action" });
        return;
      }
      if (req.method !== "POST") {
        sendJson(res, 405, { ok: false, error: "method not allowed" });
        return;
      }
      const essence = String(req.headers["content-type"] ?? "")
        .split(";", 1)[0]
        .trim()
        .toLowerCase();
      if (essence !== "application/json") {
        sendJson(res, 415, { ok: false, error: "content-type must be application/json" });
        return;
      }
      const body = await readJsonBody(
        req,
        action === "import" ? MAX_ARCHIVE_BODY_BYTES : MAX_BODY_BYTES,
      );
      const cwd = typeof body.cwd === "string" ? body.cwd : undefined;
      if (cwd !== undefined && !path.isAbsolute(cwd)) {
        sendJson(res, 400, { ok: false, error: "cwd must be an absolute path" });
        return;
      }
      let result;
      if (action === "save") {
        result = await manager.save({ ...body, cwd });
      } else if (action === "delete") {
        result = await manager.remove({ cwd, path: body.path });
      } else if (action === "import") {
        result = await manager.importArchive({
          cwd,
          scope: body.scope,
          filename: body.filename,
          dataBase64: body.dataBase64,
        });
      } else if (action === "doc/save") {
        result = await manager.writeFile({
          cwd,
          path: body.path,
          relativePath: body.relativePath,
          content: body.content,
        });
      } else if (action === "doc/delete") {
        result = await manager.deleteDoc({
          cwd,
          path: body.path,
          relativePath: body.relativePath,
        });
      } else if (action === "dir/create") {
        result = await manager.makeDir({
          cwd,
          path: body.path,
          relativePath: body.relativePath,
        });
      } else {
        result = await manager.setInvocation({
          cwd,
          path: body.path,
          modelInvocable: body.modelInvocable,
          userInvocable: body.userInvocable,
        });
      }
      sendJson(res, 200, { ok: true, ...result });
    } catch (error) {
      const status = Number.isInteger(error?.status) ? error.status : 500;
      sendJson(res, status, { ok: false, error: error?.message ?? String(error) });
    }
  };
}

/** Install the Skills routes on the DSH web server. */
function installSkillsHost(ctx) {
  const manager = createSkillsManager({
    getRegistry: () => ctx.get?.("skills") ?? ctx.skills,
  });
  ctx.inject(["webServer"], (scope) => {
    scope.effect(
      () =>
        scope.webServer.register({
          kind: "prefix",
          path: SKILLS_ROUTE,
          auth: "required",
          handler: createSkillsHandler(manager),
        }),
      "dsh-handy: skills management route",
    );
  });
}

export {
  createSkillsManager,
  createSkillsHandler,
  installSkillsHost,
  parseSkillText,
  setFrontmatterFlag,
  buildSkillContent,
};
