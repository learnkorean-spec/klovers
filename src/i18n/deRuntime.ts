// German ("de", 23 Dec 2026) and Simplified Chinese ("zh", 25 Dec 2026) are
// display languages only, like Bahasa. Each is one flat table, English text ->
// translated text (de.json, zh.json), loaded only when a visitor picks it.
// Anything not in the table stays in English.
//
// The helpers keep their first name, de(): they translate into whichever of
// these languages is active. New UI text needs a line in BOTH tables.
//
// Bahasa ("id", 26 Dec 2026) has its own block in translations.ts and its own
// strings in the pages. id.json only fills what those two leave in English, so
// it is not a "flat language": isFlatLanguage stays false for it.

export type FlatLanguage = "de" | "zh";

type TableLanguage = FlatLanguage | "id";

const dicts: Record<TableLanguage, Record<string, string>> = { de: {}, zh: {}, id: {} };
let active: TableLanguage | null = null;

export const isFlatLanguage = (lang: string): lang is FlatLanguage => lang === "de" || lang === "zh";

/** Languages with an English -> translated table to load. */
export const hasTable = (lang: string): lang is TableLanguage => isFlatLanguage(lang) || lang === "id";

export const setFlatLanguage = (lang: string) => {
  active = hasTable(lang) ? lang : null;
};

export const loadFlatLanguage = async (lang: TableLanguage) => {
  const table = lang === "de" ? await import("./de.json") : lang === "zh" ? await import("./zh.json") : await import("./id.json");
  dicts[lang] = table.default as Record<string, string>;
};

/** The active flat language's text for an English UI string; unchanged otherwise. */
export function de<T>(value: T): T {
  if (!active || typeof value !== "string") return value;
  return (dicts[active][value] ?? value) as T;
}

/** Template version: the table key is the English text with {0}, {1}, ... */
export function deT(parts: TemplateStringsArray, ...vals: unknown[]): string {
  const key = parts.reduce((s, p, i) => s + (i ? `{${i - 1}}` : "") + p, "");
  return de(key).replace(/\{(\d+)\}/g, (_, i) => String(vals[Number(i)]));
}

/** Walk a translations.ts value (string, list or object) into the active flat language. */
export function deDeep(value: any): any {
  if (!active) return value;
  if (typeof value === "string") return de(value);
  if (Array.isArray(value)) return value.map(deDeep);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, deDeep(v)]));
  }
  return value;
}
