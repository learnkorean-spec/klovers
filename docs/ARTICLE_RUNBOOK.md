# Adding articles until every section has 150 in every language

Re's target (2 Jan 2027): 150 articles in each of the four sections (Korean blog, Voca/English, maktub/Arabic,
Buda/Hungarian) and each of the five languages (en, ar, zh, de, id). Topics: `docs/article-plan-150.json`.
Count: `python3 scripts/article-counts.py next`, and `select lang, count(*) from blog_posts where published group by lang`.

## Rules for every article
- Write for that reader, not a word for word translation: their usual mistakes, their country, the searches in `demand`.
- Quick answer first (answers the title alone), 5 to 8 short sections, real examples, one exercise, 3 questions people ask.
- No em or en dashes, no stock phrases, no promises, no invented numbers, students or quotes.
- Dates, prices, rules, exams, visas, scholarships: check the official page that day and say when it may change.
- Arabic: neutral Modern Standard Arabic. German: du. Indonesian: kamu. Chinese: Simplified.
- Religion, politics, medicine and law: language help only, and say who to ask for the rest.
- Title at most 64 characters, description 70 to 160. Same slug as the English article when the topic is the same.
- Reread every foreign word and translation before adding. When not sure, leave it out.

## Tools (run from the repo root; the top of each file shows the input format)
- en + ar together: `python3 scripts/add-pair-articles.py voca|maktub|buda FILE`. Add the SAME number to all three on a day:
  the publish date comes from the place in the list.
- zh, de, id: `python3 scripts/add-local-articles.py zh|de|id voca|maktub|buda FILE`.
- The second field is a picture that already exists for that site; choose one that fits the topic.
- Korean blog: insert into `blog_posts` (title, slug, description, keywords, article_type, hero_image, hero_alt, content, author
  'Reham Elshrkawy', lang, published, published_at). Copy the shape of a recent post in that language. Arabic slug = English slug
  + `-ar`, so the pair is found. `### ` questions under the last heading become the FAQ. Only insert; never edit or delete others.

## Every batch
1. `git pull`, `npm ci`, add the articles, `npx vitest run`. All green, or do not push.
2. One commit, push to `main` once (Vercel allows 100 deploys a day, shared with other work). If the push is rejected: pull, test, push.
3. Blog posts need a build to get their HTML, so insert them before the push.
4. When live: each new URL answers 200, its HTML has the title, the quick answer and hreflang, and `/sitemap.xml` lists it.
