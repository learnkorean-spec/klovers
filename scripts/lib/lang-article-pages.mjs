/**
 * lang-article-pages.mjs — prerendered routes for the Voca (English), Buda
 * (Hungarian) and maktub (Arabic, since 10 Dec 2026) article libraries.
 *
 * WHY THIS EXISTS
 *
 * The 18 + 18 articles under /learn-english/articles and
 * /learn-hungarian/articles (18 Nov 2026) are rendered only in the browser:
 * src/pages/LangArticlesPages.tsx sets the title and description with useSEO()
 * after the bundle loads. Until then the raw HTML is the generic SPA shell, so
 * a crawler that has not run the JavaScript sees the title "Klovers", the
 * description "Klovers." and no body at all. Search Console on 25 Nov 2026
 * listed the Voca/Buda pages among "Discovered / Crawled, currently not
 * indexed", which is what thin-looking raw HTML tends to produce.
 *
 * This file turns each article into the same kind of route entry
 * MARKETING_ROUTES holds, so prerender-meta.mjs gives it its own <title>,
 * description, canonical, JSON-LD and a visible body, exactly like the other
 * hand-written pages. The copy is the article's own text, so the raw HTML and
 * what the app renders say the same thing.
 *
 * 10 Dec 2026: two languages. English lives at the plain URL
 * (/learn-english/articles/<slug>) and Arabic under /ar, each with its own
 * prerendered body, title, canonical and hreflang pair, same convention as the
 * rest of the site. The English text comes from src/content/*ArticlesEn.ts.
 * Each route can carry a picture (`images`), used for og:image, the Article
 * JSON-LD and a visible <img> in the body.
 *
 * Pure functions, no I/O: prerender-meta.mjs runs top to bottom on import and
 * cannot be imported from a test, so the logic lives here (same reason as
 * related-posts.mjs).
 */
import { zhPictures } from "./zh-pictures.mjs";
import { LOCAL_LIBRARIES } from "./zh-library.mjs";
import { articlePairOfLocal } from "./lang-articles.mjs";
import { articleLead } from "./article-lead.mjs";
import { langArticleSeoTitle } from "./lang-article-titles.mjs";
import { langArticleFaq, langArticleAnswer, FAQ_HEADING, ANSWER_HEADING } from "./lang-article-faqs.mjs";
import { wordsTable, articleSources, WORDS_HEADING, SOURCES_HEADING } from "./lang-article-extras.mjs";
import budaWords from "./lang-article-words/buda.mjs";
import maktubWords from "./lang-article-words/maktub.mjs";

const WORDS = { buda: budaWords, maktub: maktubWords };

/** Brand shown in <title> on kloversegy.com pages (the pages live on the Klovers domain). */
export const TITLE_BRAND = "Klovers";
/** Past 65 characters Google cuts the title, so a long one ships without the brand (same rule as brandTitle in prerender-meta.mjs). */
export const articleTitle = (title) => {
  const full = `${title} | ${TITLE_BRAND}`;
  return [...full].length > 65 ? title : full;
};

export const LANG_BRANDS = [
  { key: "voca", name: "Voca", path: "/learn-english", langAr: "الإنجليزية", langEn: "English" },
  {
    key: "buda",
    name: "Buda",
    path: "/learn-hungarian",
    langAr: "المجرية",
    langEn: "Hungarian",
    // 14 Dec 2026: Google folded /ar/learn-hungarian/articles into the English hub as a duplicate
    // (the cards were the only difference). A real paragraph of its own tells them apart.
    // Keep identical to BUDA_BRAND.hubNoteAr in src/pages/LangArticlesPages.tsx.
    hubNoteAr: "تتعلّم المجرية انطلاقًا من العربية؟ كُتبت هذه المقالات بعين المتعلّم العربي الذي يستعدّ للدراسة في المجر بمنحة Stipendium Hungaricum، أو للعيش في بودابست، أو للتعامل مع أسرة مجرية. نبدأ بالشهر الأول وبسؤال: هل المجرية صعبة فعلًا؟ ثم الأبجدية والنطق، وأول العبارات والفرق بين te و ön، ثم الحالات النحوية وترتيب الجملة، وننتهي بما تحتاجه من اللغة في الحياة اليومية.",
  },
  // maktub moved in from mkatub.kloversegy.com on 10 Dec 2026. Its booking widget is #trial-booking,
  // and its readers are learning Arabic, so the Arabic copy does not say "explained in Arabic".
  { key: "maktub", name: "maktub", path: "/learn-arabic", langAr: "العربية", langEn: "Arabic", trial: "#trial-booking", forArabicLearners: true },
];

/** The brand's booking anchor on its landing page. */
const trialOf = (brand) => brand.trial || "#trial";

/** Published and modified date of the 18 + 18 articles (the day they shipped). */
export const LANG_ARTICLES_DATE = "2026-11-18";
/** The day the English editions and the /ar URLs shipped. */
export const LANG_ARTICLES_MODIFIED = "2026-12-10";
/**
 * Later articles were appended in batches, the same number per site, so an
 * article's place in the list tells the day it went live (commits a272d2b and
 * 024ed96, 8f3e9a6, fef6ac3). One shared date claimed November for all 115.
 * New batches: add a row here.
 */
const ARTICLE_BATCHES = [
  { from: 0, date: LANG_ARTICLES_DATE },
  { from: 18, date: "2026-12-10" },
  { from: 48, date: "2026-12-12" },
  { from: 70, date: "2026-12-13" },
  { from: 115, date: "2027-01-02" },
];
export const articleDates = (index) => {
  const published = ARTICLE_BATCHES.filter((b) => index >= b.from).at(-1).date;
  return { published, modified: published > LANG_ARTICLES_MODIFIED ? published : LANG_ARTICLES_MODIFIED };
};

export const AUTHOR = { "@type": "Person", name: "Reham Elshrkawy", url: "https://kloversegy.com/about" };

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const escAttr = (s) => esc(s).replace(/"/g, "&quot;");

/** UI copy, the same strings LangArticlesPages.tsx shows. */
const COPY = {
  ar: {
    allArticles: "كل المقالات",
    book: "احجز حصة تجريبية",
    minutes: (n) => `${n === 2 ? "دقيقتان للقراءة" : `${n} دقائق قراءة`} · ريهام الشرقاوي`,
    tryTitle: "جرّب حصة مع ريهام",
    tryText: "حصة تجريبية قصيرة لنعرف مستواك وما تحتاجه فعلًا.",
    next: "المقال التالي",
    related: "مقالات ذات صلة",
    indexH1: (b) => `مقالات لتعلّم ${b.langAr}`,
    indexIntro: (n, b) =>
      b?.forArabicLearners
        ? `${n} مقالًا عمليًا لمن يتعلّم العربية: الفصحى أم العامية، من أين تبدأ، ما الذي يصعب فعلًا، وكيف تتقدّم بخطوات واقعية.`
        : `${n} مقالًا عمليًا ومكتوبًا للمتعلّم العربي: من أين تبدأ، ما الذي يصعب فعلًا، وكيف تتقدّم بخطوات واقعية.`,
    crumbHome: "الرئيسية",
    crumbArticles: (b) => `مقالات ${b.name}`,
  },
  en: {
    allArticles: "All articles",
    book: "Book a trial",
    minutes: (n) => `${n} min read · Reham Elshrkawy`,
    tryTitle: "Try a lesson with Reham",
    tryText: "A short trial lesson to find your level and what you really need.",
    next: "Next article",
    related: "Related articles",
    indexH1: (b) => `Articles on learning ${b.langEn}`,
    indexIntro: (n) => `${n} practical articles: where to start, what is really hard, and how to move forward in realistic steps.`,
    crumbHome: "Home",
    crumbArticles: (b) => `${b.name} articles`,
  },
  // Same strings as the German site texts (src/i18n/de.json) that LangArticlesPages.tsx shows.
  de: {
    allArticles: "Alle Artikel",
    book: "Probestunde buchen",
    minutes: (n) => `${n} Min. Lesezeit · Reham Elshrkawy`,
    tryTitle: "Probier eine Stunde mit Reham aus",
    tryText: "Eine kurze Probestunde, um dein Niveau und deinen Bedarf zu finden. Der Unterricht ist auf Englisch.",
    next: "Nächster Artikel",
    related: "Ähnliche Artikel",
    crumbHome: "Startseite",
  },
  id: {
    allArticles: "Semua artikel",
    book: "Pesan kelas percobaan",
    minutes: (n) => `${n} menit baca · Reham Elshrkawy`,
    tryTitle: "Coba satu kelas bersama Reham",
    tryText: "Kelas percobaan singkat untuk mengetahui levelmu dan apa yang benar-benar kamu butuhkan. Kelas diajarkan dalam bahasa Inggris.",
    next: "Artikel berikutnya",
    related: "Artikel terkait",
    crumbHome: "Beranda",
  },
  zh: {
    allArticles: "全部文章",
    book: "预约试听课",
    minutes: (n) => `阅读约 ${n} 分钟 · Reham Elshrkawy`,
    tryTitle: "来上一节 Reham 的课",
    tryText: "一节简短的试听课，了解你的水平和真正的需要。课程用英语授课。",
    next: "下一篇",
    related: "相关文章",
    crumbHome: "首页",
  },
};

/** "/learn-english/articles" in English, "/ar/learn-english/articles" in Arabic. */
export const localPath = (lang, path) => (lang === "ar" ? `/ar${path}` : path);

/** Same title and description the app sets with useSEO() for the index page. */
export function indexMeta(brand, count, lang = "ar") {
  if (lang === "en") {
    return {
      title: `Articles on learning ${brand.langEn} | ${TITLE_BRAND}`,
      description: brand.forArabicLearners
        ? `${count} practical articles on learning ${brand.langEn}: Fusha or Egyptian dialect, starting from zero, pronunciation, and learning with a tutor.`
        : `${count} practical articles on learning ${brand.langEn}: starting from zero, pronunciation, grammar, and learning with a teacher.`,
    };
  }
  return {
    title: `مقالات لتعلّم ${brand.langAr}${brand.forArabicLearners ? "" : " بشرح بالعربية"} | ${TITLE_BRAND}`,
    description: brand.forArabicLearners
      ? `${count} مقالًا عمليًا لتعلّم ${brand.langAr}: الفصحى والعامية المصرية، البداية من الصفر، النطق، والتعلّم مع مدرّسة.`
      : `${count} مقالًا عمليًا لتعلّم ${brand.langAr}: البداية من الصفر، النطق، القواعد، المفردات اليومية، والتعلّم مع مدرّسة.`,
  };
}

const wrapAttrs = (lang) => (lang === "ar" ? `lang="ar" dir="rtl"` : `lang="en" dir="ltr"`);

const imgTag = (img, lang) =>
  img
    ? `<img src="${escAttr(img.src)}" alt="${escAttr(lang === "ar" ? img.altAr : img.altEn)}" width="${img.width || 1536}" height="${img.height || 1024}" loading="lazy" decoding="async" />`
    : "";

export function buildIndexBody(brand, articles, lang = "ar") {
  const c = COPY[lang];
  const L = (path) => localPath(lang, path);
  const items = articles
    .map(
      (a) =>
        `<li><a href="${escAttr(L(`${brand.path}/articles/${a.slug}`))}"><h2>${esc(a.title)}</h2></a>` +
        `<p>${esc(a.description)}</p>` +
        (lang === "ar" && brand.hubNoteAr ? `<p>${esc(articleLead(a))}</p>` : "") +
        `</li>`
    )
    .join("");
  return (
    `<div id="lang-articles-prerendered" ${wrapAttrs(lang)}><main>` +
    `<h1>${esc(c.indexH1(brand))}</h1>` +
    `<p>${esc(c.indexIntro(articles.length, brand))}</p>` +
    (lang === "ar" && brand.hubNoteAr ? `<p>${esc(brand.hubNoteAr)}</p>` : "") +
    `<ul>${items}</ul>` +
    `<p><a href="${escAttr(L(`${brand.path}${trialOf(brand)}`))}">${esc(c.book)}</a></p>` +
    `</main></div>`
  );
}

/**
 * `article`, `next` and `more` are already in `lang` (title, description,
 * sections). `images` maps slug to { hero, inline } pictures; the inline one
 * goes after the first section.
 */
export function buildArticleBody(brand, article, next, more = [], lang = "ar", images = {}) {
  const c = COPY[lang];
  const L = (path) => localPath(lang, path);
  const pics = images[article.slug] || {};
  const sections = article.sections
    .map(
      (s, k) =>
        `<section>${s.heading ? `<h2>${esc(s.heading)}</h2>` : ""}` +
        s.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("") +
        (k === 0 && pics.inline ? `<figure>${imgTag(pics.inline, lang)}</figure>` : "") +
        `</section>`
    )
    .join("");
  // Same questions the page shows (src/pages/LangArticlesPages.tsx) and the FAQPage JSON-LD carries.
  const faq = langArticleFaq(brand.key, article.slug, lang);
  const faqHtml = faq
    ? `<section><h2>${esc(FAQ_HEADING[lang])}</h2>` + faq.map(({ q, a }) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join("") + `</section>`
    : "";
  const words = wordsTable(brand.key, WORDS[brand.key], article.slug, lang);
  const wordsHtml = words
    ? `<section><h2>${esc(WORDS_HEADING[lang])}</h2><table><thead><tr>` +
      words.columns.map((h) => `<th scope="col">${esc(h)}</th>`).join("") +
      `</tr></thead><tbody>` +
      words.rows.map((r) => `<tr>${r.map((v, k) => `<td lang="${words.langs[k]}" dir="auto">${esc(v)}</td>`).join("")}</tr>`).join("") +
      `</tbody></table></section>`
    : "";
  const sources = articleSources(article.slug, lang);
  const sourcesHtml = sources
    ? `<section><h2>${esc(SOURCES_HEADING[lang])}</h2><ul>` +
      sources.map(({ url, label }) => `<li><a href="${escAttr(url)}" rel="noopener">${esc(label)}</a></li>`).join("") +
      `</ul></section>`
    : "";
  const answer = langArticleAnswer(brand.key, article.slug, lang);
  const answerHtml = answer ? `<section><h2>${esc(ANSWER_HEADING[lang])}</h2><p>${esc(answer)}</p></section>` : "";
  return (
    `<div id="lang-article-prerendered" ${wrapAttrs(lang)}><main><article>` +
    `<p><a href="${escAttr(L(`${brand.path}/articles`))}">${esc(c.allArticles)}</a></p>` +
    `<h1>${esc(article.title)}</h1>` +
    `<p>${esc(article.description)}</p>` +
    `<p>${esc(c.minutes(article.minutes))}</p>` +
    (pics.hero ? `<figure>${imgTag(pics.hero, lang).replace(' loading="lazy"', ' fetchpriority="high"')}</figure>` : "") +
    answerHtml +
    sections +
    wordsHtml +
    faqHtml +
    sourcesHtml +
    `<p><strong>${esc(c.tryTitle)}</strong> ${esc(c.tryText)} ` +
    `<a href="${escAttr(L(`${brand.path}${trialOf(brand)}`))}">${esc(c.book)}</a></p>` +
    `<p>${esc(c.next)}: <a href="${escAttr(L(`${brand.path}/articles/${next.slug}`))}">${esc(next.title)}</a></p>` +
    (more.length
      ? `<nav><h2>${esc(c.related)}</h2><ul>` +
        more
          .map((m) => `<li><a href="${escAttr(L(`${brand.path}/articles/${m.slug}`))}">${esc(m.title)}</a></li>`)
          .join("") +
        `</ul></nav>`
      : "") +
    `</article></main></div>`
  );
}

/** The two articles after `next`, circular. Same rule as ArticleView in LangArticlesPages.tsx. */
export function moreArticles(articles, i) {
  return [2, 3].map((d) => articles[(i + d) % articles.length]).filter((a, k, arr) => a !== articles[i] && arr.indexOf(a) === k);
}

/** The article in `lang`: the Arabic original, or its English edition laid over it. */
function inLang(brand, a, lang) {
  if (lang === "ar") return a;
  const en = brand.articlesEn?.[a.slug];
  if (!en || !en.title || !en.description || !Array.isArray(en.sections) || en.sections.length === 0) {
    throw new Error(`lang-article-pages: ${brand.key} article ${a.slug} has no English edition`);
  }
  return { ...a, ...en };
}

/**
 * Route entries in the shape MARKETING_ROUTES uses, English then Arabic for
 * every page. `brands` is [{ ...LANG_BRANDS entry, articles, articlesEn, images? }].
 */
export function buildLangArticleRoutes(baseUrl, brands) {
  const routes = [];
  for (const brand of brands) {
    const { articles } = brand;
    if (!Array.isArray(articles) || articles.length === 0) {
      throw new Error(`lang-article-pages: ${brand.key} has no articles to prerender`);
    }
    const images = brand.images || {};
    const indexPath = `${brand.path}/articles`;
    const indexAlternates = { en: indexPath, ar: `/ar${indexPath}` };
    for (const lang of ["en", "ar"]) {
      const c = COPY[lang];
      const L = (path) => localPath(lang, path);
      const list = articles.map((a) => inLang(brand, a, lang));
      const meta = indexMeta(brand, list.length, lang);
      const firstHero = images[list[0].slug]?.hero;
      routes.push({
        path: L(indexPath),
        lang,
        title: meta.title,
        description: meta.description,
        body: buildIndexBody(brand, list, lang),
        alternates: indexAlternates,
        ...(firstHero ? imageFields(firstHero, lang) : {}),
        pageLd: {
          "@type": "CollectionPage",
          inLanguage: lang,
          publisher: { "@id": `${baseUrl}/#organization` },
        },
        breadcrumb: [
          { name: c.crumbHome, item: `${baseUrl}${lang === "ar" ? "/ar" : ""}` },
          { name: brand.name, item: `${baseUrl}${L(brand.path)}` },
        ],
      });
      list.forEach((a, i) => {
        for (const field of ["slug", "title", "description"]) {
          if (!a[field]) throw new Error(`lang-article-pages: ${brand.key} article #${i} has no ${field}`);
        }
        const next = list[(i + 1) % list.length];
        const path = `${brand.path}/articles/${a.slug}`;
        const hero = images[a.slug]?.hero;
        const faq = langArticleFaq(brand.key, a.slug, lang);
        routes.push({
          path: L(path),
          lang,
          title: langArticleSeoTitle(a.slug, lang, a.title),
          headline: a.title,
          description: a.description,
          body: buildArticleBody(brand, a, next, moreArticles(list, i), lang, images),
          alternates: { en: path, ar: `/ar${path}` },
          ...(hero ? imageFields(hero, lang) : {}),
          articleLd: true,
          author: AUTHOR,
          ...(faq ? { faq } : {}),
          ...articleDates(i),
          breadcrumb: [
            { name: c.crumbHome, item: `${baseUrl}${lang === "ar" ? "/ar" : ""}` },
            { name: brand.name, item: `${baseUrl}${L(brand.path)}` },
            { name: c.crumbArticles(brand), item: `${baseUrl}${L(indexPath)}` },
          ],
        });
      });
    }
  }
  return routes;
}

/**
 * /zh/<site>/articles (26 Dec 2026) and /de/<site>/articles (27 Dec 2026). They are written for those readers,
 * so they are not word for word translations. One with the same slug as an English article is its
 * edition for those readers and joins that hreflang cluster (2 Jan 2027); the others stay alone.
 */
export function buildLocalArticleRoutes(baseUrl, brand, articles, lang) {
  const c = COPY[lang];
  const lib = LOCAL_LIBRARIES[lang][brand.key];
  const indexPath = `/${lang}${brand.path}/articles`;
  const at = (a) => `${indexPath}/${a.slug}`;
  const p = (t) => `<p>${esc(t)}</p>`;
  const pairOf = (path) => {
    const alternates = articlePairOfLocal(path);
    return alternates ? { alternates } : {};
  };
  const publisher = { "@id": `${baseUrl}/#organization` };
  const book = `<p><a href="${escAttr(`${brand.path}${trialOf(brand)}`)}">${esc(c.book)}</a></p>`;
  const crumbs = [
    { name: c.crumbHome, item: baseUrl },
    { name: brand.name, item: `${baseUrl}${brand.path}` },
  ];
  const wrap = (html) => `<div id="lang-article-prerendered" lang="${lang === "zh" ? "zh-CN" : lang}" dir="ltr"><main>${html}</main></div>`;
  return [
    {
      path: indexPath,
      lang,
      ...pairOf(indexPath),
      title: lib.title,
      description: lib.description(articles.length),
      body: wrap(
        `<h1>${esc(lib.h1)}</h1>${p(lib.intro(articles.length))}<ul>` +
          articles.map((a) => `<li><a href="${escAttr(at(a))}"><h2>${esc(a.title)}</h2></a>${p(a.description)}</li>`).join("") +
          `</ul>${book}`
      ),
      ...imageFields(zhPictures(articles[0], brand.images).hero, lang),
      pageLd: { "@type": "CollectionPage", inLanguage: lang === "zh" ? "zh-CN" : lang, publisher },
      breadcrumb: crumbs,
    },
    ...articles.map((a, i) => {
      const pics = zhPictures(a, brand.images);
      const next = articles[(i + 1) % articles.length];
      const date = lib.batches.filter((b) => i >= b.from).at(-1).date;
      return {
        path: at(a),
        lang,
        ...pairOf(at(a)),
        title: articleTitle(a.title),
        headline: a.title,
        description: a.description,
        body: wrap(
          `<article><p><a href="${escAttr(indexPath)}">${esc(c.allArticles)}</a></p><h1>${esc(a.title)}</h1>${p(a.description)}${p(c.minutes(a.minutes))}` +
            `<figure>${imgTag(pics.hero, lang).replace(' loading="lazy"', ' fetchpriority="high"')}</figure>` +
            `<section><h2>${esc(ANSWER_HEADING[lang])}</h2>${p(a.answer)}</section>` +
            a.sections
              .map((s, k) => `<section><h2>${esc(s.heading)}</h2>${s.paragraphs.map(p).join("")}${k === 0 && pics.inline ? `<figure>${imgTag(pics.inline, lang)}</figure>` : ""}</section>`)
              .join("") +
            `<section><h2>${esc(FAQ_HEADING[lang])}</h2>${a.faq.map(({ q, a: t }) => `<h3>${esc(q)}</h3>${p(t)}`).join("")}</section>` +
            `<p><strong>${esc(c.tryTitle)}</strong> ${esc(c.tryText)}</p>${book}` +
            `<p>${esc(c.next)}: <a href="${escAttr(at(next))}">${esc(next.title)}</a></p>` +
            `<nav><h2>${esc(c.related)}</h2><ul>${moreArticles(articles, i).map((m) => `<li><a href="${escAttr(at(m))}">${esc(m.title)}</a></li>`).join("")}</ul></nav></article>`
        ),
        ...imageFields(pics.hero, lang),
        articleLd: true,
        author: AUTHOR,
        faq: a.faq,
        published: date,
        modified: date,
        breadcrumb: [...crumbs, { name: lib.crumb, item: `${baseUrl}${indexPath}` }],
      };
    }),
  ];
}

function imageFields(img, lang) {
  return {
    image: img.src,
    imageAlt: lang === "ar" ? img.altAr : img.altEn,
    imageWidth: img.width || 1536,
    imageHeight: img.height || 1024,
  };
}
