/**
 * lang-articles.mjs — the article slugs of the English (Voca) and Hungarian
 * (Buda) doors, for api/sitemap.xml.js.
 *
 * The articles themselves live in src/content/vocaArticles.ts and
 * src/content/budaArticles.ts. Those are TypeScript and the sitemap is a plain
 * Node function, so it reads this list instead. scripts/lang-articles.test.mjs
 * fails if this list and the two content files ever disagree: add, rename or
 * remove an article there, then update this file in the same commit.
 *
 * Added 18 Nov 2026 (18 + 18 articles).
 */

export const ENGLISH_ARTICLE_SLUGS = [
  "english-from-zero-first-month",
  "british-or-american-english",
  "how-long-to-learn-english",
  "pronunciation-mistakes-arabic-speakers",
  "grammar-you-need-first",
  "english-for-work-emails-meetings",
  "job-interview-in-english",
  "ielts-or-toefl",
  "tutor-or-app",
  "one-to-one-or-group-lessons",
  "understand-but-cannot-reply",
  "learning-from-films-and-series",
  "confusing-english-words",
  "writing-sentence-to-paragraph",
  "english-for-travel",
  "how-to-study-essential-grammar-in-use",
  "twenty-minutes-a-day-routine",
  "what-you-pay-for-online-english",
  "present-perfect-or-past-simple",
  "prepositions-in-on-at",
  "phrasal-verbs-everyday",
  "articles-a-an-the",
  "ielts-speaking-tips",
  "ielts-writing-task-2",
  "small-talk-in-english",
  "phone-calls-in-english",
  "english-tenses-map",
  "how-to-think-in-english",
  "remember-new-english-words",
  "english-podcasts-listening",
  "help-your-child-learn-english",
  "english-cv-and-cover-letter",
  "english-at-the-doctor",
];

export const HUNGARIAN_ARTICLE_SLUGS = [
  "hungarian-from-zero-first-month",
  "why-hungarian-is-called-hard",
  "hungarian-alphabet-pronunciation",
  "hungarian-for-stipendium-hungaricum",
  "daily-life-hungary-how-much-hungarian",
  "first-phrases-greetings-te-on",
  "hungarian-cases-made-simple",
  "hungarian-word-order-focus",
  "hungarian-numbers-time-appointments",
  "tutor-or-app-for-hungarian",
  "how-long-to-learn-hungarian",
  "hungarian-for-work-in-hungary",
  "budapest-transport-shopping-words",
  "common-mistakes-arabic-speakers-hungarian",
  "first-week-in-hungary-arab-student",
  "learn-hungarian-songs-series",
  "official-hungarian-language-exams",
  "what-you-pay-for-online-hungarian",
  "hungarian-vowel-harmony",
  "definite-indefinite-conjugation",
  "hungarian-verb-prefixes",
  "hungarian-restaurant-food-words",
  "hungarian-doctor-pharmacy",
  "renting-a-flat-in-hungary",
  "hungarian-university-phrases",
  "hungarian-possessive-endings",
  "hungarian-past-tense",
  "hungarian-days-months-dates",
  "small-talk-with-hungarians",
  "hungarian-listening-practice",
  "remember-hungarian-words",
  "hungarian-holidays-traditions",
  "hungarian-at-government-offices",
];

/** maktub (Arabic), moved in from mkatub.kloversegy.com on 10 Dec 2026. */
export const ARABIC_ARTICLE_SLUGS = [
  "fusha-vs-egyptian-arabic",
  "starting-arabic-from-zero",
  "why-egyptian-arabic",
  "how-long-to-learn-arabic",
  "arabic-for-english-speakers-challenges",
  "best-way-to-learn-arabic-alphabet",
  "online-tutor-vs-language-app",
  "business-arabic-what-you-actually-need",
  "arabic-greetings-and-etiquette",
  "egyptian-vs-levantine-vs-gulf-arabic",
  "traveling-to-egypt-how-much-arabic",
  "fusha-quranic-arabic-religious-study",
  "one-on-one-tutoring-vs-classroom-arabic",
  "egyptian-arabic-phrases-for-beginners",
  "arabic-for-korean-speakers",
  "how-much-does-learning-arabic-cost",
  "learning-arabic-from-egyptian-movies-and-tv",
  "common-beginner-mistakes-learning-arabic",
  "arabic-root-system-explained",
  "arabic-numbers-and-counting",
  "arabic-verb-patterns-awzan",
  "sun-and-moon-letters",
  "arabic-pronouns-and-gender",
  "egyptian-arabic-restaurant-phrases",
  "arabic-for-heritage-learners",
  "arabic-diacritics-harakat",
  "how-to-use-an-arabic-dictionary",
  "ramadan-arabic-phrases",
  "remember-arabic-vocabulary",
  "arabic-broken-plurals",
  "shopping-and-bargaining-in-egyptian-arabic",
  "learn-arabic-with-news",
  "directions-and-taxis-in-cairo",
];

/** Index page first, then one path per article, for each door. */
export const LANG_ARTICLE_PATHS = [
  "/learn-english/articles",
  ...ENGLISH_ARTICLE_SLUGS.map((s) => `/learn-english/articles/${s}`),
  "/learn-hungarian/articles",
  ...HUNGARIAN_ARTICLE_SLUGS.map((s) => `/learn-hungarian/articles/${s}`),
  "/learn-arabic/articles",
  ...ARABIC_ARTICLE_SLUGS.map((s) => `/learn-arabic/articles/${s}`),
];
