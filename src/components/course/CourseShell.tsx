import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Globe } from "lucide-react";
import Footer from "@/components/Footer";
import OtherCourses from "@/components/OtherCourses";
import { useLanguage } from "@/contexts/LanguageContext";
import { COURSE_LANGUAGES, courseHref } from "@/lib/courses";
import { COURSE_BRAND, type SisterCourse } from "@/lib/courseBrand";

/** Site language for these pages: Arabic, or English for everyone else. */
export function useCourseLang() {
  const { language, toggleLanguage } = useLanguage();
  const isAr = language === "ar";
  return {
    isAr, toggleLanguage,
    lang: (isAr ? "ar" : "en") as "ar" | "en",
    tr: (en: string, ar: string) => (isAr ? ar : en),
    at: (path: string) => courseHref(path, language),
  };
}

/**
 * The frame of the level, level test and practice pages of the English, Arabic
 * and Hungarian courses: brand header, the same four links, one trial button.
 */
export default function CourseShell({ course, active, children }: {
  course: SisterCourse; active: "levels" | "test" | "practice"; children: ReactNode;
}) {
  const { isAr, tr, at, toggleLanguage } = useCourseLang();
  const brand = COURSE_BRAND[course];
  const site = COURSE_LANGUAGES.find((l) => l.key === course)!;
  const links = [
    ["levels", brand.levels, tr("Levels", "المستويات")],
    ["test", `/placement-test/${course}`, tr("Level test", "اختبار المستوى")],
    ["practice", `/practice/${course}`, tr("Practice", "تدريب")],
  ] as const;
  return (
    <div dir={isAr ? "rtl" : "ltr"} className="min-h-screen" style={{ backgroundColor: brand.paper, color: brand.ink }}>
      <header className="border-b-4 text-white" style={{ backgroundColor: brand.ink, borderColor: brand.accent }}>
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2">
          <Link to={at(site.page)} className="inline-flex min-h-11 items-center text-xl font-extrabold">{brand.name}</Link>
          <button type="button" onClick={toggleLanguage} className="flex min-h-11 items-center gap-1.5 text-sm">
            <Globe className="h-4 w-4" aria-hidden="true" />{isAr ? "English" : "العربية"}
          </button>
          <nav className="flex w-full gap-4 text-sm" aria-label={brand.name}>
            {links.map(([key, to, label]) => (
              <Link key={key} to={at(to)} aria-current={key === active ? "page" : undefined}
                className="inline-flex min-h-11 items-center font-bold" style={key === active ? { color: brand.accent } : undefined}>{label}</Link>
            ))}
          </nav>
        </div>
      </header>
      <main id="main-content" className="mx-auto max-w-3xl space-y-4 px-4 py-6">
        {children}
        <Link to={at(site.trial)} className="flex min-h-12 items-center justify-center rounded-full px-4 text-center font-bold"
          style={{ backgroundColor: brand.ink, color: brand.accent }}>
          {tr("Book a free trial", "احجز حصة تجريبية مجانية")}
        </Link>
      </main>
      <OtherCourses current={course} />
      <Footer />
    </div>
  );
}
