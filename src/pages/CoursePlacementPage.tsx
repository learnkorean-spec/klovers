import { useLanguage } from "@/contexts/LanguageContext";
import { deT, de, deDeep } from "@/i18n/deRuntime";
import { useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { useSEO } from "@/hooks/useSEO";
import CourseShell, { useCourseLang } from "@/components/course/CourseShell";
import { COURSE_BRAND, SISTER_COURSES, levelResultKey, type SisterCourse } from "@/lib/courseBrand";
import { logEngagementEvent } from "@/lib/leadTracking";
import { shuffle } from "@/lib/shuffle";
import { ARABIC_LEVEL_PAGES, ENGLISH_LEVEL_PAGES, PLACEMENT_META } from "@/content/courseLevelPages";
import { HU_LEVELS } from "@/content/hungarianLevels";
import { PASS_PER_LEVEL, PLACEMENT_TESTS, levelsPassed, placedIndex, type PlacementTestKey } from "@/content/coursePlacement";

/**
 * /placement-test/english, /arabic and /hungarian (24 Dec 2026). Runs in the
 * browser only: no account and no email. The result stays in this browser and
 * goes to the teacher with the trial booking.
 */
export default function CoursePlacementPage() {
  useLanguage(); // render again once the reader's language table has loaded
  const { course: raw } = useParams();
  const course = SISTER_COURSES.find((c) => c === raw);
  if (!course) return <Navigate to="/placement-test" replace />;
  return <Test key={course} course={course} />;
}

function Test({ course }: { course: SisterCourse }) {
  const { lang, tr, at } = useCourseLang();
  const { ink, accent, levels: levelsPath } = COURSE_BRAND[course];
  const meta = deDeep(PLACEMENT_META[course][lang]) as (typeof PLACEMENT_META)[typeof course]["en"];
  const path = `/placement-test/${course}`;
  useSEO({
    title: meta.title, description: meta.description, canonical: `https://kloversegy.com${at(path)}`,
    alternates: { en: `https://kloversegy.com${path}`, ar: `https://kloversegy.com/ar${path}` },
  });

  const [test, setTest] = useState<PlacementTestKey | null>(null);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [placed, setPlaced] = useState<{ index: number; zero: boolean } | null>(null);
  const levels = test ? PLACEMENT_TESTS[test] : [];
  const levelNo = Math.floor(answers.length / 4);
  const question = levels[levelNo]?.[answers.length % 4];
  const options = useMemo(() => (question ? shuffle(question.options) : []), [question]);

  const track = test === "fusha" || test === "egyptian" ? test : undefined;
  const pages = course === "english" ? ENGLISH_LEVEL_PAGES : ARABIC_LEVEL_PAGES.filter((l) => l.track === (track ?? "fusha"));
  const nameOf = (i: number) => course === "hungarian"
    ? { id: HU_LEVELS[i].id, code: HU_LEVELS[i].id.toUpperCase(), name: de(HU_LEVELS[i].name[lang]), summary: de(HU_LEVELS[i].summary[lang]), enrol: "/enroll/hungarian" }
    : { id: pages[i].id, code: pages[i].code, name: de(pages[i].name[lang]), summary: de(pages[i].summary[lang]),
      enrol: `/enroll/${course}?level=${pages[i].key}${track ? `&track=${track}` : ""}` };

  const start = (key: PlacementTestKey) => { setTest(key); setAnswers([]); setPlaced(null); };
  const finish = (index: number, zero = false, key = test) => {
    setTest(key); setPlaced({ index, zero });
    const code = ["A1", "A2", "B1", course === "english" ? "B1+" : "B2", "B2"][index];
    try { localStorage.setItem(levelResultKey(course), `${key === "fusha" || key === "egyptian" ? `${key} ` : ""}${code}${zero ? " (from zero)" : ""}`); } catch { /* private window */ }
    void logEngagementEvent({ source_type: "sister_site", cta_label: `level_test_${course}_${code}` });
  };
  const choose = (option: string) => {
    const next = [...answers, option === question!.options[0]];
    setAnswers(next);
    if (next.length % 4) return;
    const results = Array.from({ length: next.length / 4 }, (_, i) => next.slice(i * 4, i * 4 + 4));
    const passed = levelsPassed(results);
    if (passed < results.length || results.length === levels.length) finish(placedIndex(passed, levels.length));
  };

  const button = "flex min-h-12 w-full items-center justify-center rounded-full border-2 px-4 text-center font-bold";
  const dark = { backgroundColor: ink, color: accent, borderColor: ink };
  const result = placed && nameOf(placed.index);
  const targetDir = course === "arabic" ? "rtl" : "ltr";
  const targetLang = course === "arabic" ? "ar" : course === "hungarian" ? "hu" : "en";

  return (
    <CourseShell course={course} active="test">
      <h1 className="text-3xl font-extrabold">{meta.h1}</h1>
      {!test && (
        <>
          <p className="leading-relaxed">{tr(
            "Four questions at each level, easiest first. The test stops at your level, so it takes only a few minutes. No account and no email needed.",
            "أربعة أسئلة في كل مستوى، من الأسهل إلى الأصعب. يتوقف الاختبار عند مستواك، فلا يستغرق سوى دقائق. دون حساب ودون بريد إلكتروني.")}</p>
          {course === "arabic" ? (
            <>
              <button type="button" className={button} style={dark} onClick={() => start("fusha")}>{tr("Test my Fusha", "اختبار الفصحى")}</button>
              <button type="button" className={button} style={dark} onClick={() => start("egyptian")}>{tr("Test my Egyptian Arabic", "اختبار العامية المصرية")}</button>
            </>
          ) : <button type="button" className={button} style={dark} onClick={() => start(course)}>{tr("Start the test", "ابدأ الاختبار")}</button>}
          <button type="button" className={`${button} bg-white`} style={{ borderColor: ink }} onClick={() => finish(0, true, course === "arabic" ? "fusha" : course)}>
            {course === "arabic" ? tr("I cannot read Arabic yet", "لا أقرأ العربية بعد") : tr("I am starting from zero", "سأبدأ من الصفر")}
          </button>
        </>
      )}

      {test && !placed && question && (
        <section className="space-y-4 rounded-2xl border bg-white p-5">
          <p className="text-sm font-bold">{tr("Question", "السؤال")} {answers.length + 1}</p>
          <p className="text-sm">{tr("Choose the right word for the gap.", "اختر الكلمة المناسبة للفراغ.")}</p>
          <p dir={targetDir} lang={targetLang} className="text-center text-2xl font-bold leading-relaxed">{question.q.replace("___", "______")}</p>
          <div className="grid gap-2 sm:grid-cols-2" dir={targetDir} lang={targetLang}>
            {options.map((o) => (
              <button key={`${answers.length}-${o}`} type="button" onClick={() => choose(o)} className="min-h-12 rounded-xl border-2 bg-white px-3 text-lg font-bold" style={{ borderColor: ink }}>{o}</button>
            ))}
          </div>
          <button type="button" className="min-h-11 text-sm underline" onClick={() => choose("")}>{tr("I don't know", "لا أعرف")}</button>
        </section>
      )}

      {placed && result && (
        <section className="space-y-4 rounded-2xl border-2 bg-white p-5" style={{ borderColor: ink }} role="status">
          <p className="font-bold">{placed.zero ? tr("Start here", "ابدأ من هنا") : tr("Your level", "مستواك")}</p>
          <p className="text-3xl font-extrabold"><bdi>{result.code}</bdi> · {result.name}</p>
          <p className="leading-relaxed">{result.summary}</p>
          <p className="text-sm leading-relaxed">{tr(
            deT`This is a quick estimate: ${PASS_PER_LEVEL} right answers out of 4 open the next level. The teacher confirms it with you in the free trial.`,
            `هذا تقدير سريع: ${PASS_PER_LEVEL} إجابات صحيحة من 4 تفتح المستوى التالي. وتؤكده المعلمة معك في الحصة التجريبية المجانية.`)}</p>
          <Link to={at(result.enrol)} className={button} style={dark}>{tr("Choose my classes", "اختر حصصك")}</Link>
          <Link to={at(`${levelsPath}/${result.id}`)} className={button} style={{ borderColor: ink }}>{tr("What I learn at this level", "ماذا أتعلم في هذا المستوى")}</Link>
          <button type="button" className="min-h-11 text-sm underline" onClick={() => { setTest(null); setPlaced(null); setAnswers([]); }}>{tr("Take the test again", "أعد الاختبار")}</button>
        </section>
      )}
    </CourseShell>
  );
}
