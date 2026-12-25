// German ("de", 23 Dec 2026) and Simplified Chinese ("zh", 25 Dec 2026) are
// display languages only, like Bahasa. Each is one flat table, English text ->
// translated text (de.json, zh.json), loaded only when a visitor picks it.
// Anything not in the table stays in English.
//
// The helpers keep their first name, de(): they translate into whichever of
// these languages is active. New UI text needs a line in BOTH tables.

export type FlatLanguage = "de" | "zh";

const dicts: Record<FlatLanguage, Record<string, string>> = { de: {}, zh: {} };
let active: FlatLanguage | null = null;

export const isFlatLanguage = (lang: string): lang is FlatLanguage => lang === "de" || lang === "zh";

export const setFlatLanguage = (lang: string) => {
  active = isFlatLanguage(lang) ? lang : null;
};

export const loadFlatLanguage = async (lang: FlatLanguage) => {
  const table = lang === "de" ? await import("./de.json") : await import("./zh.json");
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
