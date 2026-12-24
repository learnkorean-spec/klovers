import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { de } from "@/i18n/deRuntime";
import { logEngagementEvent } from "@/lib/leadTracking";
import { COURSE_LANGUAGES, courseHref, type CourseLanguage } from "@/lib/courses";

/**
 * One row under the header with every course language, the same on every
 * course, price and trial page (Re, 24 Dec 2026). It keeps the visitor on the
 * same step: from Korean prices to Hungarian prices, from trial to trial.
 */
const CourseLanguageBar = ({ current, target = "page", className = "" }: {
  current: CourseLanguage;
  target?: "page" | "trial" | "pricing";
  className?: string;
}) => {
  const { language } = useLanguage();
  const isAr = language === "ar";
  const isId = language === "id";
  const currentRef = useRef<HTMLLIElement>(null);

  // On a narrow phone the last language can sit outside the row.
  useEffect(() => {
    const li = currentRef.current;
    const row = li?.parentElement;
    if (li && row && row.scrollWidth > row.clientWidth) row.scrollLeft = li.offsetLeft - (row.clientWidth - li.offsetWidth) / 2;
  }, []);

  return (
    <nav
      aria-label={isAr ? "لغات الدورات" : isId ? "Bahasa kursus" : de("Course languages")}
      className={`border-b border-foreground/10 bg-background ${className}`}
    >
      <ul className="relative mx-auto flex max-w-6xl items-center gap-1 overflow-x-auto px-3 py-1 [scrollbar-width:none] sm:justify-center sm:gap-2">
        {COURSE_LANGUAGES.map((l) => {
          const active = l.key === current;
          return (
            <li key={l.key} ref={active ? currentRef : undefined} className="shrink-0">
              <Link
                to={courseHref(l[target], language)}
                aria-current={active ? "page" : undefined}
                onClick={() => {
                  if (!active) {
                    try { void logEngagementEvent({ source_type: "sister_site", cta_label: `language_bar_${current}_to_${l.key}`, metadata: { target } }); } catch { /* never block the click */ }
                  }
                }}
                className={`inline-flex min-h-11 items-center rounded-full px-3 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:px-4 ${
                  active ? "bg-klovers-yellow text-charcoal" : "text-foreground/75 hover:bg-muted hover:text-foreground"
                }`}
              >
                {isAr ? l.ar : isId ? l.id : de(l.en)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default CourseLanguageBar;
