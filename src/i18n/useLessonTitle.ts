import { useEffect, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";

/**
 * The title or description of a lesson (textbook_lessons) in the visitor's
 * language. Arabic comes from the database (title_ar, description_ar), the other
 * languages from src/i18n/lessonTitles/<lang>.json. A lesson with no translation
 * keeps its English title.
 */
type Table = Record<string, string>;

const loaders: Record<string, () => Promise<{ default: Table }>> = {
  de: () => import("./lessonTitles/de.json"),
  zh: () => import("./lessonTitles/zh.json"),
  id: () => import("./lessonTitles/id.json"),
};
const tables: Record<string, Table> = {};

export const useLessonTitle = () => {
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
  return (en?: string | null, ar?: string | null): string =>
    (language === "ar" && ar) || tables[language]?.[en ?? ""] || en || "";
};
