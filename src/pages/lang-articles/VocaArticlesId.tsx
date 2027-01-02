/** The Indonesian Voca articles (/id/learn-english/articles), written for Indonesian speakers. */
import { ArticlesIndex, ArticleView, VOCA_BRAND } from "@/pages/LangArticlesPages";
import articles from "@/content/vocaArticlesId.json";
import { localBrand } from "./localBrand";

const brand = localBrand("id", VOCA_BRAND, articles);

export const VocaArticlesIndexPageId = () => <ArticlesIndex brand={brand} />;
export const VocaArticlePageId = () => <ArticleView brand={brand} />;
