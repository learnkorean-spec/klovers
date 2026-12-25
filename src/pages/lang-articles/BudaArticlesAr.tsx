/** The /ar edition of the Buda article pages: Arabic texts only, the English file is not downloaded. */
import { BUDA_ARTICLES } from "@/content/budaArticles";
import { ArticlesIndex, ArticleView, BUDA_BRAND, type Brand } from "@/pages/LangArticlesPages";
import qa from "../../../scripts/lib/lang-article-qa/buda.mjs";

const brand: Brand = { ...BUDA_BRAND, articles: BUDA_ARTICLES, articlesEn: {}, qa };

export const BudaArticlesIndexPageAr = () => <ArticlesIndex brand={brand} />;
export const BudaArticlePageAr = () => <ArticleView brand={brand} />;
