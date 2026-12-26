/**
 * The World in Chinese and German (27 Dec 2026). The tables are English text ->
 * translation (src/i18n/world.zh.json, world.de.json) and are downloaded only
 * by those visitors. A new English line shows in English until it has a line
 * in the tables; a changed one goes back to English, never to a wrong text.
 *
 * Romanised Korean, Korean and names of keys stay as they are.
 */
const tables: Record<string, Record<string, string>> = {};

export const isWorldTable = (lang: string): lang is "zh" | "de" => lang === "zh" || lang === "de";

export const hasWorldText = (lang: string): boolean => lang in tables;

export const setWorldText = (lang: "zh" | "de", table: Record<string, string>) => {
  tables[lang] = table;
};

/** Fields that are never words for the reader. */
const NOT_TEXT = new Set(["id", "ko", "roman", "voice", "icon", "src", "stop", "layout"]);

/** A copy of an English value with its texts in `lang`; other languages come back as they are. */
export function inWorldLanguage<T>(lang: string, value: T): T {
  const table = tables[lang];
  return table ? (translate(table, value) as T) : value;
}

function translate(table: Record<string, string>, value: unknown): unknown {
  if (typeof value === "string") return table[value] ?? value;
  if (Array.isArray(value)) return value.map((v) => translate(table, v));
  if (typeof value === "function") {
    // "That's {0} won.": the sentence with its numbers left open is the key.
    return (...args: unknown[]) => {
      const key = String(value(...args.map((_, i) => `{${i}}`)));
      const text = table[key];
      return text === undefined ? value(...args) : text.replace(/\{(\d+)\}/g, (_, i) => String(args[Number(i)]));
    };
  }
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, NOT_TEXT.has(k) ? v : translate(table, v)]));
  }
  return value;
}
