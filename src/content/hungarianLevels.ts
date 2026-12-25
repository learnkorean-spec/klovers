/**
 * The six Hungarian levels (CEFR), one page each under /learn-hungarian/levels.
 * Shared by HungarianLevelsPage.tsx and scripts/prerender-meta.mjs, so keep it
 * plain data with no imports. Hours are unofficial running totals from zero,
 * the same figures as the level map in the Buda book.
 */
export type HuLevel = {
  id: "a1" | "a2" | "b1" | "b2" | "c1" | "c2";
  name: { en: string; ar: string };
  summary: { en: string; ar: string };
  hours: { en: string; ar: string };
  can: { en: string[]; ar: string[] };
  learn: { en: string[]; ar: string[] };
  example: { hu: string; en: string; ar: string };
  ecl: boolean;
};

export const HU_LEVELS: HuLevel[] = [
  {
    id: "a1",
    name: { en: "Beginner", ar: "مبتدئ" },
    summary: { en: "Start from zero: read the letters, introduce yourself and ask simple questions.", ar: "ابدأ من الصفر: تقرأ الحروف، وتعرّف بنفسك، وتسأل أسئلة بسيطة." },
    hours: { en: "100 to 130 hours", ar: "من 100 إلى 130 ساعة" },
    can: {
      en: ["Greet people and introduce yourself", "Say where you are from and what you do", "Ask simple questions and understand slow answers", "Use numbers, days and the time"],
      ar: ["تحيي الناس وتعرّف بنفسك", "تقول من أين أنت وماذا تعمل", "تسأل أسئلة بسيطة وتفهم الإجابة البطيئة", "تستعمل الأعداد والأيام والساعة"],
    },
    learn: {
      en: ["The 44 letters and their sounds", "Vowel harmony", "The verb to be (van)", "The present tense", "Question words", "First case endings and the plural"],
      ar: ["الحروف الأربعة والأربعين وأصواتها", "انسجام الحروف المتحركة", "فعل الكينونة (van)", "الزمن المضارع", "أدوات السؤال", "أولى لواحق الأسماء والجمع"],
    },
    example: { hu: "Szia! Anna vagyok.", en: "Hi! I am Anna.", ar: "مرحبًا! أنا آنّا." },
    ecl: false,
  },
  {
    id: "a2",
    name: { en: "Elementary", ar: "أساسي" },
    summary: { en: "Handle daily life: shopping, directions, family and what happened yesterday.", ar: "تتدبر الحياة اليومية: التسوق، والطريق، والأسرة، وما حدث أمس." },
    hours: { en: "about 260 hours", ar: "نحو 260 ساعة" },
    can: {
      en: ["Shop and order food", "Ask the way and follow directions", "Talk about your family and your day", "Tell what you did yesterday"],
      ar: ["تتسوق وتطلب الطعام", "تسأل عن الطريق وتتبع الإرشادات", "تتحدث عن أسرتك ويومك", "تحكي ما فعلته أمس"],
    },
    learn: {
      en: ["Definite and indefinite conjugation", "The past tense", "Possessive endings", "Endings for into, in and out of", "Verb prefixes such as meg and el", "Comparing things"],
      ar: ["تصريف الفعل المعرّف وغير المعرّف", "الزمن الماضي", "لواحق الملكية", "لواحق: إلى الداخل، وفي، ومن", "سوابق الأفعال مثل meg و el", "المقارنة"],
    },
    example: { hu: "Tegnap a piacon voltam, és almát vettem.", en: "Yesterday I was at the market and bought apples.", ar: "كنت أمس في السوق واشتريت تفاحًا." },
    ecl: true,
  },
  {
    id: "b1",
    name: { en: "Intermediate", ar: "متوسط" },
    summary: { en: "Manage on your own: plans, opinions and stories.", ar: "تعتمد على نفسك: الخطط، والآراء، والحكايات." },
    hours: { en: "about 500 hours", ar: "نحو 500 ساعة" },
    can: {
      en: ["Deal with most situations while living in Hungary", "Tell a story and describe plans", "Give your opinion with a reason", "Understand clear talk on familiar topics"],
      ar: ["تتصرف في أغلب المواقف أثناء العيش في المجر", "تحكي قصة وتصف خططك", "تبدي رأيك مع السبب", "تفهم الحديث الواضح في الموضوعات المألوفة"],
    },
    learn: {
      en: ["The future with fog", "The conditional", "The imperative", "Infinitives with personal endings", "Relative clauses", "More verb prefixes"],
      ar: ["المستقبل بالفعل fog", "صيغة الشرط", "صيغة الأمر", "المصدر بلواحق الأشخاص", "جمل الصلة", "مزيد من سوابق الأفعال"],
    },
    example: { hu: "Ha lenne időm, elmennék Budapestre.", en: "If I had time, I would go to Budapest.", ar: "لو كان لدي وقت لذهبت إلى بودابست." },
    ecl: true,
  },
  {
    id: "b2",
    name: { en: "Upper intermediate", ar: "فوق المتوسط" },
    summary: { en: "Discuss, follow the news and write work messages.", ar: "تناقش، وتتابع الأخبار، وتكتب رسائل العمل." },
    hours: { en: "740 to 780 hours", ar: "من 740 إلى 780 ساعة" },
    can: {
      en: ["Join a discussion and defend your view", "Follow news and many TV programmes", "Write clear emails and reports", "Talk with native speakers with less effort"],
      ar: ["تشارك في النقاش وتدافع عن رأيك", "تتابع الأخبار وكثيرًا من برامج التلفزيون", "تكتب رسائل وتقارير واضحة", "تحادث أهل اللغة بجهد أقل"],
    },
    learn: {
      en: ["Word order and focus", "Reported speech", "Making someone do something (\u2066-tat, -tet\u2069)", "Can and may (\u2066-hat, -het\u2069)", "Participles"],
      ar: ["ترتيب الكلمات والتركيز", "الكلام المنقول", "صيغة جعل غيرك يفعل (\u2066-tat, -tet\u2069)", "الإمكان والجواز (\u2066-hat, -het\u2069)", "أسماء الفاعل والمفعول"],
    },
    example: { hu: "Azt mondta, hogy holnap nem tud jönni.", en: "He said he cannot come tomorrow.", ar: "قال إنه لا يستطيع المجيء غدًا." },
    ecl: true,
  },
  {
    id: "c1",
    name: { en: "Advanced", ar: "متقدم" },
    summary: { en: "Work and study in Hungarian with ease.", ar: "تعمل وتدرس بالمجرية بطلاقة." },
    hours: { en: "1000 to 1100 hours", ar: "من 1000 إلى 1100 ساعة" },
    can: {
      en: ["Understand long talks and demanding texts", "Speak fluently without searching for words", "Write detailed, well ordered texts", "Use formal and informal styles"],
      ar: ["تفهم الأحاديث الطويلة والنصوص الصعبة", "تتحدث بطلاقة دون بحث عن الكلمات", "تكتب نصوصًا مفصلة ومرتبة", "تستعمل الأسلوب الرسمي وغير الرسمي"],
    },
    learn: {
      en: ["Long noun and participle structures", "Official and academic language", "Idioms", "Fine differences between similar words"],
      ar: ["التراكيب الاسمية الطويلة", "اللغة الرسمية والأكاديمية", "التعبيرات الاصطلاحية", "الفروق الدقيقة بين الكلمات المتقاربة"],
    },
    example: { hu: "A kérelmet a határidő lejárta előtt kell benyújtani.", en: "The application must be submitted before the deadline.", ar: "يجب تقديم الطلب قبل انتهاء المهلة." },
    ecl: true,
  },
  {
    id: "c2",
    name: { en: "Mastery", ar: "إتقان" },
    summary: { en: "Understand almost everything and express yourself precisely.", ar: "تفهم كل شيء تقريبًا وتعبّر بدقة." },
    hours: { en: "more than 1100 hours", ar: "أكثر من 1100 ساعة" },
    can: {
      en: ["Understand almost everything you hear or read", "Catch humour and hidden meaning", "Summarise from many sources", "Choose the exact style for each situation"],
      ar: ["تفهم كل ما تسمعه أو تقرؤه تقريبًا", "تلتقط الدعابة والمعنى الخفي", "تلخص من مصادر كثيرة", "تختار الأسلوب المناسب لكل موقف"],
    },
    learn: {
      en: ["Literature and style", "Proverbs and cultural references", "Wordplay", "Regional and spoken varieties"],
      ar: ["الأدب والأسلوب", "الأمثال والإشارات الثقافية", "اللعب بالألفاظ", "اللهجات ولغة الحديث"],
    },
    example: { hu: "Ahány ház, annyi szokás.", en: "Every home has its own customs.", ar: "لكل بيت عاداته." },
    ecl: false,
  },
];

export const HU_LEVELS_PATH = "/learn-hungarian/levels";

export const HU_LEVELS_META = {
  en: {
    title: "Hungarian levels A1 to C2: study hours and grammar | Buda",
    description: "The six Hungarian levels from A1 to C2: what you can do at each one, the grammar you meet, the approximate study hours and the ECL exam.",
    h1: "Hungarian levels from A1 to C2",
    intro: "Languages are measured in six European levels (CEFR). Choose a level to see what you can do there, what you learn and roughly how long it takes.",
    note: "Hours are unofficial estimates, counted from zero. The order of topics differs a little from one course to another.",
  },
  ar: {
    title: "مستويات اللغة المجرية من A1 إلى C2: ماذا تتعلم وكم تستغرق | Buda",
    description: "مستويات المجرية الستة من A1 إلى C2: ما تستطيع فعله في كل مستوى، وقواعده، وساعات الدراسة التقريبية، وامتحان ECL.",
    h1: "مستويات المجرية من A1 إلى C2",
    intro: "تُقاس اللغة بستة مستويات أوروبية (CEFR). اختر مستوى لترى ما تستطيع فعله فيه، وما تتعلمه، وكم يستغرق تقريبًا.",
    note: "الساعات تقديرات غير رسمية، محسوبة من الصفر. وقد يختلف ترتيب الموضوعات قليلًا من دورة إلى أخرى.",
  },
};

export const HU_LEVEL_LABELS = {
  en: { can: "What you can do", learn: "What you learn", hours: "Study hours from zero", example: "A sentence at this level", ecl: "The ECL exam is offered at this level. Its certificate is state accredited in Hungary.", noEcl: "The ECL exam is offered at A2, B1, B2 and C1, not at this level.", trial: "Book a free trial to find your level", all: "All levels", home: "Buda home" },
  ar: { can: "ما تستطيع فعله", learn: "ما تتعلمه", hours: "ساعات الدراسة من الصفر", example: "جملة من هذا المستوى", ecl: "يُقدَّم امتحان ECL في هذا المستوى، وشهادته معتمدة من الدولة في المجر.", noEcl: "يُقدَّم امتحان ECL في المستويات A2 و B1 و B2 و C1، وليس في هذا المستوى.", trial: "احجز حصة تجريبية مجانية لتعرف مستواك", all: "كل المستويات", home: "صفحة Buda" },
};

export const huLevelMeta = (level: HuLevel, lang: "en" | "ar") =>
  lang === "ar"
    ? { title: `المجرية ${level.id.toUpperCase()} (${level.name.ar}): ماذا تتعلم | Buda`, description: `${level.summary.ar} ${level.can.ar[0]}. ساعات الدراسة من الصفر: ${level.hours.ar}.` }
    : { title: `Hungarian ${level.id.toUpperCase()} (${level.name.en}): what you learn | Buda`, description: `${level.summary.en} ${level.can.en[0]}. Study hours from zero: ${level.hours.en}.` };
