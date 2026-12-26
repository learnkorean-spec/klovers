// The texts inside the Korean games, in Chinese, German and Arabic (27 Dec 2026).
// They were written in English inside each game file. The table is English text ->
// translation, in its own files so that only visitors of /games download it, and so
// that a word such as "Study" can mean the lesson word here and something else on
// the other pages. A text with no line stays in English.
//
// Words that come from a student's own lessons (database) are not in the table.

const loaders = {
  zh: () => import("./games.zh.json"),
  de: () => import("./games.de.json"),
  ar: () => import("./games.ar.json"),
} as const;

export type GameLanguage = keyof typeof loaders;
const tables: Partial<Record<GameLanguage, Record<string, string>>> = {};
let active: Record<string, string> | undefined;

const hasGameTexts = (lang: string): lang is GameLanguage => lang in loaders;

export const setGameLanguage = (lang: string) => {
  active = hasGameTexts(lang) ? tables[lang] : undefined;
};

export const loadGameTexts = async (lang: string) => {
  if (hasGameTexts(lang)) tables[lang] ??= (await loaders[lang]()).default as Record<string, string>;
};

/** The game text in the visitor's language; anything unknown comes back unchanged. */
export function gx<T>(value: T): T {
  return typeof value === "string" ? ((active?.[value] ?? value) as T) : value;
}
