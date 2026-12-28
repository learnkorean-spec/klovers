import { useEffect, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";

/**
 * The English teaching text of a lesson (grammar notes, exercise questions and
 * explanations, sentence translations) in the visitor's language. The database
 * holds it in English only, so the translations live in
 * src/i18n/lessonNotes/<lang>/<n>.json, where n is the lesson id divided by 20,
 * and only the piece that holds the open lesson is downloaded. A text with no
 * translation stays in English.
 */
type Table = Record<string, string>;

export const LESSONS_PER_FILE = 20;
const loaders = import.meta.glob<{ default: Table }>("./lessonNotes/*/*.json");
const tables: Record<string, Table> = {};

export const lessonNotesFile = (language: string, lessonId: number) =>
  `./lessonNotes/${language}/${Math.floor(lessonId / LESSONS_PER_FILE)}.json`;

export const useLessonNotes = (lessonId?: number | null) => {
  const { language } = useLanguage();
  const [, loaded] = useState(0);
  const file = lessonId ? lessonNotesFile(language, lessonId) : "";
  useEffect(() => {
    if (tables[file] || !loaders[file]) return;
    let gone = false;
    loaders[file]()
      .then((m) => { tables[file] = m.default; if (!gone) loaded((n) => n + 1); })
      .catch(() => { /* English stays on screen */ });
    return () => { gone = true; };
  }, [file]);
  return (text?: string | null): string => tables[file]?.[text ?? ""] ?? text ?? "";
};
