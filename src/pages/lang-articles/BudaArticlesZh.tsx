/** The Chinese Buda articles (/zh/learn-hungarian/articles), written for Chinese speakers. */
import { ArticlesIndex, ArticleView, BUDA_BRAND } from "@/pages/LangArticlesPages";
import articles from "@/content/budaArticlesZh.json";
import { localBrand } from "./localBrand";

const brand = localBrand("zh", BUDA_BRAND, articles);

export const BudaArticlesIndexPageZh = () => <ArticlesIndex brand={brand} />;
export const BudaArticlePageZh = () => <ArticleView brand={brand} />;
