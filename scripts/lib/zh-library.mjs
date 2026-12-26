/**
 * The three Chinese article libraries (26 Dec 2026): Voca, maktub and Buda under /zh/<site>/articles.
 * They are written for Chinese speakers, so they are not translations of the other editions.
 * One place for the texts of the list pages, read by the page (src/pages/lang-articles/zhBrand.ts),
 * the prerender (lang-article-pages.mjs) and the landing page block (ArticlesTeaser.tsx).
 * `batches`: the day each batch went live, by place in the list. New batch on a new day: add a row.
 */
export const ZH_LIBRARY = {
  voca: {
    file: "vocaArticlesZh.json",
    path: "/learn-english",
    crumb: "Voca 文章",
    title: "学英语的中文文章：发音、语法、雅思和职场英语 | Klovers",
    h1: "学英语的中文文章",
    description: (n) => `${n} 篇写给中文母语者的英语学习文章：零基础入门、发音、时态和冠词、中式英语、雅思托福、面试与职场英语。`,
    intro: (n) => `${n} 篇写给中文母语者的实用文章：从哪里开始，真正难在哪里，以及怎样一步步进步。`,
    batches: [{ from: 0, date: "2026-12-26" }],
  },
  maktub: {
    file: "maktubArticlesZh.json",
    path: "/learn-arabic",
    crumb: "maktub 文章",
    title: "学阿拉伯语的中文文章：字母、发音、标准语和埃及方言 | Klovers",
    h1: "学阿拉伯语的中文文章",
    description: (n) => `${n} 篇写给中文母语者的阿拉伯语学习文章：零基础入门、字母和发音、标准语与埃及方言、词根、语法和生活对话。`,
    intro: (n) => `${n} 篇写给中文母语者的实用文章：先学标准语还是方言，字母和发音怎么练，以及怎样一步步开口。`,
    batches: [{ from: 0, date: "2026-12-26" }, { from: 20, date: "2026-12-27" }],
  },
  buda: {
    file: "budaArticlesZh.json",
    path: "/learn-hungarian",
    crumb: "Buda 文章",
    title: "学匈牙利语的中文文章：发音、语法和在匈牙利生活 | Klovers",
    h1: "学匈牙利语的中文文章",
    description: (n) => `${n} 篇写给中文母语者的匈牙利语学习文章：零基础入门、发音、元音和谐、格和动词变位，以及在匈牙利留学和生活的用语。`,
    intro: (n) => `${n} 篇写给中文母语者的实用文章：匈牙利语难在哪里，从什么开始学，以及留学和生活中真正用得到的话。`,
    batches: [{ from: 0, date: "2026-12-27" }],
  },
};
