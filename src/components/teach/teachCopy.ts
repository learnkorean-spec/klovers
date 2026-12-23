import { useLanguage } from "@/contexts/LanguageContext";
import { de } from "@/i18n/deRuntime";
import { supabase } from "@/integrations/supabase/client";
import { isOther, subjectName } from "@/lib/teacherSubjects";
import type { Availability, Day, Part } from "@/lib/teacherCourses";

/** One string in the visitor's language: English, Arabic, Bahasa, German (de.json). */
export const useTr = () => {
  const { language } = useLanguage();
  const tr = (en: string, ar: string, id: string) => (language === "ar" ? ar : language === "id" ? id : de(en));
  return { tr, isAr: language === "ar", language };
};

export type Tr = ReturnType<typeof useTr>["tr"];

export const dayName = (d: Day, tr: Tr) =>
  ({
    sat: tr("Sat", "السبت", "Sab"), sun: tr("Sun", "الأحد", "Min"), mon: tr("Mon", "الاثنين", "Sen"),
    tue: tr("Tue", "الثلاثاء", "Sel"), wed: tr("Wed", "الأربعاء", "Rab"), thu: tr("Thu", "الخميس", "Kam"),
    fri: tr("Fri", "الجمعة", "Jum"),
  })[d];

export const partName = (p: Part, tr: Tr) =>
  ({
    morning: tr("Morning", "صباحًا", "Pagi"), afternoon: tr("Afternoon", "ظهرًا", "Siang"), evening: tr("Evening", "مساءً", "Malam"),
  })[p];

export const languageLabel = (key: string, tr: Tr, language = "en"): string =>
  isOther(key) ? subjectName(key, language) : ({
    korean: tr("Korean", "الكورية", "Korea"), english: tr("English", "الإنجليزية", "Inggris"),
    arabic: tr("Arabic", "العربية", "Arab"), hungarian: tr("Hungarian", "المجرية", "Hungaria"),
  } as Record<string, string>)[key] ?? key;

export type PortalStep = {
  key: string; title_en: string; title_ar: string; scope: "general" | "per_course";
  owner: "teacher" | "admin"; course: string; done: boolean;
};
export type PortalTeacher = {
  kind: "teacher";
  teacher: {
    full_name: string; status: "onboarding" | "active" | "paused"; track: "new" | "experienced";
    photo_url: string | null; bio: string | null; timezone: string | null; availability: Availability;
  };
  courses: { course_level_key: string; status: string }[];
  steps: PortalStep[];
};
export type PortalApplication = {
  kind: "application";
  application: { full_name: string; status: "new" | "reviewing" | "accepted" | "rejected"; languages: string[]; course_levels: string[]; created_at: string };
};

/** Calls the teacher-onboarding function. Throws with the server's short code ("not_found", "busy", ...). */
export async function callTeacherApi<T>(body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke("teacher-onboarding", { body });
  if (error) {
    let code = "server";
    try { code = (await (error as { context?: Response }).context?.json())?.error ?? code; } catch { /* not a JSON answer */ }
    throw new Error(code);
  }
  return data as T;
}
