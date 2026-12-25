import { useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { courseHref } from "@/lib/courses";
import { ARABIC_LEVELS, ARABIC_TRACKS, ENGLISH_LEVELS, notifyLevelUrl, type ArabicTrack, type CourseLevel } from "@/lib/courseLevels";

type Tr = (en: string, ar: string) => string;

/** The level test, the free practice and the trial guide of a course, as buttons. */
export const CourseTools = ({ course, tr, color }: { course: "english" | "arabic" | "hungarian"; tr: Tr; color: string }) => {
  const { language } = useLanguage();
  return (
    <div className="mt-5 flex flex-wrap justify-center gap-3">
      {([[`/placement-test/${course}`, tr("Test your level", "اختبر مستواك")], [`/practice/${course}`, tr("Practise for free", "تدرّب مجانًا")]] as const).map(([to, label]) => (
        <Link key={to} to={courseHref(to, language)} className="inline-flex min-h-11 items-center rounded-full border-2 px-5 text-sm font-semibold" style={{ borderColor: color, color }}>{label}</Link>
      ))}
      {course !== "hungarian" && (
        <a href={`/books/Klovers-${course === "english" ? "English" : "Arabic"}-Trial-Guide-${language === "ar" ? "AR" : "EN"}.pdf`} download target="_blank" rel="noopener"
          className="inline-flex min-h-11 items-center rounded-full border-2 px-5 text-sm font-semibold" style={{ borderColor: color, color }}>{tr("Trial class guide (PDF)", "دليل الحصة التجريبية (PDF)")}</a>
      )}
    </div>
  );
};

/**
 * The levels of the English or Arabic course, explained (Re, 22 Dec 2026):
 * CEFR, what you can do by the end, the book, and whether the level has
 * group days now or opens on request.
 */
const CourseLevels = ({ course, tr, accentColor, enrollHref }: {
  course: "english" | "arabic"; tr: Tr; accentColor: string; enrollHref: string;
}) => {
  const { language } = useLanguage();
  const [track, setTrack] = useState<ArabicTrack>("fusha");
  const levels: CourseLevel[] = course === "english" ? ENGLISH_LEVELS : ARABIC_LEVELS[track];
  const courseName = course === "english" ? "English" : `Arabic ${track === "fusha" ? "Fusha" : "Egyptian"}`;

  return (
    <div className="mb-10" id="levels">
      <h3 className="text-xl font-semibold text-center" style={{ color: accentColor }}>
        {tr("Course levels", "مستويات الدورة")}
      </h3>
      <p className="mt-2 text-center text-sm text-foreground/70">
        {course === "english"
          ? tr(
            "Five levels on the international CEFR scale, taught from Raymond Murphy's Grammar in Use books. Each level is about 3 months of group classes. Not sure of your level? We find it together in the free trial.",
            "خمسة مستويات على المقياس الدولي CEFR، ندرسها من كتب Grammar in Use لريموند مورفي. كل مستوى نحو 3 أشهر من الحصص الجماعية. لست متأكدًا من مستواك؟ نحدده معًا في الحصة التجريبية المجانية.")
          : tr(
            "Two tracks, four levels each on the international CEFR scale, all explained in English. Each level is about 3 months of group classes. Not sure where to start? We decide together in the free trial.",
            "مساران، ولكل منهما أربعة مستويات على المقياس الدولي CEFR، وكل الشرح بالإنجليزية. كل مستوى نحو 3 أشهر من الحصص الجماعية. لست متأكدًا من أين تبدأ؟ نقرر معًا في الحصة التجريبية المجانية.")}
      </p>

      {course === "arabic" && (
        <div className="mt-5 grid gap-2 sm:grid-cols-2" role="tablist">
          {ARABIC_TRACKS.map((t) => (
            <button key={t.key} type="button" role="tab" aria-selected={track === t.key} onClick={() => setTrack(t.key)}
              className="rounded-xl border px-4 py-3 text-start"
              style={track === t.key ? { borderColor: accentColor, backgroundColor: `${accentColor}1a` } : undefined}>
              <div className="font-semibold">{tr(t.name.en, t.name.ar)}</div>
              <div className="text-xs text-foreground/60">{tr(t.about.en, t.about.ar)}</div>
            </button>
          ))}
        </div>
      )}

      <ol className="mt-5 space-y-2">
        {levels.map((l) => (
          <li key={l.key} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-background px-4 py-3">
            <div>
              <p className="font-semibold">
                {tr(l.name.en, l.name.ar)} <span className="text-xs font-normal text-foreground/60">CEFR {l.cefr}</span>
              </p>
              <p className="text-sm text-foreground/70">{tr("By the end: ", "في النهاية: ")}{tr(l.canDo.en, l.canDo.ar)}</p>
              <Link to={courseHref(`/learn-${course}/levels/${course === "arabic" ? `${track}-` : ""}${l.cefr.toLowerCase().replace("+", "-plus")}`, language)}
                className="inline-flex min-h-8 items-center text-xs font-semibold underline">{tr("What you learn", "ماذا تتعلم")}</Link>
              {l.book && <p className="text-xs text-foreground/50" dir="ltr">{l.book}</p>}
            </div>
            {l.open ? (
              <a href={enrollHref} className="rounded-full px-3 py-1 text-xs font-semibold text-white" style={{ backgroundColor: accentColor }}>
                {tr("Open: 2 days a week", "مفتوح: يومان أسبوعيًا")}
              </a>
            ) : (
              <a href={notifyLevelUrl(courseName, l.name.en)} target="_blank" rel="noopener noreferrer"
                className="rounded-full border px-3 py-1 text-xs font-semibold" style={{ borderColor: accentColor, color: accentColor }}>
                {tr("Tell me when it opens", "أخبرني عند فتحه")}
              </a>
            )}
          </li>
        ))}
      </ol>
      <CourseTools course={course} tr={tr} color={accentColor} />
    </div>
  );
};

export default CourseLevels;
