/**
 * The downloadable books a student can be given (book_assignments.book_id).
 *
 * Each file lives in the PRIVATE `student-materials` bucket at `path`; the
 * student downloads it through a one-hour signed link from the dashboard.
 * To add a level: upload the PDF under books/, add an entry here.
 *
 * Each level has one book per class language: Arabic groups get the Arabic
 * edition, English groups the English one (app_private.level_book_id picks
 * it from schedule_packages.class_language when a group starts).
 *
 * `hangul-1` (the old web book at /hangul-book, removed 27 Sep 2026) is
 * deliberately absent: it is not a file, so the dashboard card skips it.
 *
 * `use` sorts the admin Books library (28 Sep 2026):
 *   teaching — level books, a free gift when a group starts
 *   store    — store editions sold in /shop (a Stripe product's book_id);
 *              same content, written for self-study, answer key open,
 *              licence = personal use of the buyer
 *   free     — trial-class guides
 *   topik    — official TOPIK past papers (NIIED), kept for teachers and for
 *              TOPIK practice; assigned to a student by hand only
 *
 * `titleAr` / `titleEn` are the titles PRINTED ON THE COVER, not descriptions
 * of the book. Four of them drifted and were corrected on 6 Oct 2026: the A0
 * teaching pair said "الكتاب الكوري للمبتدئين" while their covers say
 * "الهانغُل من الصفر", and the trial pair said "دليل الحصة التجريبية" while
 * their covers say "حصتك التجريبية" / "Your First Korean Class". A student
 * reading a title here that is not the title on the file they downloaded has
 * no way to tell the two apart. The store editions were already right, which
 * is how the drift was found. If a cover is restyled, this is the second
 * place to update.
 */
export const BOOKS = {
  "hangul-a0": {
    use: "teaching",
    lang: "ar",
    path: "books/hangul-a0.pdf",
    fileName: "Klovers-A0-Hangul.pdf",
    badge: "A0",
    titleAr: "الهانغُل من الصفر: المستوى A0",
    titleEn: "Hangeul from Zero: Level A0 (Arabic edition)",
    subtitleAr: "تمهيد الهانغُل · ٤ حصص",
    subtitleEn: "Hangul primer · 4 classes",
  },
  "hangul-a0-en": {
    use: "teaching",
    lang: "en",
    path: "books/hangul-a0-en.pdf",
    fileName: "Klovers-A0-Hangul-English.pdf",
    badge: "A0",
    titleAr: "الهانغُل من الصفر: المستوى A0 (النسخة الإنجليزية)",
    titleEn: "Hangeul from Zero: Level A0",
    subtitleAr: "تمهيد الهانغُل · ٤ حصص",
    subtitleEn: "Hangul primer · 4 classes",
  },
  "book-1": {
    use: "teaching",
    lang: "ar",
    path: "books/book-1.pdf",
    fileName: "Klovers-Level-1-Korean.pdf",
    badge: "1",
    titleAr: "الكورية: أول محادثة، المستوى ١",
    titleEn: "Korean: First Conversation, Level 1 (Arabic edition)",
    subtitleAr: "سوق المفردات · ٢٤ حصة",
    subtitleEn: "Vocabulary Market · 24 classes",
  },
  "book-2": {
    use: "teaching",
    lang: "ar",
    path: "books/book-2.pdf",
    fileName: "Klovers-Level-2-Korean.pdf",
    badge: "2",
    titleAr: "الكوريّة: مقهى المحادثة، المستوى ٢",
    titleEn: "Korean: Conversation Café, Level 2 (Arabic edition)",
    subtitleAr: "مقهى المحادثة · ٢٤ حصة",
    subtitleEn: "Conversation Café · 24 classes",
  },
  "book-2-en": {
    use: "teaching",
    lang: "en",
    path: "books/book-2-en.pdf",
    fileName: "Klovers-Level-2-Korean-English.pdf",
    badge: "2",
    titleAr: "الكوريّة: مقهى المحادثة، المستوى ٢ (النسخة الإنجليزية)",
    titleEn: "Korean: Conversation Café, Level 2",
    subtitleAr: "مقهى المحادثة · ٢٤ حصة",
    subtitleEn: "Conversation Café · 24 classes",
  },
  "trial-guide-ar": {
    use: "free",
    lang: "ar",
    path: "books/trial-guide-ar.pdf",
    fileName: "Klovers-Trial-Guide-AR.pdf",
    badge: "دليل",
    titleAr: "حصتك التجريبية",
    titleEn: "Your First Korean Class (Arabic edition)",
    subtitleAr: "ما يحدث في الحصة التجريبية · ٧ صفحات",
    subtitleEn: "What happens in the trial class · 7 pages",
  },
  "trial-guide-en": {
    use: "free",
    lang: "en",
    path: "books/trial-guide-en.pdf",
    fileName: "Klovers-Trial-Guide-EN.pdf",
    badge: "Guide",
    titleAr: "حصتك التجريبية (النسخة الإنجليزية)",
    titleEn: "Your First Korean Class",
    subtitleAr: "ما يحدث في الحصة التجريبية · ٧ صفحات",
    subtitleEn: "What happens in the trial class · 7 pages",
  },
  "hangul-a0-store": {
    use: "store",
    lang: "ar",
    path: "books/hangul-a0-store.pdf",
    fileName: "Klovers-A0-Hangul.pdf",
    badge: "A0",
    titleAr: "الهانغُل من الصفر: المستوى A0",
    titleEn: "Hangeul from Zero: Level A0 (store, Arabic)",
    subtitleAr: "نسخة الدراسة الذاتية · ٧١ صفحة",
    subtitleEn: "Self-study edition · 71 pages",
  },
  "hangul-a0-en-store": {
    use: "store",
    lang: "en",
    path: "books/hangul-a0-en-store.pdf",
    fileName: "Klovers-A0-Hangeul-English.pdf",
    badge: "A0",
    titleAr: "الهانغُل من الصفر: المستوى A0 (النسخة الإنجليزية)",
    titleEn: "Hangeul from Zero: Level A0 (store, English)",
    subtitleAr: "نسخة الدراسة الذاتية · ٧١ صفحة",
    subtitleEn: "Self-study edition · 71 pages",
  },
  "cluby-coloring-1": {
    use: "store",
    lang: "ar",
    path: "books/cluby-coloring-1.pdf",
    fileName: "Klovers-Cluby-Coloring-Book-1.pdf",
    badge: "تلوين",
    titleAr: "كلوبي والبيضة المضيئة: كتاب تلوين",
    titleEn: "Cluby and the Glowing Egg: colouring book 1 (Arabic)",
    subtitleAr: "قصة وتلوين للأعمار ٤–٧ · ١٥ صفحة",
    subtitleEn: "Story colouring book, ages 4–7 · 15 pages",
  },
  "buda-hu-a1": {
    use: "teaching",
    lang: "ar",
    path: "books/buda-hu-a1.pdf",
    fileName: "Klovers-Hungarian-A1-Arabic.pdf",
    badge: "A1",
    titleAr: "دليل قواعد المجرية: المستوى A1",
    titleEn: "Hungarian Grammar Guide, A1 units 1-5 (Arabic)",
    subtitleAr: "١٠ حصص · نصف ساعة للحصة · ١٠٢ صفحة",
    subtitleEn: "10 classes of 30 minutes · 102 pages",
  },
  "buda-hu-a1-b1": {
    use: "teaching",
    lang: "ar",
    path: "books/buda-hu-a1-b1.pdf",
    fileName: "Buda-Hungarian-A1-Book-1-Arabic.pdf",
    badge: "A1",
    titleAr: "المجرية من الصفر: الكتاب الأول",
    titleEn: "Hungarian from zero: book 1 (Arabic)",
    subtitleAr: "الأبجدية و١٠ وحدات · ١٧٥ صفحة",
    subtitleEn: "Alphabet and 10 units · 175 pages",
  },
  "buda-hu-a1-c1": {
    use: "teaching",
    lang: "ar",
    path: "books/buda-hu-a1-c1.pdf",
    fileName: "Buda-Hungarian-Class-1-Arabic.pdf",
    badge: "A1",
    titleAr: "المجرية من الصفر: الحصة الأولى",
    titleEn: "Hungarian from zero: class 1 (Arabic)",
    subtitleAr: "الحروف · ٣٠ دقيقة · ٧ صفحات",
    subtitleEn: "The alphabet · 30 minutes · 7 pages",
  },
  "ko-tour-c01": {
    use: "teaching",
    lang: "ar",
    path: "books/ko-tour-c01.pdf",
    fileName: "Klovers-Tour-Korean-Class-01.pdf",
    badge: "1",
    titleAr: "كوري الوفود السياحية: الحصة ١، تذكّر: الجملة الأساسية",
    titleEn: "Korean for tour delegations: class 1, basic sentences (review) (Arabic)",
    subtitleAr: "ساعة للحصة مع الواجب والإجابات · ١٥ صفحة",
    subtitleEn: "One-hour class with homework and answers · 15 pages",
  },
  "ko-tour-c02": {
    use: "teaching",
    lang: "ar",
    path: "books/ko-tour-c02.pdf",
    fileName: "Klovers-Tour-Korean-Class-02.pdf",
    badge: "2",
    titleAr: "كوري الوفود السياحية: الحصة ٢، تذكّر: الأفعال والأزمنة",
    titleEn: "Korean for tour delegations: class 2, verbs and tenses (review) (Arabic)",
    subtitleAr: "ساعة للحصة مع الواجب والإجابات · ١٥ صفحة",
    subtitleEn: "One-hour class with homework and answers · 15 pages",
  },
  "ko-tour-c03": {
    use: "teaching",
    lang: "ar",
    path: "books/ko-tour-c03.pdf",
    fileName: "Klovers-Tour-Korean-Class-03.pdf",
    badge: "3",
    titleAr: "كوري الوفود السياحية: الحصة ٣، تذكّر: الأرقام والوقت والمكان",
    titleEn: "Korean for tour delegations: class 3, numbers, time and place (review) (Arabic)",
    subtitleAr: "ساعة للحصة مع الواجب والإجابات · ١٥ صفحة",
    subtitleEn: "One-hour class with homework and answers · 15 pages",
  },
  "ko-tour-c04": {
    use: "teaching",
    lang: "ar",
    path: "books/ko-tour-c04.pdf",
    fileName: "Klovers-Tour-Korean-Class-04.pdf",
    badge: "4",
    titleAr: "كوري الوفود السياحية: الحصة ٤، تذكّر: الربط والطلب",
    titleEn: "Korean for tour delegations: class 4, linking and requests (review) (Arabic)",
    subtitleAr: "ساعة للحصة مع الواجب والإجابات · ١٥ صفحة",
    subtitleEn: "One-hour class with homework and answers · 15 pages",
  },
  "ko-tour-c05": {
    use: "teaching",
    lang: "ar",
    path: "books/ko-tour-c05.pdf",
    fileName: "Klovers-Tour-Korean-Class-05.pdf",
    badge: "5",
    titleAr: "كوري الوفود السياحية: الحصة ٥، التقديم والافتتاح",
    titleEn: "Korean for tour delegations: class 5, introductions and opening (Arabic)",
    subtitleAr: "ساعة للحصة مع الواجب والإجابات · ١٥ صفحة",
    subtitleEn: "One-hour class with homework and answers · 15 pages",
  },
  "ko-tour-c06": {
    use: "teaching",
    lang: "ar",
    path: "books/ko-tour-c06.pdf",
    fileName: "Klovers-Tour-Korean-Class-06.pdf",
    badge: "6",
    titleAr: "كوري الوفود السياحية: الحصة ٦، الأزمنة والروابط",
    titleEn: "Korean for tour delegations: class 6, tenses and connectors (Arabic)",
    subtitleAr: "ساعة للحصة مع الواجب والإجابات · ١٥ صفحة",
    subtitleEn: "One-hour class with homework and answers · 15 pages",
  },
  "ko-tour-c07": {
    use: "teaching",
    lang: "ar",
    path: "books/ko-tour-c07.pdf",
    fileName: "Klovers-Tour-Korean-Class-07.pdf",
    badge: "7",
    titleAr: "كوري الوفود السياحية: الحصة ٧، الجمل الوصفية وعرض المعلومات",
    titleEn: "Korean for tour delegations: class 7, descriptive clauses and presenting (Arabic)",
    subtitleAr: "ساعة للحصة مع الواجب والإجابات · ١٥ صفحة",
    subtitleEn: "One-hour class with homework and answers · 15 pages",
  },
  "ko-tour-c08": {
    use: "teaching",
    lang: "ar",
    path: "books/ko-tour-c08.pdf",
    fileName: "Klovers-Tour-Korean-Class-08.pdf",
    badge: "8",
    titleAr: "كوري الوفود السياحية: الحصة ٨، الكلام المنقول",
    titleEn: "Korean for tour delegations: class 8, reported speech (Arabic)",
    subtitleAr: "ساعة للحصة مع الواجب والإجابات · ١٥ صفحة",
    subtitleEn: "One-hour class with homework and answers · 15 pages",
  },
  "ko-tour-c09": {
    use: "teaching",
    lang: "ar",
    path: "books/ko-tour-c09.pdf",
    fileName: "Klovers-Tour-Korean-Class-09.pdf",
    badge: "9",
    titleAr: "كوري الوفود السياحية: الحصة ٩، يوم كامل مع الوفد",
    titleEn: "Korean for tour delegations: class 9, a full day with the delegation (Arabic)",
    subtitleAr: "ساعة للحصة مع الواجب والإجابات · ١٥ صفحة",
    subtitleEn: "One-hour class with homework and answers · 15 pages",
  },
  "ko-tour-c10": {
    use: "teaching",
    lang: "ar",
    path: "books/ko-tour-c10.pdf",
    fileName: "Klovers-Tour-Korean-Class-10.pdf",
    badge: "10",
    titleAr: "كوري الوفود السياحية: الحصة ١٠، مرافقة الوفد السياحي",
    titleEn: "Korean for tour delegations: class 10, accompanying the delegation (Arabic)",
    subtitleAr: "ساعة للحصة مع الواجب والإجابات · ١٥ صفحة",
    subtitleEn: "One-hour class with homework and answers · 15 pages",
  },
  "ko-tour-10-short": {
    use: "teaching",
    lang: "ar",
    path: "books/ko-tour-10-short.pdf",
    fileName: "Klovers-Tour-Korean-10-Classes.pdf",
    badge: "سياحة",
    titleAr: "كوري الوفود السياحية: النسخة المختصرة",
    titleEn: "Korean for tour delegations: 10 classes (Arabic)",
    subtitleAr: "١٠ حصص · ساعة للحصة · ١٣٣ صفحة",
    subtitleEn: "10 one-hour classes with homework · 133 pages",
  },
  "ko-tour-10": {
    use: "teaching",
    lang: "ar",
    path: "books/ko-tour-10.pdf",
    fileName: "Klovers-Tour-Korean-Full.pdf",
    badge: "سياحة",
    titleAr: "كوري الوفود السياحية",
    titleEn: "Korean for tour delegations: full book (Arabic)",
    subtitleAr: "الكتاب الكامل · ١٠ وحدات · ٢٩٣ صفحة",
    subtitleEn: "Full book, 10 units · 293 pages",
  },
  "topik-i-91-reading": {
    use: "topik",
    lang: "ko",
    path: "books/topik-i-91-reading.pdf",
    fileName: "TOPIK-I-91-Reading.pdf",
    badge: "TOPIK",
    titleAr: "توبيك ١: القراءة، الامتحان ٩١",
    titleEn: "TOPIK I: Reading, test 91",
    subtitleAr: "امتحان سابق رسمي · الأسئلة ٣١–٧٠ · ١٧ صفحة",
    subtitleEn: "Official past paper · questions 31–70 · 17 pages",
  },
  "topik-i-96-reading": {
    use: "topik",
    lang: "ko",
    path: "books/topik-i-96-reading.pdf",
    fileName: "TOPIK-I-96-Reading.pdf",
    badge: "TOPIK",
    titleAr: "توبيك ١: القراءة، الامتحان ٩٦",
    titleEn: "TOPIK I: Reading, test 96",
    subtitleAr: "امتحان سابق رسمي · الأسئلة ٣١–٧٠ · ١٧ صفحة",
    subtitleEn: "Official past paper · questions 31–70 · 17 pages",
  },
  "topik-i-102-reading": {
    use: "topik",
    lang: "ko",
    path: "books/topik-i-102-reading.pdf",
    fileName: "TOPIK-I-102-Reading.pdf",
    badge: "TOPIK",
    titleAr: "توبيك ١: القراءة، الامتحان ١٠٢",
    titleEn: "TOPIK I: Reading, test 102",
    subtitleAr: "امتحان سابق رسمي · الأسئلة ٣١–٧٠ · ١٩ صفحة",
    subtitleEn: "Official past paper · questions 31–70 · 19 pages",
  },
} as const;

export type BookId = keyof typeof BOOKS;

/**
 * Cover thumbnails (300px wide WebP, ~20 KB), shipped with the site.
 *
 * These were remade on 5 Oct 2026 from the restyled covers. The range was put
 * on one cover template on 1 Oct, but these thumbnails still pointed at the
 * pre-restyle files in the marketing-images bucket — so Admin -> Book Plan
 * showed the new aligned covers while the shop shelf, the Books screen and a
 * student's My Books all showed the old mismatched ones. Re spotted it from
 * the shelf.
 *
 * They are generated from public/picture-library/scenes/cover_*.jpg, which is
 * where a restyled cover lands first. Restyle a cover and this is the second
 * place to update; nothing derives it automatically.
 */
export const BOOK_COVERS: Record<BookId, string> = {
  "hangul-a0": "/book-covers/hangul-a0.webp",
  "hangul-a0-en": "/book-covers/hangul-a0-en.webp",
  "book-1": "/book-covers/book-1.webp",
  "book-2": "/book-covers/book-2.webp",
  "book-2-en": "/book-covers/book-2-en.webp",
  "trial-guide-ar": "/book-covers/trial-guide-ar.webp",
  "trial-guide-en": "/book-covers/trial-guide-en.webp",
  // Store editions share the student editions' covers.
  "hangul-a0-store": "/book-covers/hangul-a0.webp",
  "hangul-a0-en-store": "/book-covers/hangul-a0-en.webp",
  // Colouring books: covers shipped with the site.
  "cluby-coloring-1": "/book-covers/cluby-coloring-1.webp",
  // TOPIK past papers: plain Klovers thumbnails shipped with the site.
  "buda-hu-a1": "/book-covers/buda-hu-a1.webp",
  "buda-hu-a1-b1": "/book-covers/buda-hu-a1-b1.webp",
  "buda-hu-a1-c1": "/book-covers/buda-hu-a1-c1.webp",
  "ko-tour-c01": "/book-covers/ko-tour-c01.webp",
  "ko-tour-c02": "/book-covers/ko-tour-c02.webp",
  "ko-tour-c03": "/book-covers/ko-tour-c03.webp",
  "ko-tour-c04": "/book-covers/ko-tour-c04.webp",
  "ko-tour-c05": "/book-covers/ko-tour-c05.webp",
  "ko-tour-c06": "/book-covers/ko-tour-c06.webp",
  "ko-tour-c07": "/book-covers/ko-tour-c07.webp",
  "ko-tour-c08": "/book-covers/ko-tour-c08.webp",
  "ko-tour-c09": "/book-covers/ko-tour-c09.webp",
  "ko-tour-c10": "/book-covers/ko-tour-c10.webp",
  "ko-tour-10-short": "/book-covers/ko-tour-10-short.webp",
  "ko-tour-10": "/book-covers/ko-tour-10.webp",
  "topik-i-91-reading": "/book-covers/topik-i-91.webp",
  "topik-i-96-reading": "/book-covers/topik-i-96.webp",
  "topik-i-102-reading": "/book-covers/topik-i-102.webp",
};
