/**
 * German libraries (27 Dec 2026) are at the bottom and work the same way, under /de/<site>/articles.
 *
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
    batches: [{ from: 0, date: "2026-12-26" }, { from: 115, date: "2026-12-27" }],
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

export const DE_LIBRARY = {
  voca: {
    file: "vocaArticlesDe.json",
    path: "/learn-english",
    crumb: "Voca-Artikel",
    title: "Englisch lernen: Artikel auf Deutsch | Klovers",
    h1: "Englisch lernen: Artikel auf Deutsch",
    description: (n) => `${n} Artikel für Deutschsprachige: falsche Freunde, Zeiten, Aussprache, Englisch im Beruf und Prüfungen, mit Beispielen und Übungen.`,
    intro: (n) => `${n} praktische Artikel für alle, die Deutsch sprechen und Englisch sicher benutzen wollen. Mit den Fehlern, die Deutschsprachigen besonders oft passieren.`,
    batches: [{ from: 0, date: "2026-12-27" }, { from: 20, date: "2027-01-02" }],
  },
  maktub: {
    file: "maktubArticlesDe.json",
    path: "/learn-arabic",
    crumb: "maktub-Artikel",
    title: "Arabisch lernen: Artikel auf Deutsch | Klovers",
    h1: "Arabisch lernen: Artikel auf Deutsch",
    description: (n) => `${n} Artikel für Deutschsprachige: Alphabet, Aussprache, Hocharabisch oder Ägyptisch, Wortwurzeln, Grammatik und Gespräche im Alltag.`,
    intro: (n) => `${n} praktische Artikel: womit man anfängt, was wirklich schwer ist und wie man früh ins Sprechen kommt.`,
    batches: [{ from: 0, date: "2026-12-27" }, { from: 20, date: "2027-01-02" }],
  },
  buda: {
    file: "budaArticlesDe.json",
    path: "/learn-hungarian",
    crumb: "Buda-Artikel",
    title: "Ungarisch lernen: Artikel auf Deutsch | Klovers",
    h1: "Ungarisch lernen: Artikel auf Deutsch",
    description: (n) => `${n} Artikel für Deutschsprachige: Aussprache, Vokalharmonie, Endungen, Verben und Ungarisch für Studium, Arbeit und Alltag in Ungarn.`,
    intro: (n) => `${n} praktische Artikel: warum Ungarisch anders ist, was leichter ist als gedacht und welche Sätze man wirklich braucht.`,
    batches: [{ from: 0, date: "2026-12-27" }, { from: 20, date: "2027-01-02" }],
  },
};

/** Indonesian libraries (2 Jan 2027), under /id/<site>/articles. */
export const ID_LIBRARY = {
  voca: {
    file: "vocaArticlesId.json",
    path: "/learn-english",
    crumb: "Artikel Voca",
    title: "Belajar Bahasa Inggris: Artikel Bahasa Indonesia | Klovers",
    h1: "Belajar bahasa Inggris: artikel dalam bahasa Indonesia",
    description: (n) => `${n} artikel belajar bahasa Inggris untuk orang Indonesia: mulai dari nol, tenses, kosakata, percakapan, IELTS, dan bahasa Inggris untuk kerja.`,
    intro: (n) => `${n} artikel praktis untuk penutur bahasa Indonesia: mulai dari mana, apa yang benar-benar sulit, dan cara maju selangkah demi selangkah.`,
    batches: [{ from: 0, date: "2027-01-02" }],
  },
  maktub: {
    file: "maktubArticlesId.json",
    path: "/learn-arabic",
    crumb: "Artikel maktub",
    title: "Belajar Bahasa Arab: Artikel Bahasa Indonesia | Klovers",
    h1: "Belajar bahasa Arab: artikel dalam bahasa Indonesia",
    description: (n) => `${n} artikel belajar bahasa Arab untuk orang Indonesia: huruf dan pelafalan, tata bahasa, percakapan, bahasa Arab umrah, dan dialek Mesir.`,
    intro: (n) => `${n} artikel praktis untuk penutur bahasa Indonesia: dari bisa membaca huruf Arab sampai benar-benar paham dan berani bicara.`,
    batches: [{ from: 0, date: "2027-01-02" }],
  },
  buda: {
    file: "budaArticlesId.json",
    path: "/learn-hungarian",
    crumb: "Artikel Buda",
    title: "Belajar Bahasa Hungaria: Artikel Bahasa Indonesia | Klovers",
    h1: "Belajar bahasa Hungaria: artikel dalam bahasa Indonesia",
    description: (n) => `${n} artikel belajar bahasa Hungaria untuk orang Indonesia: pelafalan, kalimat sehari-hari, tata bahasa, kuliah dan kerja di Hungaria.`,
    intro: (n) => `${n} artikel praktis untuk penutur bahasa Indonesia: kalimat pertama, tata bahasa yang masuk akal, dan bahasa untuk kuliah serta hidup di Hungaria.`,
    batches: [{ from: 0, date: "2027-01-02" }],
  },
};

/** Libraries by the language of the URL (/zh/..., /de/..., /id/...). */
export const LOCAL_LIBRARIES = { zh: ZH_LIBRARY, de: DE_LIBRARY, id: ID_LIBRARY };
