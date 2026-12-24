/**
 * Searchable conversation messages extracted from the durable Session log.
 *
 * Only real user prompts and finalized assistant text are indexed. Reasoning
 * blocks, tool calls, tool results, runtime context, and stream records are
 * deliberately left out so matches stay on the visible question/answer path.
 */
import { eventOf } from "./session.js";

function contentText(content) {
  if (!Array.isArray(content)) return "";
  const parts = [];
  for (const block of content) {
    if (
      block !== null &&
      typeof block === "object" &&
      block.type === "text" &&
      typeof block.text === "string" &&
      block.text.trim() !== ""
    ) {
      parts.push(block.text);
    }
  }
  return parts.join("\n").trim();
}

/**
 * Flatten a loaded Session event window into searchable user/assistant
 * messages, ordered by turn and then event sequence.
 * @param entries - Session event-source entries.
 * @returns messages with turn, role, text, sequence, and time.
 */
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
      time: pending.time ?? null,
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
      if (source !== undefined && source !== null && source.kind !== "user")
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
        time: event.time ?? null,
      });
    }
  }

  return messages.sort(
    (left, right) =>
      left.turn - right.turn ||
      left.seq - right.seq ||
      (left.role === "user" ? -1 : 1),
  );
}

function makeSnippet(text, index, matchLength, radius = 52) {
  const start = Math.max(0, index - radius);
  const end = Math.min(text.length, index + matchLength + radius);
  const before = text.slice(start, index).replace(/\s+/g, " ");
  const match = text.slice(index, index + matchLength);
  const after = text.slice(index + matchLength, end).replace(/\s+/g, " ");
  return {
    before: `${start > 0 ? "…" : ""}${before}`,
    match,
    after: `${after}${end < text.length ? "…" : ""}`,
  };
}

/**
 * Find case-insensitive literal occurrences in the collected messages.
 * @param messages - result of collectSearchableMessages.
 * @param rawQuery - user keyword.
 * @returns matching messages in conversation order plus occurrence totals.
 */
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
    for (;;) {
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
      snippet: makeSnippet(message.text, first, query.length),
    });
  }
  return { query, results, totalMatches };
}

export { collectSearchableMessages, searchMessages };
