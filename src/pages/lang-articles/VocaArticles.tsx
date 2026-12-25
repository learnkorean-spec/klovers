/** Voca article pages with their own texts, so no other language is downloaded with them. */
import { VOCA_ARTICLES } from "@/content/vocaArticles";
import { VOCA_ARTICLES_EN } from "@/content/vocaArticlesEn";
import { ArticlesIndex, ArticleView, VOCA_BRAND, type Brand } from "@/pages/LangArticlesPages";
import qa from "../../../scripts/lib/lang-article-qa/voca.mjs";

const brand: Brand = { ...VOCA_BRAND, articles: VOCA_ARTICLES, articlesEn: VOCA_ARTICLES_EN, qa };

export const VocaArticlesIndexPage = () => <ArticlesIndex brand={brand} />;
export const VocaArticlePage = () => <ArticleView brand={brand} />;
