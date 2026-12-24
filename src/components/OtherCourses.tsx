import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { de } from "@/i18n/deRuntime";
import { logEngagementEvent } from "@/lib/leadTracking";
import { COURSE_LANGUAGES, courseHref, type CourseLanguage } from "@/lib/courses";
import korean from "@/assets/languages/korean.webp";
import english from "@/assets/languages/english.webp";
import arabic from "@/assets/languages/arabic.webp";
import hungarian from "@/assets/languages/hungarian.webp";

const PHOTOS: Record<CourseLanguage, string> = { korean, english, arabic, hungarian };

/**
 * The other three languages, at the end of every course page (Re, 24 Dec 2026).
 * Each card has the same two actions as the course pages: the course and its
 * free trial.
 */
const OtherCourses = ({ current }: { current: CourseLanguage }) => {
  const { language } = useLanguage();
  const isAr = language === "ar";
  const isId = language === "id";
  const tr = (en: string, ar: string, id: string) => (isAr ? ar : isId ? id : de(en));
  const click = (cta_label: string) => {
    try { void logEngagementEvent({ source_type: "sister_site", cta_label }); } catch { /* never block the click */ }
  };

  return (
    <section aria-labelledby="other-courses-title" className="border-b bg-background px-4 py-16">
      <div className="mx-auto max-w-5xl">
        <h2 id="other-courses-title" className="text-center text-2xl font-bold text-foreground sm:text-3xl">
          {tr("Learn another language with Klovers", "تعلّم لغة أخرى مع كلوفرز", "Belajar bahasa lain bersama Klovers")}
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-sm text-muted-foreground">
          {tr(
            "Every language works the same way: a free trial, then a group or private classes.",
            "كل اللغات بالنظام نفسه: حصة تجريبية مجانية، ثم حصص جماعية أو خاصة.",
            "Semua bahasa memakai cara yang sama: coba gratis, lalu kelas grup atau privat.",
          )}
        </p>
        <ul className="mt-8 grid gap-4 sm:grid-cols-3">
          {COURSE_LANGUAGES.filter((l) => l.key !== current).map((l) => {
            const name = isAr ? l.ar : isId ? l.id : de(l.en);
            return (
              <li key={l.key} className="overflow-hidden rounded-2xl border border-foreground/15 bg-card">
                <img src={PHOTOS[l.key]} alt="" width={800} height={500} loading="lazy" decoding="async" className="aspect-[16/8] w-full object-cover" />
                <div className="p-4">
                  <h3 className="text-lg font-bold text-foreground">{name}</h3>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <Link
                      to={courseHref(l.trial, language)}
                      onClick={() => click(`other_trial_${current}_to_${l.key}`)}
                      aria-label={`${tr("Free trial", "حصة تجريبية مجانية", "Coba gratis")}: ${name}`}
                      className="inline-flex min-h-11 items-center rounded-full bg-klovers-yellow px-4 text-sm font-bold text-charcoal ring-1 ring-charcoal hover:bg-charcoal hover:text-klovers-yellow"
                    >
                      {tr("Free trial", "حصة تجريبية مجانية", "Coba gratis")}
                    </Link>
                    <Link
                      to={courseHref(l.page, language)}
                      onClick={() => click(`other_course_${current}_to_${l.key}`)}
                      aria-label={`${tr("See the course", "تفاصيل الدورة", "Lihat kursus")}: ${name}`}
                      className="inline-flex min-h-11 items-center px-2 text-sm font-bold text-foreground underline underline-offset-4"
                    >
                      {tr("See the course", "تفاصيل الدورة", "Lihat kursus")}
                    </Link>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

export default OtherCourses;
