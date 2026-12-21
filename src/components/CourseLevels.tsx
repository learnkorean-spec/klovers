import { useState } from "react";
import { ARABIC_LEVELS, ARABIC_TRACKS, ENGLISH_LEVELS, notifyLevelUrl, type ArabicTrack, type CourseLevel } from "@/lib/courseLevels";

type Tr = (en: string, ar: string) => string;

/**
 * The levels of the English or Arabic course, explained (Re, 22 Dec 2026):
 * CEFR, what you can do by the end, the book, and whether the level has
 * group days now or opens on request.
 */
const CourseLevels = ({ course, tr, accentColor, enrollHref }: {
  course: "english" | "arabic"; tr: Tr; accentColor: string; enrollHref: string;
}) => {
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
    </div>
  );
};

export default CourseLevels;
