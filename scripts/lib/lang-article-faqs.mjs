/**
 * lang-article-faqs.mjs: the quick answer at the top and the short questions
 * under every Voca, Buda and maktub article (25 and 26 Dec 2026, SEO/GEO
 * rounds). The texts live in ./lang-article-qa/<brand>.mjs, one source for
 * three places: the page (src/pages/LangArticlesPages.tsx), the crawler HTML
 * and the FAQPage JSON-LD (scripts/lib/lang-article-pages.mjs), so they can
 * never disagree.
 *
 * Every answer restates what its article already says. Keep it that way: no
 * price, date or promise that is not in the article. An article without an
 * entry simply shows neither block.
 *
 * Entry: { answer: [English, Arabic],
 *          faq: [[English question, English answer, Arabic question, Arabic answer], ...] }
 *
 * The browser must not import this file: it pulls in all three languages. The
 * pages import their own brand's file and the helpers in lang-article-qa.mjs.
 */
import voca from "./lang-article-qa/voca.mjs";
import buda from "./lang-article-qa/buda.mjs";
import maktub from "./lang-article-qa/maktub.mjs";
import { faqFrom, answerFrom } from "./lang-article-qa.mjs";

export { FAQ_HEADING, ANSWER_HEADING } from "./lang-article-qa.mjs";

const ROWS = { voca, buda, maktub };

/** [{ q, a }] in `lang` for an article, or null when it has no FAQ yet. */
export const langArticleFaq = (brandKey, slug, lang) => faqFrom(ROWS[brandKey], slug, lang);

/** The quick answer in `lang`, or null. */
export const langArticleAnswer = (brandKey, slug, lang) => answerFrom(ROWS[brandKey], slug, lang);

/** Slugs that have an entry, per brand (for the tests). */
export const LANG_ARTICLE_FAQ_SLUGS = Object.fromEntries(Object.entries(ROWS).map(([b, m]) => [b, Object.keys(m)]));
