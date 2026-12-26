import { deDeep } from "@/i18n/deRuntime";
import { Link, Navigate, useParams } from "react-router-dom";
import { useSEO } from "@/hooks/useSEO";
import { FaqList } from "@/components/PageFaq";
import { levelFaq } from "../../scripts/lib/page-faqs.mjs";
import CourseShell, { useCourseLang } from "@/components/course/CourseShell";
import { COURSE_BRAND } from "@/lib/courseBrand";
import { levelsFor } from "@/lib/courseLevels";
import { COURSE_LEVEL_LABELS, COURSE_LEVEL_SETS, courseLevelMeta, type CourseLevelPage } from "@/content/courseLevelPages";

/** /learn-english/levels and /learn-arabic/levels, one page a level, with /ar twins. */
export default function CourseLevelsPage({ course }: { course: "english" | "arabic" }) {
  const { level: param } = useParams();
  const { lang, isAr, tr, at } = useCourseLang();
  const rawSet = COURSE_LEVEL_SETS[course];
  // Arabic is written in the data; German and Chinese are mapped from the English text.
  const set = (isAr ? rawSet : deDeep(rawSet)) as typeof rawSet;
  const { ink, accent } = COURSE_BRAND[course];
  const level = set.pages.find((l) => l.id === param?.toLowerCase());
  const path = level ? `${set.path}/${level.id}` : set.path;
  const rawLevel = level && rawSet.pages.find((l) => l.id === level.id)!;
  const meta = rawLevel ? deDeep(courseLevelMeta(course, rawLevel, lang)) : set[lang];
  const L = deDeep(COURSE_LEVEL_LABELS[lang]) as (typeof COURSE_LEVEL_LABELS)["en"];
  useSEO({
    title: meta.title, description: meta.description, canonical: `https://kloversegy.com${at(path)}`,
    alternates: { en: `https://kloversegy.com${path}`, ar: `https://kloversegy.com/ar${path}` },
  });
  if (param && !level) return <Navigate to={at(set.path)} replace />;

  const dark = { backgroundColor: ink, color: accent };
  const groups: [string, CourseLevelPage[]][] = course === "english" ? [["", set.pages]] : [
    [tr("Fusha (Modern Standard Arabic)", "الفصحى"), set.pages.filter((l) => l.track === "fusha")],
    [tr("Egyptian Arabic (spoken)", "العامية المصرية"), set.pages.filter((l) => l.track === "egyptian")],
  ];
  const siblings = level ? set.pages.filter((l) => l.track === level.track) : [];
  const open = level && levelsFor(course, level.track).find((l) => l.key === level.key)?.open;
  const enrol = level && `/enroll/${course}?level=${level.key}${level.track ? `&track=${level.track}` : ""}`;
  const list = (title: string, items: string[]) => (
    <section className="rounded-2xl border bg-white p-5">
      <h2 className="text-lg font-bold">{title}</h2>
      <ul className="mt-3 list-disc space-y-1.5 ps-5">{items.map((x) => <li key={x}>{x}</li>)}</ul>
    </section>
  );

  return (
    <CourseShell course={course} active="levels">
      {!level ? (
        <>
          <h1 className="text-3xl font-extrabold">{set[lang].h1}</h1>
          <p className="leading-relaxed">{set[lang].intro}</p>
          {groups.map(([title, pages]) => (
            <section key={title || "all"} className="space-y-3">
              {title && <h2 className="pt-2 text-xl font-bold">{title}</h2>}
              {pages.map((l) => (
                <Link key={l.id} to={at(`${set.path}/${l.id}`)} className="flex gap-4 rounded-2xl border bg-white p-4">
                  <b className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl" style={dark} dir="ltr">{l.code}</b>
                  <span>
                    <b className="block">{l.name[lang]}</b>
                    <span className="block text-sm leading-relaxed">{l.summary[lang]}</span>
                    {l.hours && <span className="mt-1 block text-xs font-bold">{l.hours[lang]}</span>}
                  </span>
                </Link>
              ))}
            </section>
          ))}
        </>
      ) : (
        <>
          <nav className="flex flex-wrap gap-2" aria-label={L.all}>
            {siblings.map((l) => (
              <Link key={l.id} to={at(`${set.path}/${l.id}`)} aria-current={l === level ? "page" : undefined}
                className="inline-flex min-h-11 items-center rounded-full border-2 px-4 text-sm font-bold" style={{ borderColor: ink, ...(l === level ? dark : {}) }} dir="ltr">{l.code}</Link>
            ))}
          </nav>
          <h1 className="text-3xl font-extrabold"><bdi>{level.code}</bdi> · {level.name[lang]}</h1>
          <p className="leading-relaxed">{level.summary[lang]}</p>
          {level.hours && <p><b>{L.hours}: </b>{level.hours[lang]}</p>}
          {list(L.can, level.can[lang])}
          {list(L.learn, level.learn[lang])}
          <section className="rounded-2xl border-2 bg-white p-5" style={{ borderColor: ink }}>
            <h2 className="text-lg font-bold">{L.example}</h2>
            <p dir={set.lang === "ar" ? "rtl" : "ltr"} lang={set.lang} className={`mt-2 text-xl font-bold ${isAr ? "text-right" : "text-left"}`}>{level.example.text}</p>
            <p className="mt-1">{level.example[lang]}</p>
          </section>
          <p className="text-sm leading-relaxed">
            {open
              ? tr("Group classes are open at this level. Private classes are available at every level.", "الحصص الجماعية مفتوحة في هذا المستوى، والحصص الخاصة متاحة في كل المستويات.")
              : tr("Private classes are available at this level now. A group opens when students ask for it.", "الحصص الخاصة متاحة في هذا المستوى الآن، وتُفتح مجموعة عندما يطلبها الطلاب.")}
          </p>
          <Link to={at(enrol!)} className="flex min-h-12 items-center justify-center rounded-full border-2 bg-white px-4 text-center font-bold" style={{ borderColor: ink }}>{L.enrol}</Link>
          <FaqList items={deDeep(levelFaq(course, rawLevel!, lang))} lang={lang} />
        </>
      )}
      <p className="text-xs leading-relaxed">{set[lang].note}</p>
      <Link to={at(`/placement-test/${course}`)} className="flex min-h-12 items-center justify-center rounded-full border-2 bg-white px-4 text-center font-bold" style={{ borderColor: ink }}>{L.test}</Link>
    </CourseShell>
  );
}
