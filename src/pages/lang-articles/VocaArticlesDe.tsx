/** The German Voca articles (/de/learn-english/articles), written for German speakers. */
import { ArticlesIndex, ArticleView, VOCA_BRAND } from "@/pages/LangArticlesPages";
import articles from "@/content/vocaArticlesDe.json";
import { localBrand } from "./localBrand";

const brand = localBrand("de", VOCA_BRAND, articles);

export const VocaArticlesIndexPageDe = () => <ArticlesIndex brand={brand} />;
export const VocaArticlePageDe = () => <ArticleView brand={brand} />;
