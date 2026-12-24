/**
 * Key-information model helpers.
 *
 * The interactive UI for key information now lives inside the prompt template
 * center (see prompt-templates.js); this module only builds the injection text
 * and preset definitions from the per-session `state.keyInfo` items.
 */
import { fmt } from "./i18n.js";

/** Preset seeds offered when adding a new key-information item. */
export function keyInfoPresets(t) {
  return [
    {
      key: "target",
      label: t("keyInfo.presetTarget"),
      seed: { name: t("keyInfo.presetTarget") },
    },
    {
      key: "ssh",
      label: t("keyInfo.presetSsh"),
      seed: { name: t("keyInfo.presetSsh") },
    },
    {
      key: "web",
      label: t("keyInfo.presetWeb"),
      seed: { name: t("keyInfo.presetWeb") },
    },
    {
      key: "db",
      label: t("keyInfo.presetDb"),
      seed: { name: t("keyInfo.presetDb") },
    },
  ];
}

/**
 * Build the prompt text injected for the given key-information items.
 * Items without a value are skipped.
 */
export function buildKeyInjection(items, t) {
  const lines = [t("keyInfo.injectPreamble")];
  for (const item of items) {
    const name =
      item.name.trim() === "" ? t("keyInfo.untitled") : item.name.trim();
    const value = item.value.trim();
    if (value === "") continue;
    lines.push(fmt(t, "keyInfo.injectItem", { name, value }));
    if (item.note.trim() !== "") {
      lines.push(fmt(t, "keyInfo.injectNote", { note: item.note.trim() }));
    }
  }
  return lines.join("\n");
}
