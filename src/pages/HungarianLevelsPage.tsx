import SiteLanguageMenu from "@/components/SiteLanguageMenu";
import { de, deDeep } from "@/i18n/deRuntime";
import { Link, Navigate, useParams } from "react-router-dom";
import { useSEO } from "@/hooks/useSEO";
import { useLanguage } from "@/contexts/LanguageContext";
import Footer from "@/components/Footer";
import { FaqList } from "@/components/PageFaq";
import { levelFaq } from "../../scripts/lib/page-faqs.mjs";
import { CourseTools } from "@/components/CourseLevels";
import { HU_LEVELS, HU_LEVELS_META, HU_LEVELS_PATH, HU_LEVEL_LABELS, huLevelMeta } from "@/content/hungarianLevels";

/** /learn-hungarian/levels and /learn-hungarian/levels/:level, with /ar twins. */
export default function HungarianLevelsPage() {
  const { level: param } = useParams();
  const { language } = useLanguage();
  const lang = language === "ar" ? "ar" : "en";
  const levels = (lang === "ar" ? HU_LEVELS : deDeep(HU_LEVELS)) as typeof HU_LEVELS;
  const index = deDeep(HU_LEVELS_META[lang]) as (typeof HU_LEVELS_META)["en"];
  const level = levels.find((l) => l.id === param?.toLowerCase());
  const path = level ? `${HU_LEVELS_PATH}/${level.id}` : HU_LEVELS_PATH;
  const rawLevel = level && HU_LEVELS.find((l) => l.id === level.id)!;
  const meta = rawLevel ? deDeep(huLevelMeta(rawLevel, lang)) : index;
  const L = deDeep(HU_LEVEL_LABELS[lang]) as (typeof HU_LEVEL_LABELS)["en"];
  const at = (p: string) => (lang === "ar" ? `/ar${p}` : p);

  useSEO({
    title: meta.title,
    description: meta.description,
    canonical: `https://kloversegy.com${at(path)}`,
    alternates: { en: `https://kloversegy.com${path}`, ar: `https://kloversegy.com/ar${path}` },
  });

  if (param && !level) return <Navigate to={at(HU_LEVELS_PATH)} replace />;

  const list = (title: string, items: string[]) => (
    <section className="rounded-2xl border bg-white p-5">
      <h2 className="text-lg font-bold">{title}</h2>
      <ul className="mt-3 list-disc space-y-1.5 ps-5">{items.map((x) => <li key={x}>{x}</li>)}</ul>
    </section>
  );

  return (
    <div dir={lang === "ar" ? "rtl" : "ltr"} className="min-h-screen bg-[#FFF9EC] text-[#0C1D2E]">
      <header className="border-b-4 border-[#FFFF00] bg-[#0C1D2E] text-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <Link to={at("/learn-hungarian")} className="text-xl font-extrabold">Buda</Link>
          <SiteLanguageMenu className="hover:bg-white/10" />
        </div>
      </header>
      <main id="main-content" className="mx-auto max-w-3xl space-y-4 px-4 py-6">
        <nav className="flex flex-wrap gap-2" aria-label={L.all}>
          <Link to={at(HU_LEVELS_PATH)} className={`rounded-full border-2 border-[#0C1D2E] px-3 py-1 text-sm font-bold ${level ? "" : "bg-[#0C1D2E] text-[#FFFF00]"}`}>{L.all}</Link>
          {levels.map((l) => (
            <Link key={l.id} to={at(`${HU_LEVELS_PATH}/${l.id}`)} aria-current={l === level ? "page" : undefined}
              className={`rounded-full border-2 border-[#0C1D2E] px-3 py-1 text-sm font-bold ${l === level ? "bg-[#0C1D2E] text-[#FFFF00]" : ""}`}>{l.id.toUpperCase()}</Link>
          ))}
        </nav>

        {!level ? (
          <>
            <h1 className="text-3xl font-extrabold">{index.h1}</h1>
            <p className="leading-relaxed">{index.intro}</p>
            {levels.map((l) => (
              <Link key={l.id} to={at(`${HU_LEVELS_PATH}/${l.id}`)} className="flex gap-4 rounded-2xl border bg-white p-4 hover:border-[#0C1D2E]">
                <b className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#0C1D2E] text-[#FFFF00]">{l.id.toUpperCase()}</b>
                <span>
                  <b className="block">{l.name[lang]}</b>
                  <span className="block text-sm leading-relaxed">{l.summary[lang]}</span>
                  <span className="mt-1 block text-xs font-bold">{l.hours[lang]}</span>
                </span>
              </Link>
            ))}
          </>
        ) : (
          <>
            <h1 className="text-3xl font-extrabold">{level.id.toUpperCase()} · {level.name[lang]}</h1>
            <p className="leading-relaxed">{level.summary[lang]}</p>
            <p><b>{L.hours}: </b>{level.hours[lang]}</p>
            {list(L.can, level.can[lang])}
            {list(L.learn, level.learn[lang])}
            <section className="rounded-2xl border-2 border-[#0C1D2E] bg-white p-5">
              <h2 className="text-lg font-bold">{L.example}</h2>
              <p dir="ltr" lang="hu" className={`mt-2 text-xl font-bold ${lang === "ar" ? "text-right" : ""}`}>{level.example.hu}</p>
              <p className="mt-1">{level.example[lang]}</p>
            </section>
            <p className="text-sm leading-relaxed">{level.ecl ? L.ecl : L.noEcl}</p>
            <FaqList items={deDeep(levelFaq("hungarian", rawLevel!, lang))} lang={lang} />
          </>
        )}
        <p className="text-xs leading-relaxed">{index.note}</p>
        <CourseTools course="hungarian" tr={(en, ar) => (lang === "ar" ? ar : de(en))} color="#0C1D2E" />
        <Link to={`${at("/learn-hungarian")}#trial`} className="block rounded-full bg-[#0C1D2E] px-4 py-3 text-center font-bold text-[#FFFF00]">{L.trial}</Link>
      </main>
      <Footer />
    </div>
  );
}
