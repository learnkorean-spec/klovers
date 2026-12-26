import { useEffect, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";

/**
 * The English teaching text of a lesson (grammar notes, exercise questions and
 * explanations, sentence translations) in the visitor's language. The database
 * holds it in English only, so the translations live in
 * src/i18n/lessonNotes/<lang>.json and are downloaded only with a lesson. A text
 * with no translation stays in English.
 */
type Table = Record<string, string>;

const loaders: Record<string, () => Promise<{ default: Table }>> = {
  ar: () => import("./lessonNotes/ar.json"),
  de: () => import("./lessonNotes/de.json"),
  zh: () => import("./lessonNotes/zh.json"),
  id: () => import("./lessonNotes/id.json"),
};
const tables: Record<string, Table> = {};

export const useLessonNotes = () => {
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
  return (text?: string | null): string => tables[language]?.[text ?? ""] ?? text ?? "";
};
