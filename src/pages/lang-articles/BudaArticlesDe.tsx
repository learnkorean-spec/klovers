/** The German Buda articles (/de/learn-hungarian/articles), written for German speakers. */
import { ArticlesIndex, ArticleView, BUDA_BRAND } from "@/pages/LangArticlesPages";
import articles from "@/content/budaArticlesDe.json";
import { localBrand } from "./localBrand";

const brand = localBrand("de", BUDA_BRAND, articles);

export const BudaArticlesIndexPageDe = () => <ArticlesIndex brand={brand} />;
export const BudaArticlePageDe = () => <ArticleView brand={brand} />;
