/**
 * language-page-meta.mjs - which pages have their own German (/de), Bahasa
 * (/id) and Chinese (/zh) URL, and their title and description there
 * (26 Dec 2026).
 *
 * These were display languages on the English URLs, so search engines could
 * index the articles in each language but never the pages that sell the
 * classes. Every language here has the SAME ten pages (a test checks it).
 * Arabic keeps its own, longer list in arabic-page-meta.mjs. The crawler HTML
 * is in language-pages.mjs, which only the build reads.
 * Consumers: scripts/prerender-meta.mjs, api/sitemap.xml.js,
 * src/lib/languageRoutes.ts, and (by test) src/App.tsx and vercel.json.
 */
export const LANGUAGE_PAGE_META = {
  de: [
    { path: "/", title: "Klovers: Koreanisch live online lernen in kleinen Gruppen", description: "Klovers: Koreanisch live online lernen mit echter Lehrerin, in kleinen Gruppen oder im Einzelunterricht auf Englisch. Mit kostenloser Probestunde und Einstufungstest." },
    { path: "/courses", title: "Koreanischkurse online: von Hangul bis Stufe 6", description: "Koreanischkurse bei Klovers: Hangul in vier Stunden, dann Stufe 1 bis 6 mit Blick auf TOPIK. Live-Unterricht mit Lehrerin auf Englisch, einmal pro Woche." },
    { path: "/pricing", title: "Koreanischkurse: Preise und Pläne", description: "Die Klovers-Preise richten sich nach dem Land. Gruppenunterricht einmal pro Woche: 1, 3 oder 6 Monate (4, 12 oder 24 Stunden). Einzelunterricht ebenfalls." },
    { path: "/free-trial", title: "Kostenlose Koreanischstunde buchen", description: "Teste eine kostenlose 30-minütige Live-Koreanischstunde bei Klovers. Mit echter Lehrerin, auf Englisch, ohne Kreditkarte und ohne Konto." },
    { path: "/enroll-now", title: "Zum Koreanischkurs anmelden | Klovers", description: "Komm zu Klovers: Wähle Unterrichtsform und Termin und sprich sicher Koreanisch in Live-Onlinekursen mit echter Lehrerin." },
    { path: "/placement-test", title: "Koreanisch-Einstufungstest, kostenlos", description: "Kostenloser Koreanisch-Einstufungstest von Klovers: 52 Lesefragen im TOPIK-Format, von Hangul bis Stufe 4. Start ohne Anmeldung." },
    { path: "/about", title: "Über uns: Lerne deine Koreanischlehrerin kennen", description: "Klovers wurde von Reham Elshrkawy gegründet. Sie hat Koreanisch und koreanische Literatur studiert und in 13 Jahren mehr als 200 Lernende unterrichtet." },
    { path: "/contact", title: "Kontakt: Fragen zu den Koreanischkursen", description: "Schreib Klovers zu Koreanischkursen, Anmeldung oder allen anderen Fragen: per Nachricht oder über WhatsApp. Wir antworten dir." },
    { path: "/topik-exam-preparation", title: "TOPIK-Vorbereitung: Aufbau, Punkte und Lernplan", description: "So funktioniert TOPIK: TOPIK I und II, Teile, Zeiten und Punkte je Stufe, dazu der TOPIK-Kurs von Klovers mit alten Prüfungen und Schreibtraining." },
    { path: "/blog", title: "Klovers Journal: Korea entdecken, Koreanisch lernen", description: "Artikel, Wörter, Geschichten und Erfahrungen rund um Korea und die koreanische Sprache, auf Deutsch. Eine Reise mit sechs Stationen." },
  ],
  id: [
    { path: "/", title: "Klovers: Kelas Bahasa Korea Online Langsung, Grup Kecil", description: "Klovers: kelas bahasa Korea langsung dengan pengajar sungguhan, dalam grup kecil atau privat, dalam bahasa Inggris. Ada kelas percobaan dan tes penempatan gratis." },
    { path: "/courses", title: "Kursus Bahasa Korea Online: Hangul sampai Level 6", description: "Kursus bahasa Korea Klovers: Hangul dalam empat kelas, lalu Level 1 sampai 6 menuju TOPIK. Kelas langsung bersama pengajar dalam bahasa Inggris, sekali seminggu." },
    { path: "/pricing", title: "Harga Kursus Bahasa Korea & Paket", description: "Harga Klovers ditentukan berdasarkan negara. Kelas grup seminggu sekali: 1, 3, atau 6 bulan (4, 12, atau 24 kelas). Kelas privat juga tersedia." },
    { path: "/free-trial", title: "Kelas Bahasa Korea Gratis: Pesan Tempatmu", description: "Coba kelas bahasa Korea langsung gratis selama 30 menit di Klovers. Pengajar sungguhan, dalam bahasa Inggris, tanpa kartu kredit dan tanpa akun." },
    { path: "/enroll-now", title: "Daftar Kelas Bahasa Korea", description: "Bergabung dengan Klovers: pilih jenis kelas dan jadwal, lalu mulai berbicara bahasa Korea dengan percaya diri di kelas online langsung bersama pengajar sungguhan." },
    { path: "/placement-test", title: "Tes Penempatan Bahasa Korea Gratis", description: "Tes penempatan bahasa Korea gratis dari Klovers: 52 soal membaca berformat TOPIK, dari Hangul sampai Level 4. Bisa mulai tanpa mendaftar." },
    { path: "/about", title: "Tentang Kami: Kenali Pengajar Bahasa Korea Anda", description: "Klovers didirikan oleh Reham Elshrkawy, lulusan bahasa dan sastra Korea dari Al-Alsun, yang telah mengajar bahasa Korea selama 13 tahun kepada lebih dari 200 siswa." },
    { path: "/contact", title: "Hubungi Kami: Pertanyaan tentang Kelas Korea", description: "Hubungi Klovers mengenai kursus bahasa Korea, pendaftaran, atau pertanyaan lainnya. Kirim pesan atau hubungi kami di WhatsApp dan kami akan membalas." },
    { path: "/topik-exam-preparation", title: "Persiapan Ujian TOPIK: Format, Nilai & Rencana Belajar", description: "Cara kerja ujian TOPIK: TOPIK I dan II, bagian, waktu, dan nilai tiap level, plus jalur TOPIK Klovers dengan soal ujian lama dan latihan menulis." },
    { path: "/blog", title: "Jurnal Klovers: Temukan Korea, Belajar Bahasa Korea", description: "Artikel, kata, cerita dan pengalaman tentang Korea dan bahasa Korea dalam bahasa Indonesia: perjalanan enam stasiun bersama Klovers." },
  ],
  zh: [
    { path: "/", title: "Klovers：线上韩语直播小班课，真人老师授课", description: "Klovers 线上韩语直播课：真人老师，小班或一对一，用英语讲解。提供免费体验课和免费韩语分级测试。" },
    { path: "/courses", title: "线上韩语课程：从韩文字母到 6 级", description: "Klovers 韩语课程：四节课学会韩文字母，然后从 1 级到 6 级，为 TOPIK 做准备。老师直播授课，用英语讲解，每周一次。" },
    { path: "/pricing", title: "韩语课程价格与方案", description: "Klovers 的价格按国家设定。小班课每周一次：1、3 或 6 个月（4、12 或 24 节课）。也有私教课。" },
    { path: "/free-trial", title: "预约免费韩语课", description: "在 Klovers 免费体验 30 分钟韩语直播课。真人老师，用英语授课，无需信用卡，无需注册。" },
    { path: "/enroll-now", title: "报名韩语课程 | Klovers", description: "加入 Klovers：选择课程类型和时间，在真人老师的线上直播课中自信地开口说韩语。" },
    { path: "/placement-test", title: "免费韩语分级测试", description: "Klovers 免费韩语分级测试：52 道 TOPIK 形式的阅读题，从韩文字母到 4 级，无需注册即可开始。" },
    { path: "/about", title: "关于我们：认识你的韩语老师", description: "Klovers 由 Reham Elshrkawy 创立。她毕业于 Al-Alsun 语言学院韩国语言文学专业，教韩语 13 年，教过 200 多名学员。" },
    { path: "/contact", title: "联系我们：韩语课程咨询", description: "关于韩语课程、报名或其他问题，欢迎联系 Klovers。留言或在 WhatsApp 上写信给我们，我们会回复。" },
    { path: "/topik-exam-preparation", title: "TOPIK 备考：考试形式、评分与学习计划", description: "TOPIK 考试全解：TOPIK I 和 II、各部分、时间和各级别分数，以及 Klovers 的 TOPIK 专项，含真题和写作练习。" },
    { path: "/blog", title: "Klovers 期刊：发现韩国，学习韩语", description: "关于韩国和韩语的中文文章、词汇、故事与体验，和 Klovers 一起走过六站旅程。" },
  ],
};

export const PAGE_LANGUAGES = Object.keys(LANGUAGE_PAGE_META);

/** The hreflang value: Chinese is Simplified, as in the page's own <html lang>. */
export const hreflangOf = (lang) => (lang === "zh" ? "zh-CN" : lang);

/** ("/pricing", "de") -> "/de/pricing", ("/", "zh") -> "/zh"; null when there is no such page. */
export const localTwinOf = (path, lang) =>
  LANGUAGE_PAGE_META[lang]?.some((p) => p.path === path) ? `/${lang}${path === "/" ? "" : path}` : null;

/** Every extra member of an English page's hreflang cluster, as [hreflang, path]. */
export const localAlternatesOf = (enPath) =>
  PAGE_LANGUAGES.flatMap((lang) => {
    const twin = localTwinOf(enPath, lang);
    return twin ? [[hreflangOf(lang), twin]] : [];
  });
