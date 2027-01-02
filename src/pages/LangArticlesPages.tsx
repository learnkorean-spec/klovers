/**
 * Article libraries for the sibling language doors (18 Nov 2026, Re's request:
 * "maktub has 18 articles, add the same in the others and make the three on the
 * same level"). Voca (English) and Buda (Hungarian) get their library here,
 * under their own page path, so every nav item stays the door's own content and never links out to
 * the Korean blog (see the header notes in LearnEnglishPage / LearnHungarianPage).
 *
 * 10 Dec 2026 (Re: "all must be English or Arabic depending on the language
 * the person chooses"): every article now has an English edition
 * (vocaArticlesEn.ts / budaArticlesEn.ts). The page follows the site language:
 * Arabic text right-to-left, English text left-to-right, never a mix.
 *
 * 10 Dec 2026 (Re: "maktub must be in klovers"): maktub's 18 articles moved in
 * from mkatub.kloversegy.com and live at /learn-arabic/articles; the old site
 * redirects here.
 */
import { de, deT } from "@/i18n/deRuntime";
import SiteLanguageMenu from "@/components/SiteLanguageMenu";
import { Link, useParams } from "react-router-dom";
import OtherCourses from "@/components/OtherCourses";
import StickyEnrollBar from "@/components/StickyEnrollBar";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { useSEO } from "@/hooks/useSEO";
import { useSisterSiteFunnel } from "@/hooks/useSisterSiteFunnel";
import { useLanguage } from "@/contexts/LanguageContext";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import type { LangArticle, LangArticleText } from "@/content/vocaArticles";
import { articleLead } from "../../scripts/lib/article-lead.mjs";
import type { ArticleQARows } from "../../scripts/lib/lang-article-faqs.mjs";
import { faqFrom, answerFrom, FAQ_HEADING, ANSWER_HEADING } from "../../scripts/lib/lang-article-qa.mjs";
import { wordsTable, articleSources, WORDS_HEADING, SOURCES_HEADING } from "../../scripts/lib/lang-article-extras.mjs";
import { langArticleSeoTitle } from "../../scripts/lib/lang-article-titles.mjs";
import { LANG_ARTICLE_IMAGES, type ArticlePicture } from "../../scripts/lib/lang-article-images.mjs";

/**
 * 26 Dec 2026: the articles are NOT imported here. All three libraries in one
 * chunk was a 3 MB download for one article. Each brand has its own small file
 * in src/pages/lang-articles/ that brings its own texts and passes them in.
 */
export interface Brand {
  key: "voca" | "buda" | "maktub";
  name: string;
  langAr: string;
  langEn: string;
  path: string;
  ink: string;
  paper: string;
  signal: string;
  signalText: string;
  articles: LangArticle[];
  articlesEn: Record<string, LangArticleText>;
  /** Quick answers and questions, scripts/lib/lang-article-qa/<key>.mjs. */
  qa: ArticleQARows;
  /** Words table rows, scripts/lib/lang-article-words/<key>.mjs. */
  words?: Record<string, [string, string, string][]>;
  /** Set only on the Chinese and German editions: their pages live under /zh, /de or /id and bring their own texts and pictures. */
  local?: {
    lang: "zh" | "de" | "id";
    title: string; h1: string; description: string; intro: string;
    pictures: Record<string, { hero?: ArticlePicture; inline?: ArticlePicture; thumb?: string }>;
    answers: Record<string, string>;
    faqs: Record<string, { q: string; a: string }[]>;
  };
  /** Booking anchor on the landing page (default "#trial"). */
  trial?: string;
  /** The readers are learning Arabic, so the Arabic copy never says "explained in Arabic". */
  forArabicLearners?: boolean;
  /** Extra Arabic paragraph on the Arabic articles index. Same text as hubNoteAr in scripts/lib/lang-article-pages.mjs. */
  hubNoteAr?: string;
}

type BrandLook = Omit<Brand, "articles" | "articlesEn" | "qa">;

export const VOCA_BRAND: BrandLook = {
  key: "voca",
  name: "Voca",
  langAr: "الإنجليزية",
  langEn: "English",
  path: "/learn-english",
  ink: "#650000",
  paper: "#FFF9EC",
  signal: "#FFFF00",
  signalText: "#111111",
};

export const BUDA_BRAND: BrandLook = {
  key: "buda",
  name: "Buda",
  langAr: "المجرية",
  langEn: "Hungarian",
  path: "/learn-hungarian",
  hubNoteAr:
    "تتعلّم المجرية انطلاقًا من العربية؟ كُتبت هذه المقالات بعين المتعلّم العربي الذي يستعدّ للدراسة في المجر بمنحة Stipendium Hungaricum، أو للعيش في بودابست، أو للتعامل مع أسرة مجرية. نبدأ بالشهر الأول وبسؤال: هل المجرية صعبة فعلًا؟ ثم الأبجدية والنطق، وأول العبارات والفرق بين te و ön، ثم الحالات النحوية وترتيب الجملة، وننتهي بما تحتاجه من اللغة في الحياة اليومية.",
  ink: "#0C1D2E",
  paper: "#F5F0E6",
  signal: "#D9A648",
  signalText: "#111111",
};

/** maktub keeps its official forest green and lime (same colours as LearnArabicPage). */
export const MAKTUB_BRAND: BrandLook = {
  key: "maktub",
  name: "maktub",
  langAr: "العربية",
  langEn: "Arabic",
  path: "/learn-arabic",
  ink: "#0b2d1f",
  paper: "#eadfcb",
  signal: "#39FF14",
  signalText: "#1A1A1A",
  trial: "#trial-booking",
  forArabicLearners: true,
};

/** "دقيقتان للقراءة" for 2, "3 دقائق قراءة" otherwise. */
const readAr = (n: number) => (n === 2 ? "دقيقتان للقراءة" : `${n} دقائق قراءة`);

const BASE = "https://kloversegy.com";

/** The article's pictures (10 Dec 2026), same files the prerender uses. */
const picturesOf = (brand: Brand, slug: string) =>
  brand.local ? brand.local.pictures[slug] : LANG_ARTICLE_IMAGES[brand.key]?.[slug];

const Picture = ({ pic, isAr, eager }: { pic: ArticlePicture; isAr: boolean; eager?: boolean }) => (
  <figure className="my-8 overflow-hidden rounded-2xl">
    <img
      src={pic.src}
      alt={isAr ? pic.altAr : de(pic.altEn)}
      width={pic.width}
      height={pic.height}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      {...(eager ? { fetchpriority: "high" } : {})}
      className="h-auto w-full object-cover"
    />
  </figure>
);

/** Which course an article library belongs to, for the links to the other languages. */
const COURSE_OF = { voca: "english", buda: "hungarian", maktub: "arabic" } as const;

/** The visitor's language: Arabic text for "ar", English for everything else. */
const useArticleLang = (brand: Brand) => {
  const { language } = useLanguage();
  const isAr = language === "ar" && !brand.local;
  const tr = (en: string, ar: string) => (isAr ? ar : de(en));
  const text = (a: LangArticle): LangArticleText => (isAr || brand.local ? a : brand.articlesEn[a.slug] ?? a);
  // Arabic pages live under /ar (10 Dec 2026), so links and canonicals follow the language.
  const p = (path: string) => (isAr ? `/ar${path}` : brand.local && path.includes("/articles") ? `/${brand.local.lang}${path}` : path);
  return { isAr, tr, text, p, dir: isAr ? "rtl" : "ltr", lang: isAr ? "ar" : brand.local ? (brand.local.lang === "zh" ? "zh-CN" : brand.local.lang) : "en" } as const;
};

const BrandBar = ({ brand }: { brand: Brand }) => {
  const { tr, p } = useArticleLang(brand);
  return (
  <header className="sticky top-0 z-40 border-b border-white/10 text-white" style={{ backgroundColor: brand.ink }}>
    <div className="container mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-3">
      <Link to={p(brand.path)} className="text-xl font-extrabold tracking-tight">
        {brand.name}
      </Link>
      <nav className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-sm sm:gap-4" aria-label={tr("Articles", "المقالات")}>
        <Link to={p(`${brand.path}/articles`)} className={`text-white/80 hover:text-white${brand.local?.lang === "de" ? " max-[399px]:hidden" : ""}`}>
          {tr("Articles", "المقالات")}
        </Link>
        <SiteLanguageMenu className="hover:bg-white/10" />
        <Button size="sm" asChild className="rounded-full px-2.5 text-xs font-semibold sm:px-3 sm:text-sm" style={{ backgroundColor: brand.signal, color: brand.signalText }}>
          <Link to={p(`${brand.path}${brand.trial ?? "#trial"}`)}>{tr("Book a trial", "احجز حصة تجريبية")}</Link>
        </Button>
      </nav>
    </div>
  </header>
  );
};

export const ArticlesIndex = ({ brand }: { brand: Brand }) => {
  const { isAr, tr, text, p, dir, lang } = useArticleLang(brand);
  useSisterSiteFunnel(brand.key, "articles_index");
  useSEO({
    title: brand.local ? brand.local.title : isAr
      ? `مقالات لتعلّم ${brand.langAr}${brand.forArabicLearners ? "" : " بشرح بالعربية"} | Klovers`
      : deT`Articles on learning ${de(brand.langEn)} | Klovers`,
    description: brand.local ? brand.local.description : isAr
      ? brand.forArabicLearners
        ? `${brand.articles.length} مقالًا عمليًا لتعلّم ${brand.langAr}: الفصحى والعامية المصرية، البداية من الصفر، النطق، والتعلّم مع مدرّسة.`
        : `${brand.articles.length} مقالًا عمليًا لتعلّم ${brand.langAr}: البداية من الصفر، النطق، القواعد، المفردات اليومية، والتعلّم مع مدرّسة.`
      : brand.forArabicLearners
        ? deT`${brand.articles.length} practical articles on learning ${de(brand.langEn)}: Fusha or Egyptian dialect, starting from zero, pronunciation, and learning with a tutor.`
        : deT`${brand.articles.length} practical articles on learning ${de(brand.langEn)}: starting from zero, pronunciation, grammar, and learning with a teacher.`,
    canonical: `${BASE}${p(`${brand.path}/articles`)}`,
  });
  return (
    <div className="min-h-screen bg-background">
      <BrandBar brand={brand} />
      <main id="main-content" dir={dir} lang={lang}>
        <section className="py-16 text-white" style={{ backgroundColor: brand.ink }}>
          <div className="container mx-auto px-4 max-w-5xl">
            <p className="text-sm font-semibold" style={{ color: brand.signal }}>{brand.name}</p>
            <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold">
              {brand.local ? brand.local.h1 : tr(deT`Articles on learning ${de(brand.langEn)}`, `مقالات لتعلّم ${brand.langAr}`)}
            </h1>
            <p className="mt-4 max-w-2xl text-white/80 leading-relaxed">
              {brand.local ? brand.local.intro : tr(
                deT`${brand.articles.length} practical articles: where to start, what is really hard, and how to move forward in realistic steps.`,
                brand.forArabicLearners
                  ? `${brand.articles.length} مقالًا عمليًا لمن يتعلّم العربية: الفصحى أم العامية، من أين تبدأ، ما الذي يصعب فعلًا، وكيف تتقدّم بخطوات واقعية.`
                  : `${brand.articles.length} مقالًا عمليًا ومكتوبًا للمتعلّم العربي: من أين تبدأ، ما الذي يصعب فعلًا، وكيف تتقدّم بخطوات واقعية.`,
              )}
            </p>
            {isAr && brand.hubNoteAr && (
              <p className="mt-3 max-w-2xl text-white/80 leading-relaxed">{brand.hubNoteAr}</p>
            )}
          </div>
        </section>
        <section className="py-14" style={{ backgroundColor: brand.paper }}>
          <div className="container mx-auto grid max-w-5xl gap-5 px-4 sm:grid-cols-2 lg:grid-cols-3">
            {brand.articles.map((a) => (
              <Link
                key={a.slug}
                to={p(`${brand.path}/articles/${a.slug}`)}
                className="flex flex-col rounded-2xl border-2 bg-white p-5 transition hover:-translate-y-0.5"
                style={{ borderColor: brand.ink }}
              >
                {picturesOf(brand, a.slug)?.thumb && (
                  <img
                    src={picturesOf(brand, a.slug)!.thumb}
                    alt=""
                    width={640}
                    height={427}
                    loading="lazy"
                    decoding="async"
                    className="-mx-5 -mt-5 mb-4 aspect-[3/2] h-auto w-[calc(100%+2.5rem)] max-w-none rounded-t-xl object-cover"
                  />
                )}
                <h2 className="text-lg font-bold leading-snug" style={{ color: brand.ink }}>{text(a).title}</h2>
                <p className="mt-2 text-sm text-foreground/70 leading-relaxed">{text(a).description}</p>
                {isAr && brand.hubNoteAr && (
                  <p className="mt-2 flex-1 text-sm text-foreground/60 leading-relaxed">{articleLead(a)}</p>
                )}
                {!(isAr && brand.hubNoteAr) && <span className="flex-1" />}
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-foreground/60">
                  <Clock className="h-3.5 w-3.5" /> {tr(deT`${a.minutes} min read`, readAr(a.minutes))}
                </span>
              </Link>
            ))}
          </div>
        </section>
        <OtherCourses current={COURSE_OF[brand.key]} />
      </main>
      <StickyEnrollBar source={`${brand.key}_articles`} trialHref={p(`${brand.path}${brand.trial ?? "#trial"}`)} />
      <Footer />
    </div>
  );
};

export const ArticleView = ({ brand }: { brand: Brand }) => {
  const { slug } = useParams();
  const i = brand.articles.findIndex((a) => a.slug === slug);
  const a = i >= 0 ? brand.articles[i] : undefined;
  const { isAr, tr, text, p, dir, lang } = useArticleLang(brand);
  useSisterSiteFunnel(brand.key, "article");
  const t = a ? text(a) : undefined;
  const pics = a ? picturesOf(brand, a.slug) : undefined;
  const qaLang = isAr ? "ar" : "en";
  const faq = !a ? null : brand.local ? brand.local.faqs[a.slug] : faqFrom(brand.qa, a.slug, qaLang);
  const words = a && !brand.local ? wordsTable(brand.key, brand.words, a.slug, qaLang) : null;
  const sources = a && !brand.local ? articleSources(a.slug, qaLang) : null;
  const answer = !a ? null : brand.local ? brand.local.answers[a.slug] : answerFrom(brand.qa, a.slug, qaLang);
  useSEO({
    title: a && t && !brand.local
      ? langArticleSeoTitle(a.slug, qaLang, t.title)
      : t ? ([...`${t.title} | Klovers`].length > 65 ? t.title : `${t.title} | Klovers`) : tr(deT`${brand.name} articles`, `مقالات ${brand.name}`),
    description: t?.description,
    canonical: `${BASE}${p(`${brand.path}/articles${a ? `/${a.slug}` : ""}`)}`,
    type: "article",
    noindex: !a,
    ...(pics?.hero ? { ogImage: `${BASE}${pics.hero.src}` } : {}),
  });
  if (!a || !t) {
    return (
      <div className="min-h-screen bg-background">
        <BrandBar brand={brand} />
        <main className="container mx-auto max-w-3xl px-4 py-20 text-center" dir={dir} lang={lang}>
          <h1 className="text-2xl font-bold">{tr("We couldn't find this article", "لم نجد هذا المقال")}</h1>
          <Link to={p(`${brand.path}/articles`)} className="mt-6 inline-block underline">{tr("All articles", "كل المقالات")}</Link>
        </main>
        <Footer />
      </div>
    );
  }
  const next = brand.articles[(i + 1) % brand.articles.length];
  // Keep in step with moreArticles() in scripts/lib/lang-article-pages.mjs (prerendered copy).
  const more = [2, 3]
    .map((d) => brand.articles[(i + d) % brand.articles.length])
    .filter((m, k, arr) => m !== a && arr.indexOf(m) === k);
  return (
    <div className="min-h-screen bg-background">
      <BrandBar brand={brand} />
      <main id="main-content" dir={dir} lang={lang}>
        <article>
          <header className="py-14 text-white" style={{ backgroundColor: brand.ink }}>
            <div className="container mx-auto max-w-3xl px-4">
              <Link to={p(`${brand.path}/articles`)} className="inline-flex items-center gap-1 text-sm text-white/75 hover:text-white">
                {dir === "rtl" ? <ArrowRight className="h-4 w-4" /> : <ArrowLeft className="h-4 w-4" />} {tr("All articles", "كل المقالات")}
              </Link>
              <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold leading-tight">{t.title}</h1>
              <p className="mt-4 text-white/80 leading-relaxed">{t.description}</p>
              <p className="mt-4 inline-flex items-center gap-1 text-sm" style={{ color: brand.signal }}>
                <Clock className="h-4 w-4" /> {tr(deT`${a.minutes} min read · Reham Elshrkawy`, `${readAr(a.minutes)} · ريهام الشرقاوي`)}
              </p>
            </div>
          </header>
          <div className="container mx-auto max-w-3xl px-4 py-12">
            {pics?.hero && <Picture pic={pics.hero} isAr={isAr} eager />}
            {answer && (
              <section className="mb-10 rounded-2xl border-2 p-5" style={{ borderColor: brand.ink, backgroundColor: brand.paper }}>
                <h2 className="text-lg font-bold" style={{ color: brand.ink }}>{ANSWER_HEADING[brand.local?.lang ?? qaLang]}</h2>
                <p className="mt-2 text-lg leading-loose text-[#111]">{answer}</p>
              </section>
            )}
            {t.sections.map((s, k) => (
              <section key={k} className="mb-10">
                {s.heading && <h2 className="text-2xl font-bold" style={{ color: brand.ink }}>{s.heading}</h2>}
                {s.paragraphs.map((para, j) => (
                  <p key={j} className="mt-4 text-lg leading-loose text-foreground/85">{para}</p>
                ))}
                {k === 0 && pics?.inline && <Picture pic={pics.inline} isAr={isAr} />}
              </section>
            ))}
            {words && (
              <section className="mb-10">
                <h2 className="text-2xl font-bold" style={{ color: brand.ink }}>{WORDS_HEADING[qaLang]}</h2>
                <div className="mt-4 overflow-x-auto rounded-2xl border-2" style={{ borderColor: brand.ink }}>
                  <table className="w-full border-collapse text-start text-base sm:text-lg">
                    <thead className="text-white" style={{ backgroundColor: brand.ink }}>
                      <tr>
                        {words.columns.map((h) => <th key={h} scope="col" className="px-3 py-2 text-start font-bold sm:px-4">{h}</th>)}
                      </tr>
                    </thead>
                    <tbody className="bg-white text-[#111]">
                      {words.rows.map((r) => (
                        <tr key={r[0]} className="border-t border-black/10">
                          {r.map((v, k) => (
                            <td key={k} lang={words.langs[k]} className={`px-3 py-2 align-top sm:px-4 ${k === 0 ? "font-semibold" : ""}`}>
                              <bdi>{v}</bdi>
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
            {faq && (
              <section className="mb-10">
                <h2 className="text-2xl font-bold" style={{ color: brand.ink }}>{FAQ_HEADING[brand.local?.lang ?? qaLang]}</h2>
                {faq.map(({ q, a: answer }) => (
                  <div key={q} className="mt-6">
                    <h3 className="text-lg font-bold" style={{ color: brand.ink }}>{q}</h3>
                    <p className="mt-2 text-lg leading-loose text-foreground/85">{answer}</p>
                  </div>
                ))}
              </section>
            )}
            {sources && (
              <section className="mb-10">
                <h2 className="text-2xl font-bold" style={{ color: brand.ink }}>{SOURCES_HEADING[qaLang]}</h2>
                <ul className="mt-4 list-disc space-y-2 ps-6 text-lg">
                  {sources.map(({ url, label }) => (
                    <li key={url}>
                      <a href={url} target="_blank" rel="noopener" className="underline" style={{ color: brand.ink }}>{label}</a>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <div className="mt-12 rounded-2xl p-6 text-white" style={{ backgroundColor: brand.ink }}>
              <p className="text-lg font-bold">{tr("Try a lesson with Reham", "جرّب حصة مع ريهام")}</p>
              <p className="mt-2 text-white/80">
                {tr("A short trial lesson to find your level and what you really need.", "حصة تجريبية قصيرة لنعرف مستواك وما تحتاجه فعلًا.")}
              </p>
              <Button asChild className="mt-4 rounded-full font-semibold" style={{ backgroundColor: brand.signal, color: brand.signalText }}>
                <Link to={p(`${brand.path}${brand.trial ?? "#trial"}`)}>{tr("Book a trial", "احجز حصة تجريبية")}</Link>
              </Button>
            </div>
            <Link
              to={p(`${brand.path}/articles/${next.slug}`)}
              className="mt-8 flex items-center justify-between gap-3 rounded-2xl border-2 p-5"
              style={{ borderColor: brand.ink }}
            >
              <span>
                <span className="block text-xs font-semibold text-foreground/60">{tr("Next article", "المقال التالي")}</span>
                <span className="font-bold" style={{ color: brand.ink }}>{text(next).title}</span>
              </span>
              {dir === "rtl" ? <ArrowLeft className="h-5 w-5 shrink-0" /> : <ArrowRight className="h-5 w-5 shrink-0" />}
            </Link>
            {more.length > 0 && (
              <nav className="mt-8">
                <h2 className="text-xl font-bold" style={{ color: brand.ink }}>{tr("Related articles", "مقالات ذات صلة")}</h2>
                <ul className="mt-3 space-y-2">
                  {more.map((m) => (
                    <li key={m.slug}>
                      <Link to={p(`${brand.path}/articles/${m.slug}`)} className="underline" style={{ color: brand.ink }}>{text(m).title}</Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </div>
        </article>
      </main>
      <StickyEnrollBar source={`${brand.key}_article`} trialHref={p(`${brand.path}${brand.trial ?? "#trial"}`)} />
      <Footer />
    </div>
  );
};
