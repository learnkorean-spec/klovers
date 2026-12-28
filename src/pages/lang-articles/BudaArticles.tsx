/** Buda article pages with their own texts, so no other language is downloaded with them. */
import { BUDA_ARTICLES } from "@/content/budaArticles";
import { BUDA_ARTICLES_EN } from "@/content/budaArticlesEn";
import { ArticlesIndex, ArticleView, BUDA_BRAND, type Brand } from "@/pages/LangArticlesPages";
import qa from "../../../scripts/lib/lang-article-qa/buda.mjs";
import words from "../../../scripts/lib/lang-article-words/buda.mjs";

const brand: Brand = { ...BUDA_BRAND, articles: BUDA_ARTICLES, articlesEn: BUDA_ARTICLES_EN, qa, words };

export const BudaArticlesIndexPage = () => <ArticlesIndex brand={brand} />;
export const BudaArticlePage = () => <ArticleView brand={brand} />;
