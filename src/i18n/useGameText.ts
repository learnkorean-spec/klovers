import { useEffect, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";

/**
 * The lesson text inside the games (meanings, situations, explanations) in the
 * visitor's language. It lives in its own tables, src/i18n/games/<lang>.json,
 * so only someone who opens a game or a lesson downloads it. A text with no
 * translation stays as it is.
 *
 * A new line in a game needs an entry in all four tables
 * (src/i18n/__tests__/gameText.test.ts checks it).
 */
type Table = Record<string, string>;
type File = Promise<{ default: Table }>;

/** The games' own lines, then the meanings of the lesson words (lesson_vocabulary.meaning). */
const both = async (games: File, words: File) => ({ default: { ...(await words).default, ...(await games).default } });

const loaders: Record<string, () => Promise<{ default: Table }>> = {
  ar: () => both(import("./games/ar.json"), import("./lessonWords/ar.json")),
  de: () => both(import("./games/de.json"), import("./lessonWords/de.json")),
  zh: () => both(import("./games/zh.json"), import("./lessonWords/zh.json")),
  id: () => both(import("./games/id.json"), import("./lessonWords/id.json")),
};
const tables: Record<string, Table> = {};

export const useGameText = () => {
  const { language } = useLanguage();
  const [, loaded] = useState(0);
  useEffect(() => {
    if (tables[language] || !loaders[language]) return;
    let gone = false;
    loaders[language]()
      .then((m) => { tables[language] = m.default; if (!gone) loaded((n) => n + 1); })
      .catch(() => { /* English stays on screen */ });
    return () => { gone = true; };
  }, [language]);
  return (text: string): string => tables[language]?.[text] ?? text;
};
