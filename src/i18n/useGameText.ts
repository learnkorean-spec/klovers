import { useEffect, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";

/**
 * The lesson text inside the games (meanings, situations, explanations) in the
 * visitor's language. It lives in its own tables, src/i18n/games/<lang>.json,
 * so only someone who opens a game downloads it. A text with no translation,
 * such as a word from the lesson bank, stays as it is.
 *
 * A new line in a game needs an entry in all four tables
 * (src/i18n/__tests__/gameText.test.ts checks it).
 */
type Table = Record<string, string>;
const loaders: Record<string, () => Promise<{ default: Table }>> = {
  ar: () => import("./games/ar.json"),
  de: () => import("./games/de.json"),
  zh: () => import("./games/zh.json"),
  id: () => import("./games/id.json"),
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
