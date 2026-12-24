/**
 * Minimal ZIP reader used for skill archive import.
 *
 * Parses the central directory, supports stored (0) and deflated (8) entries,
 * enforces entry/byte limits, rejects symlinks, encrypted entries, absolute
 * paths, and traversal segments, and verifies CRC32 of every extracted file.
 * ZIP64 archives are rejected as skill directories never approach that size.
 */
import { inflateRawSync } from "node:zlib";

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buffer) {
  let c = 0xffffffff;
  for (let i = 0; i < buffer.length; i += 1) {
    c = CRC_TABLE[(c ^ buffer[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

const DEFAULT_LIMITS = {
  maxEntries: 1000,
  maxTotalBytes: 32 * 1024 * 1024,
  maxFileBytes: 16 * 1024 * 1024,
};

function decodeName(bytes, utf8) {
  if (utf8) return bytes.toString("utf8");
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return bytes.toString("latin1");
  }
}

/**
 * Normalize an archive entry name to a POSIX relative path.
 * @param raw - name from the ZIP central directory.
 * @returns normalized relative path without a trailing slash.
 */
function normalizeEntryName(raw) {
  let name = String(raw ?? "").replace(/\\/g, "/");
  while (name.startsWith("./")) name = name.slice(2);
  if (name.includes("\u0000")) throw new Error("entry name contains NUL");
  if (name.startsWith("/") || /^[A-Za-z]:/.test(name))
    throw new Error(`absolute path in archive: ${raw}`);
  const isDirectory = name.endsWith("/");
  const parts = [];
  for (const segment of name.split("/")) {
    if (segment === "" || segment === ".") continue;
    if (segment === "..")
      throw new Error(`path traversal in archive: ${raw}`);
    parts.push(segment);
  }
  if (parts.length === 0) throw new Error(`empty entry name: ${raw}`);
  const normalized = parts.join("/");
  if (normalized.length > 512) throw new Error("entry name too long");
  return { path: normalized, directory: isDirectory };
}

/**
 * Read a ZIP archive into memory.
 * @param buffer - complete archive bytes.
 * @param limits - optional size/entry limits.
 * @returns entries `{ path, directory, data }` in central-directory order.
 */
function readZipEntries(buffer, limits = {}) {
  const maxEntries = limits.maxEntries ?? DEFAULT_LIMITS.maxEntries;
  const maxTotalBytes = limits.maxTotalBytes ?? DEFAULT_LIMITS.maxTotalBytes;
  const maxFileBytes = limits.maxFileBytes ?? DEFAULT_LIMITS.maxFileBytes;
  const data = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer);
  if (data.length < 22) throw new Error("file is not a valid zip archive");
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const minPos = Math.max(0, data.length - 22 - 0xffff);
  let eocd = -1;
  for (let pos = data.length - 22; pos >= minPos; pos -= 1) {
    if (view.getUint32(pos, true) === 0x06054b50) {
      const commentLength = view.getUint16(pos + 20, true);
      if (pos + 22 + commentLength === data.length) {
        eocd = pos;
        break;
      }
    }
  }
  if (eocd < 0) throw new Error("file is not a valid zip archive");
  const diskNumber = view.getUint16(eocd + 4, true);
  const cdStartDisk = view.getUint16(eocd + 6, true);
  const entriesOnDisk = view.getUint16(eocd + 8, true);
  const totalEntries = view.getUint16(eocd + 10, true);
  const cdSize = view.getUint32(eocd + 12, true);
  const cdOffset = view.getUint32(eocd + 16, true);
  if (
    diskNumber !== 0 ||
    cdStartDisk !== 0 ||
    entriesOnDisk !== totalEntries
  )
    throw new Error("multi-volume zip archives are not supported");
  if (
    totalEntries === 0xffff ||
    cdSize === 0xffffffff ||
    cdOffset === 0xffffffff
  )
    throw new Error("ZIP64 archives are not supported");
  if (totalEntries === 0) throw new Error("archive is empty");
  if (totalEntries > maxEntries)
    throw new Error(`archive has too many entries (max ${maxEntries})`);
  if (cdOffset + cdSize > data.length)
    throw new Error("archive central directory is truncated");
  const entries = [];
  let pos = cdOffset;
  let totalUncompressed = 0;
  for (let index = 0; index < totalEntries; index += 1) {
    if (view.getUint32(pos, true) !== 0x02014b50)
      throw new Error("archive central directory is corrupted");
    const flags = view.getUint16(pos + 8, true);
    const method = view.getUint16(pos + 10, true);
    const crc = view.getUint32(pos + 16, true);
    const compressedSize = view.getUint32(pos + 20, true);
    const uncompressedSize = view.getUint32(pos + 24, true);
    const nameLength = view.getUint16(pos + 28, true);
    const extraLength = view.getUint16(pos + 30, true);
    const commentLength = view.getUint16(pos + 32, true);
    const externalAttrs = view.getUint32(pos + 38, true);
    const localOffset = view.getUint32(pos + 42, true);
    if (
      compressedSize === 0xffffffff ||
      uncompressedSize === 0xffffffff ||
      localOffset === 0xffffffff
    )
      throw new Error("ZIP64 archives are not supported");
    if ((flags & 1) !== 0) throw new Error("encrypted entries are not supported");
    if (
      compressedSize > maxFileBytes ||
      uncompressedSize > maxFileBytes
    )
      throw new Error(
        `archive entry exceeds the ${Math.floor(maxFileBytes / 1024 / 1024)} MB file limit`,
      );
    const nameEnd = pos + 46 + nameLength;
    if (nameEnd > data.length)
      throw new Error("archive central directory is truncated");
    const rawName = decodeName(
      data.subarray(pos + 46, nameEnd),
      (flags & 0x800) !== 0,
    );
    const { path, directory } = normalizeEntryName(rawName);
    const unixMode = (externalAttrs >>> 16) & 0o170000;
    if (unixMode === 0o120000)
      throw new Error(`symbolic links are not allowed: ${path}`);
    if (directory) {
      if (uncompressedSize !== 0)
        throw new Error(`directory entry has data: ${path}`);
      entries.push({ path, directory: true, data: Buffer.alloc(0) });
    } else {
      totalUncompressed += uncompressedSize;
      if (totalUncompressed > maxTotalBytes)
        throw new Error(
          `archive expands beyond the ${Math.floor(maxTotalBytes / 1024 / 1024)} MB limit`,
        );
      if (localOffset + 30 > data.length)
        throw new Error("archive local header is truncated");
      if (view.getUint32(localOffset, true) !== 0x04034b50)
        throw new Error("archive local header is corrupted");
      const localNameLength = view.getUint16(localOffset + 26, true);
      const localExtraLength = view.getUint16(localOffset + 28, true);
      const start = localOffset + 30 + localNameLength + localExtraLength;
      if (start + compressedSize > data.length)
        throw new Error("archive entry data is truncated");
      const compressed = data.subarray(start, start + compressedSize);
      let content;
      if (method === 0) {
        if (compressedSize !== uncompressedSize)
          throw new Error(`stored entry size mismatch: ${path}`);
        content = Buffer.from(compressed);
      } else if (method === 8) {
        try {
          content = inflateRawSync(compressed, {
            maxOutputLength: Math.max(1, uncompressedSize),
          });
        } catch (error) {
          throw new Error(`cannot decompress ${path}: ${error?.message ?? error}`);
        }
        if (content.length !== uncompressedSize)
          throw new Error(`decompressed size mismatch: ${path}`);
      } else {
        throw new Error(`unsupported compression method ${method} for ${path}`);
      }
      if (crc32(content) !== crc)
        throw new Error(`CRC mismatch for ${path}`);
      entries.push({ path, directory: false, data: content });
    }
    pos = nameEnd + extraLength + commentLength;
  }
  return entries;
}

export { readZipEntries, crc32, normalizeEntryName };
