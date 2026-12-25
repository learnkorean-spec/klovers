import { Link, Navigate, useParams } from "react-router-dom";
import { Globe } from "lucide-react";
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
  const { language, toggleLanguage } = useLanguage();
  const lang = language === "ar" ? "ar" : "en";
  const level = HU_LEVELS.find((l) => l.id === param?.toLowerCase());
  const path = level ? `${HU_LEVELS_PATH}/${level.id}` : HU_LEVELS_PATH;
  const meta = level ? huLevelMeta(level, lang) : HU_LEVELS_META[lang];
  const L = HU_LEVEL_LABELS[lang];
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
          <button type="button" onClick={toggleLanguage} className="flex items-center gap-1.5 text-sm">
            <Globe className="h-4 w-4" />{lang === "ar" ? "English" : "العربية"}
          </button>
        </div>
      </header>
      <main id="main-content" className="mx-auto max-w-3xl space-y-4 px-4 py-6">
        <nav className="flex flex-wrap gap-2" aria-label={L.all}>
          <Link to={at(HU_LEVELS_PATH)} className={`rounded-full border-2 border-[#0C1D2E] px-3 py-1 text-sm font-bold ${level ? "" : "bg-[#0C1D2E] text-[#FFFF00]"}`}>{L.all}</Link>
          {HU_LEVELS.map((l) => (
            <Link key={l.id} to={at(`${HU_LEVELS_PATH}/${l.id}`)} aria-current={l === level ? "page" : undefined}
              className={`rounded-full border-2 border-[#0C1D2E] px-3 py-1 text-sm font-bold ${l === level ? "bg-[#0C1D2E] text-[#FFFF00]" : ""}`}>{l.id.toUpperCase()}</Link>
          ))}
        </nav>

        {!level ? (
          <>
            <h1 className="text-3xl font-extrabold">{HU_LEVELS_META[lang].h1}</h1>
            <p className="leading-relaxed">{HU_LEVELS_META[lang].intro}</p>
            {HU_LEVELS.map((l) => (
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
            <FaqList items={levelFaq("hungarian", level, lang)} lang={lang} />
          </>
        )}
        <p className="text-xs leading-relaxed">{HU_LEVELS_META[lang].note}</p>
        <CourseTools course="hungarian" tr={(en, ar) => (lang === "ar" ? ar : en)} color="#0C1D2E" />
        <Link to={`${at("/learn-hungarian")}#trial`} className="block rounded-full bg-[#0C1D2E] px-4 py-3 text-center font-bold text-[#FFFF00]">{L.trial}</Link>
      </main>
      <Footer />
    </div>
  );
}
