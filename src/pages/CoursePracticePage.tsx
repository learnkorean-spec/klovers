import { de, deDeep } from "@/i18n/deRuntime";
import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { Volume2 } from "lucide-react";
import { useSEO } from "@/hooks/useSEO";
import { useSpeech } from "@/hooks/useSpeech";
import CourseShell, { useCourseLang } from "@/components/course/CourseShell";
import { COURSE_BRAND, SISTER_COURSES, type SisterCourse } from "@/lib/courseBrand";
import { shuffle } from "@/lib/shuffle";
import { PRACTICE_META } from "@/content/courseLevelPages";
import { PRACTICE_THEMES, type PracticeRow, type PracticeTheme } from "@/content/coursePractice";

/**
 * /practice/english, /arabic and /hungarian (24 Dec 2026): eight topics, and in
 * each one the sentences, then a short exercise. Scores stay in this browser.
 * Sound is the phone's own voice, and the button shows only when it has one.
 */
export default function CoursePracticePage() {
  const { course: raw } = useParams();
  const course = SISTER_COURSES.find((c) => c === raw);
  if (!course) return <Navigate to="/courses" replace />;
  return <Practice key={course} course={course} />;
}

type Column = keyof PracticeRow;
type Task = { kind: "meaning" | "listen"; row: PracticeRow; options: PracticeRow[] } | { kind: "order"; row: PracticeRow; words: string[] };

const wordsOf = (s: string) => s.replace(/[.!?؟]/g, "").trim().split(/\s+/);

/** The exercise for a topic: meanings (or listening), then sentences to put in order. */
function buildTasks(theme: PracticeTheme, column: Column, hasGloss: boolean, hasVoice: boolean): Task[] {
  const pick = (kind: "meaning" | "listen", row: PracticeRow): Task => ({
    kind, row, options: shuffle([row, ...shuffle(theme.rows.filter((x) => x[column] !== row[column])).slice(0, 3)]),
  });
  const rows = shuffle(theme.rows);
  const first: Task[] = [
    ...(hasGloss ? rows.slice(0, 4).map((r) => pick("meaning", r)) : []),
    ...(hasVoice ? rows.slice(hasGloss ? 4 : 0, hasGloss ? 6 : 4).map((r) => pick("listen", r)) : []),
  ];
  const long = shuffle(theme.rows.filter((r) => wordsOf(r[column]).length >= 3)).slice(0, first.length ? 4 : 6);
  return [...first, ...long.map((row): Task => {
    const right = wordsOf(row[column]);
    let words = shuffle(right);
    if (words.join(" ") === right.join(" ")) words = [...right].reverse();
    return { kind: "order", row, words };
  })];
}

const scoreKey = (course: string, column: string, theme: string) => `klovers_practice_${course}_${column}_${theme}`;
const readScore = (key: string) => { try { return localStorage.getItem(key); } catch { return null; } };

function useHasVoice(lang: string) {
  const [has, setHas] = useState(false);
  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const load = () => setHas(window.speechSynthesis.getVoices().some((v) => v.lang.toLowerCase().startsWith(lang)));
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", load);
  }, [lang]);
  return has;
}

function Practice({ course }: { course: SisterCourse }) {
  const { isAr, lang, tr, at } = useCourseLang();
  const { ink, accent } = COURSE_BRAND[course];
  const meta = deDeep(PRACTICE_META[course][lang]) as (typeof PRACTICE_META)[typeof course]["en"];
  const path = `/practice/${course}`;
  useSEO({
    title: meta.title, description: meta.description, canonical: `https://kloversegy.com${at(path)}`,
    alternates: { en: `https://kloversegy.com${path}`, ar: `https://kloversegy.com/ar${path}` },
  });

  const [track, setTrack] = useState<"fusha" | "egyptian">("fusha");
  const column: Column = course === "arabic" ? track : course === "hungarian" ? "hu" : "en";
  const targetLang = course === "arabic" ? "ar" : course === "hungarian" ? "hu" : "en";
  // The meaning is in the site language, unless that is the language being learned.
  const gloss: Column | null = course === "arabic" ? "en" : isAr ? "fusha" : course === "english" ? null : "en";
  const hasVoice = useHasVoice(targetLang);
  const { speak } = useSpeech({ language: course === "arabic" ? "ar-EG" : course === "hungarian" ? "hu-HU" : "en-GB", rate: 0.9, cloud: false });

  const [theme, setTheme] = useState<PracticeTheme | null>(null);
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<PracticeRow | null>(null);
  const [placed, setPlaced] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const task = tasks?.[step];
  const done = !!tasks && step >= tasks.length;
  const scores = useMemo(() => Object.fromEntries(PRACTICE_THEMES.map((t) => [t.id, readScore(scoreKey(course, column, t.id))])), [course, column, theme]); // eslint-disable-line react-hooks/exhaustive-deps

  const targetProps = { lang: targetLang, dir: course === "arabic" ? "rtl" : "ltr" } as const;
  const glossProps = { lang: gloss === "fusha" ? "ar" : "en", dir: gloss === "fusha" ? "rtl" : "ltr" } as const;
  const dark = { backgroundColor: ink, color: accent, borderColor: ink };
  const button = "flex min-h-12 w-full items-center justify-center rounded-full border-2 px-4 text-center font-bold";

  const begin = () => { setTasks(buildTasks(theme!, column, !!gloss, hasVoice)); setStep(0); setScore(0); reset(); };
  const reset = () => { setPicked(null); setPlaced([]); setChecked(false); };
  const isRight = task && (task.kind === "order"
    ? placed.map((i) => task.words[i]).join(" ") === wordsOf(task.row[column]).join(" ")
    : picked === task.row);
  const next = () => {
    const total = score + (isRight ? 1 : 0);
    setScore(total);
    if (step + 1 === tasks!.length) {
      try { localStorage.setItem(scoreKey(course, column, theme!.id), `${total}/${tasks!.length}`); } catch { /* private window */ }
    }
    setStep(step + 1);
    reset();
  };
  const listen = (row: PracticeRow) => hasVoice && (
    <button type="button" onClick={() => speak(row[column])} aria-label={tr("Listen", "استمع")}
      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full" style={dark}><Volume2 className="h-5 w-5" /></button>
  );

  return (
    <CourseShell course={course} active="practice">
      <h1 className="text-3xl font-extrabold">{theme ? de(theme[lang]) : meta.h1}</h1>

      {!theme && (
        <>
          <p className="leading-relaxed">{tr("Choose a topic, read the sentences, then do the short exercise. It is free and needs no account.", "اختر موضوعًا، واقرأ الجمل، ثم حلّ التمرين القصير. مجاني ودون حساب.")}</p>
          {course === "arabic" && (
            <div className="grid grid-cols-2 gap-2">
              {([["fusha", tr("Fusha", "الفصحى")], ["egyptian", tr("Egyptian", "العامية المصرية")]] as const).map(([key, label]) => (
                <button key={key} type="button" aria-pressed={track === key} onClick={() => setTrack(key)} className={button} style={track === key ? dark : { borderColor: ink }}>{label}</button>
              ))}
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            {PRACTICE_THEMES.map((t) => (
              <button key={t.id} type="button" onClick={() => { setTheme(t); setTasks(null); window.scrollTo(0, 0); }} className="flex min-h-16 items-center justify-between gap-3 rounded-2xl border bg-white p-4 text-start">
                <b>{de(t[lang])}</b>{scores[t.id] && <bdi className="text-sm">{scores[t.id]}</bdi>}
              </button>
            ))}
          </div>
          <Link to={at(`/placement-test/${course}`)} className={`${button} bg-white`} style={{ borderColor: ink }}>{tr("Test your level", "اختبر مستواك")}</Link>
        </>
      )}

      {theme && !tasks && (
        <>
          <ul className="space-y-2">
            {theme.rows.map((row) => (
              <li key={row.en} className="flex items-center gap-3 rounded-2xl border bg-white p-4">
                {listen(row)}
                <span className="flex-1">
                  <b className="block text-lg" {...targetProps}>{row[column]}</b>
                  {gloss && <span className="block text-sm" {...glossProps}>{row[gloss]}</span>}
                </span>
              </li>
            ))}
          </ul>
          <button type="button" className={button} style={dark} onClick={begin}>{tr("Start the exercise", "ابدأ التمرين")}</button>
        </>
      )}

      {task && !done && (
        <section className="space-y-4 rounded-2xl border bg-white p-5">
          <p className="text-sm font-bold"><bdi>{step + 1} / {tasks!.length}</bdi></p>
          {task.kind === "order" ? (
            <>
              <p>{tr("Put the words in order.", "رتّب الكلمات.")}</p>
              {gloss && <p className="font-bold" {...glossProps}>{task.row[gloss]}</p>}
              {!gloss && listen(task.row)}
              <div className="flex min-h-14 flex-wrap gap-2 border-b-2 pb-2" style={{ borderColor: ink }} {...targetProps}>
                {placed.map((i, at2) => (
                  <button key={i} type="button" disabled={checked} onClick={() => setPlaced(placed.filter((_, x) => x !== at2))} className="min-h-11 rounded-xl px-3 text-lg font-bold" style={dark}>{task.words[i]}</button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2" {...targetProps}>
                {task.words.map((w, i) => !placed.includes(i) && (
                  <button key={i} type="button" disabled={checked} onClick={() => setPlaced([...placed, i])} className="min-h-11 rounded-xl border-2 px-3 text-lg font-bold" style={{ borderColor: ink }}>{w}</button>
                ))}
              </div>
              {!checked && <button type="button" disabled={placed.length !== task.words.length} onClick={() => setChecked(true)} className={`${button} disabled:opacity-40`} style={dark}>{tr("Check", "تحقّق")}</button>}
            </>
          ) : (
            <>
              <p>{task.kind === "listen" ? tr("Listen and choose what you hear.", "استمع واختر ما تسمعه.") : tr("What does it mean?", "ما معنى هذه الجملة؟")}</p>
              {task.kind === "listen" ? listen(task.row) : <p className="text-2xl font-bold" {...targetProps}>{task.row[column]}</p>}
              <div className="grid gap-2">
                {task.options.map((o) => {
                  const show = task.kind === "listen" ? column : gloss!;
                  const state = !checked ? "" : o === task.row ? "✓ " : o === picked ? "✗ " : "";
                  return (
                    <button key={o.en} type="button" disabled={checked} onClick={() => { setPicked(o); setChecked(true); }}
                      className="min-h-12 rounded-xl border-2 px-3 text-lg font-bold" style={checked && o === task.row ? dark : { borderColor: ink }}
                      {...(task.kind === "listen" ? targetProps : glossProps)}>{state}{o[show]}</button>
                  );
                })}
              </div>
            </>
          )}
          {checked && (
            <div className="space-y-3" role="status">
              <p className="font-bold">{isRight ? tr("Correct.", "إجابة صحيحة.") : tr("Not quite. The right answer:", "ليست صحيحة. الإجابة:")}</p>
              {!isRight && <p className="text-lg font-bold" {...targetProps}>{task.row[column]}</p>}
              <button type="button" className={button} style={dark} onClick={next}>{tr("Next", "التالي")}</button>
            </div>
          )}
        </section>
      )}

      {done && (
        <section className="space-y-4 rounded-2xl border-2 bg-white p-5 text-center" style={{ borderColor: ink }} role="status">
          <p className="text-3xl font-extrabold"><bdi>{score} / {tasks!.length}</bdi></p>
          <p>{score === tasks!.length ? tr("All correct. Try the next topic.", "كل الإجابات صحيحة. جرّب الموضوع التالي.") : tr("Read the sentences once more and try again.", "اقرأ الجمل مرة أخرى ثم أعد التمرين.")}</p>
          <button type="button" className={button} style={dark} onClick={() => { setTasks(null); window.scrollTo(0, 0); }}>{tr("Read the sentences again", "العودة إلى الجمل")}</button>
        </section>
      )}

      {theme && <button type="button" className="min-h-11 text-sm underline" onClick={() => { setTheme(null); setTasks(null); window.scrollTo(0, 0); }}>{tr("All topics", "كل الموضوعات")}</button>}
    </CourseShell>
  );
}
