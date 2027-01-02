/** The Indonesian Buda articles (/id/learn-hungarian/articles), written for Indonesian speakers. */
import { ArticlesIndex, ArticleView, BUDA_BRAND } from "@/pages/LangArticlesPages";
import articles from "@/content/budaArticlesId.json";
import { localBrand } from "./localBrand";

const brand = localBrand("id", BUDA_BRAND, articles);

export const BudaArticlesIndexPageId = () => <ArticlesIndex brand={brand} />;
export const BudaArticlePageId = () => <ArticleView brand={brand} />;
