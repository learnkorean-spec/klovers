/**
 * lang-article-images.mjs: the pictures of the Voca and Buda articles.
 *
 * LANG_ARTICLE_IMAGES[brandKey][slug] = { hero, inline }, each
 * { src, altEn, altAr, width, height }. The files live in
 * public/images/articles/<brand>/. The prerender uses these for og:image, the
 * Article JSON-LD and a visible <img>; src/pages/LangArticlesPages.tsx shows
 * the same pictures. An article with no entry simply has no picture.
 */
export const LANG_ARTICLE_IMAGES = { voca: {}, buda: {} };
