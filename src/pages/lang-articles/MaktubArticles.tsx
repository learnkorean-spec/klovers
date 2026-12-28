/** Maktub article pages with their own texts, so no other language is downloaded with them. */
import { MAKTUB_ARTICLES } from "@/content/maktubArticles";
import { MAKTUB_ARTICLES_EN } from "@/content/maktubArticlesEn";
import { ArticlesIndex, ArticleView, MAKTUB_BRAND, type Brand } from "@/pages/LangArticlesPages";
import qa from "../../../scripts/lib/lang-article-qa/maktub.mjs";
import words from "../../../scripts/lib/lang-article-words/maktub.mjs";

const brand: Brand = { ...MAKTUB_BRAND, articles: MAKTUB_ARTICLES, articlesEn: MAKTUB_ARTICLES_EN, qa, words };

export const MaktubArticlesIndexPage = () => <ArticlesIndex brand={brand} />;
export const MaktubArticlePage = () => <ArticleView brand={brand} />;
