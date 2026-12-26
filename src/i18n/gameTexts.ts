// The texts inside the Korean games, in Chinese, German and Arabic (27 Dec 2026).
// They were written in English inside each game file. The table is English text ->
// translation, in its own files so that only visitors of /games download it, and so
// that a word such as "Study" can mean the lesson word here and something else on
// the other pages. A text with no line stays in English.
//
// Words from the lessons (database) have their own tables, see wordLoaders.

const loaders = {
  zh: () => import("./games.zh.json"),
  de: () => import("./games.de.json"),
  ar: () => import("./games.ar.json"),
} as const;

// The meanings of the words in the Korean 1 lessons (lesson_vocabulary.meaning).
// The other books wait until their Korean has been corrected.
const wordLoaders = {
  zh: () => import("./lessonWords.zh.json"),
  de: () => import("./lessonWords.de.json"),
  ar: () => import("./lessonWords.ar.json"),
} as const;

export type GameLanguage = keyof typeof loaders;
const tables: Partial<Record<GameLanguage, Record<string, string>>> = {};
let active: Record<string, string> | undefined;

const hasGameTexts = (lang: string): lang is GameLanguage => lang in loaders;

export const setGameLanguage = (lang: string) => {
  active = hasGameTexts(lang) ? tables[lang] : undefined;
};

export const loadGameTexts = async (lang: string) => {
  if (hasGameTexts(lang)) {
    if (tables[lang]) return;
    const [games, words] = await Promise.all([loaders[lang](), wordLoaders[lang]()]);
    tables[lang] = { ...(words.default as Record<string, string>), ...(games.default as Record<string, string>) };
  }
};

/** The game text in the visitor's language; anything unknown comes back unchanged. */
export function gx<T>(value: T): T {
  return typeof value === "string" ? ((active?.[value] ?? value) as T) : value;
}
