/**
 * Article block for the Voca (English), Buda (Hungarian) and, since 10 Dec 2026,
 * maktub (Arabic) landing pages, 18 Nov 2026. Reads only the light title list (src/content/articleTitles.ts,
 * generated from the article files) so the landing pages do not ship every
 * article body; the full library is lazy-loaded on /…/articles.
 */
import { deT, de } from "@/i18n/deRuntime";
import { ZH_TEASER } from "@/content/articleTitlesZh";
import { DE_TEASER } from "@/content/articleTitlesDe";
import { ID_TEASER } from "@/content/articleTitlesId";
import { useLanguage } from "@/contexts/LanguageContext";
import { Link } from "react-router-dom";
import { ARTICLE_TITLES } from "@/content/articleTitles";

interface Props {
  path: "/learn-english" | "/learn-hungarian" | "/learn-arabic";
  ink: string;
  paper: string;
  isAr: boolean;
  langAr: string;
  langEn: string;
}

const ArticlesTeaser = ({ path, ink, paper, isAr, langAr, langEn }: Props) => {
  const { language } = useLanguage();
  // Chinese and German readers get the site's own articles in their language, or the English ones where there are none yet.
  const own = language === "zh" ? ZH_TEASER[path] : language === "de" ? DE_TEASER[path] : language === "id" ? ID_TEASER[path] : undefined;
  const all = ARTICLE_TITLES[path] ?? [];
  const list = own ? own.list.map((a) => ({ ...a, titleEn: a.title, descriptionEn: a.description })) : all;
  const count = own ? own.count : all.length;
  const prefix = isAr ? "/ar" : own ? `/${language}` : "";
  if (!list.length) return null;
  return (
    <section id="articles" className="py-20 border-b scroll-mt-24" style={{ backgroundColor: paper }}>
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-2xl sm:text-3xl font-bold" style={{ color: ink }}>
            {isAr ? `مقالات لتعلّم ${langAr}` : own ? own.heading : deT`Articles on learning ${de(langEn)}`}
          </h2>
          <Link to={`${prefix}${path}/articles`} className="font-semibold underline" style={{ color: ink }}>
            {isAr ? `كل المقالات (${count})` : deT`All ${count} articles`}
          </Link>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3" dir={isAr ? "rtl" : "ltr"} lang={isAr ? "ar" : own ? (language === "zh" ? "zh-CN" : language) : "en"}>
          {list.slice(0, 3).map((a) => (
            <Link
              key={a.slug}
              to={`${prefix}${path}/articles/${a.slug}`}
              className="rounded-2xl border-2 bg-white p-5 transition hover:-translate-y-0.5"
              style={{ borderColor: ink }}
            >
              <h3 className="text-lg font-bold leading-snug" style={{ color: ink }}>{isAr ? a.title : de(a.titleEn)}</h3>
              <p className="mt-2 text-sm text-foreground/70 leading-relaxed">{isAr ? a.description : de(a.descriptionEn)}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ArticlesTeaser;
