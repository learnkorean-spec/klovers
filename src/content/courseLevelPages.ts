/**
 * One page per level for English (/learn-english/levels/a1) and Arabic
 * (/learn-arabic/levels/fusha-a1), like the Hungarian ones (24 Dec 2026).
 * Shared by CourseLevelsPage.tsx and scripts/prerender-meta.mjs, so keep it
 * plain data with no imports. Names, books and open levels match
 * src/lib/courseLevels.ts. English hours are Cambridge's guided-hours estimates.
 */
type Two = { en: string; ar: string };
type TwoList = { en: string[]; ar: string[] };
export type CourseLevelPage = {
  id: string;
  key: string;
  code: string;
  track?: "fusha" | "egyptian";
  name: Two;
  summary: Two;
  hours?: Two;
  can: TwoList;
  learn: TwoList;
  example: { text: string; en: string; ar: string };
};

export const ENGLISH_LEVEL_PAGES: CourseLevelPage[] = [
  { id: "a1", key: "level_1", code: "A1", name: { en: "Beginner", ar: "مبتدئ" },
    summary: { en: "Start from zero: introduce yourself, talk about your day and ask simple questions.", ar: "ابدأ من الصفر: تعرّف بنفسك، وتتحدث عن يومك، وتسأل أسئلة بسيطة." },
    hours: { en: "90 to 100 hours", ar: "من 90 إلى 100 ساعة" },
    can: { en: ["Introduce yourself and your family", "Talk about your daily routine", "Ask for prices, times and directions", "Fill in a simple form"],
      ar: ["تعرّف بنفسك وبأسرتك", "تتحدث عن يومك المعتاد", "تسأل عن السعر والوقت والطريق", "تملأ نموذجًا بسيطًا"] },
    learn: { en: ["The verb to be", "The present simple", "A, an and the", "Plurals and there is, there are", "Can and can't", "Question words"],
      ar: ["فعل الكينونة to be", "المضارع البسيط", "أدوات التعريف والتنكير a و an و the", "الجمع و there is و there are", "الفعل can للقدرة", "أدوات السؤال"] },
    example: { text: "I live in Cairo and I work in a bank.", en: "Two facts about yourself in one clear sentence.", ar: "أسكن في القاهرة وأعمل في بنك." } },
  { id: "a2", key: "level_2", code: "A2", name: { en: "Elementary", ar: "أساسي" },
    summary: { en: "Handle travel, shopping and simple work talk, and tell what happened yesterday.", ar: "تتعامل في السفر والتسوق ومواقف العمل البسيطة، وتحكي ما حدث أمس." },
    hours: { en: "180 to 200 hours", ar: "من 180 إلى 200 ساعة" },
    can: { en: ["Book a room and order a meal", "Tell a short story about your weekend", "Compare two things and say which you prefer", "Write a short message or email"],
      ar: ["تحجز غرفة وتطلب وجبة", "تحكي قصة قصيرة عن عطلتك", "تقارن بين شيئين وتقول أيهما تفضّل", "تكتب رسالة قصيرة أو بريدًا إلكترونيًا"] },
    learn: { en: ["The past simple", "The present continuous", "Going to and will", "Comparatives and superlatives", "Countable and uncountable nouns", "Prepositions of time and place"],
      ar: ["الماضي البسيط", "المضارع المستمر", "المستقبل مع going to و will", "المقارنة والتفضيل", "الأسماء المعدودة وغير المعدودة", "حروف الجر للزمان والمكان"] },
    example: { text: "We went to Alexandria and the weather was better than in Cairo.", en: "The past simple and a comparison together.", ar: "ذهبنا إلى الإسكندرية وكان الطقس أفضل منه في القاهرة." } },
  { id: "b1", key: "level_3", code: "B1", name: { en: "Pre-intermediate", ar: "ما قبل المتوسط" },
    summary: { en: "Speak with confidence about familiar topics, plans and experiences.", ar: "تتحدث بثقة في المواضيع المألوفة والخطط والتجارب." },
    hours: { en: "350 to 400 hours", ar: "من 350 إلى 400 ساعة" },
    can: { en: ["Talk about your experience and your plans", "Give your opinion and a reason", "Deal with problems while travelling", "Follow clear speech on familiar topics"],
      ar: ["تتحدث عن خبرتك وخططك", "تعطي رأيك مع السبب", "تحل المشكلات أثناء السفر", "تتابع الكلام الواضح في المواضيع المألوفة"] },
    learn: { en: ["The present perfect with for and since", "The past continuous", "First conditional", "Must, have to and should", "Relative clauses with who and which", "Common phrasal verbs"],
      ar: ["المضارع التام مع for و since", "الماضي المستمر", "الشرط الأول", "الأفعال must و have to و should", "جمل الوصل مع who و which", "الأفعال المركبة الشائعة"] },
    example: { text: "I have worked here since 2020, but I am looking for a new job.", en: "The present perfect for something that is still true.", ar: "أعمل هنا منذ 2020، لكنني أبحث عن عمل جديد." } },
  { id: "b1-plus", key: "level_4", code: "B1+", name: { en: "Intermediate", ar: "متوسط" },
    summary: { en: "Join a discussion, a meeting or a job interview.", ar: "تشارك في نقاش أو اجتماع أو مقابلة عمل." },
    can: { en: ["Answer job interview questions in detail", "Take part in a discussion and disagree politely", "Report what somebody said", "Write a clear email about a problem"],
      ar: ["تجيب عن أسئلة مقابلة العمل بالتفصيل", "تشارك في نقاش وتختلف بأدب", "تنقل ما قاله شخص آخر", "تكتب بريدًا واضحًا عن مشكلة"] },
    learn: { en: ["The passive", "Second conditional", "Reported speech", "Gerunds and infinitives", "Used to and be used to", "Linking words such as although and however"],
      ar: ["المبني للمجهول", "الشرط الثاني", "الكلام المنقول", "المصدر و صيغة ing", "الفرق بين used to و be used to", "أدوات الربط مثل although و however"] },
    example: { text: "If I had more time, I would take a course in the evening.", en: "The second conditional, for something imagined.", ar: "لو كان عندي وقت أطول لالتحقت بدورة مسائية." } },
  { id: "b2", key: "level_5", code: "B2", name: { en: "Upper-intermediate", ar: "فوق المتوسط" },
    summary: { en: "Work in English and get ready for IELTS.", ar: "تعمل بالإنجليزية وتستعد لاختبار IELTS." },
    hours: { en: "500 to 600 hours", ar: "من 500 إلى 600 ساعة" },
    can: { en: ["Speak for several minutes on a topic you know", "Understand news, talks and most films", "Write an essay or a report with clear arguments", "Work with English-speaking colleagues"],
      ar: ["تتحدث عدة دقائق في موضوع تعرفه", "تفهم الأخبار والمحاضرات وأغلب الأفلام", "تكتب مقالًا أو تقريرًا بحجج واضحة", "تعمل مع زملاء يتحدثون الإنجليزية"] },
    learn: { en: ["Third and mixed conditionals", "The future perfect", "Inversion for emphasis", "Modal verbs in the past", "Formal and informal style", "Collocations and idioms"],
      ar: ["الشرط الثالث والمختلط", "المستقبل التام", "التقديم والتأخير للتوكيد", "أفعال الاحتمال في الماضي", "الأسلوب الرسمي وغير الرسمي", "المتلازمات اللفظية والتعبيرات"] },
    example: { text: "If they had told us earlier, we could have changed the plan.", en: "The third conditional, about a past that did not happen.", ar: "لو أخبرونا مبكرًا لتمكنّا من تغيير الخطة." } },
];

export const ARABIC_LEVEL_PAGES: CourseLevelPage[] = [
  { id: "fusha-a1", key: "level_1", code: "A1", track: "fusha", name: { en: "Fusha Beginner", ar: "الفصحى: مبتدئ" },
    summary: { en: "Learn the letters and write your first sentences in Modern Standard Arabic.", ar: "تتعلم الحروف وتكتب جملك الأولى بالفصحى." },
    can: { en: ["Read and write the 28 letters in every position", "Introduce yourself and greet people formally", "Name everyday things and ask what they are", "Write short sentences by hand"],
      ar: ["تقرأ وتكتب الحروف الثمانية والعشرين في كل موضع", "تعرّف بنفسك وتحيّي الناس بأسلوب رسمي", "تسمّي الأشياء اليومية وتسأل عنها", "تكتب جملًا قصيرة بخط اليد"] },
    learn: { en: ["The alphabet, short vowels and long vowels", "Masculine and feminine", "The definite article and the sun letters", "Sentences without a verb to be", "Pronouns and this, that", "The present tense, first steps"],
      ar: ["الحروف والحركات والمد", "المذكر والمؤنث", "أل التعريف والحروف الشمسية", "الجملة الاسمية", "الضمائر وأسماء الإشارة", "بدايات الفعل المضارع"] },
    example: { text: "هذا بيتٌ كبيرٌ.", en: "This is a big house.", ar: "جملة اسمية من مبتدأ وخبر وصفة." } },
  { id: "fusha-a2", key: "level_2", code: "A2", track: "fusha", name: { en: "Fusha Elementary", ar: "الفصحى: أساسي" },
    summary: { en: "Use the core grammar and read short texts without help.", ar: "تستخدم القواعد الأساسية وتقرأ نصوصًا قصيرة دون مساعدة." },
    can: { en: ["Read a short text with vowel marks", "Talk about yesterday, today and tomorrow", "Describe people, places and your work", "Write a short letter"],
      ar: ["تقرأ نصًا قصيرًا مشكولًا", "تتحدث عن الأمس واليوم والغد", "تصف الناس والأماكن وعملك", "تكتب رسالة قصيرة"] },
    learn: { en: ["The past tense and its negation", "The future with sa and sawfa", "The idafa: two nouns together", "Plurals, regular and broken", "Numbers with nouns", "Comparing things"],
      ar: ["الفعل الماضي ونفيه", "المستقبل بالسين وسوف", "الإضافة", "الجمع السالم وجمع التكسير", "العدد والمعدود", "التفضيل"] },
    example: { text: "ذهبتُ إلى مكتبةِ الجامعةِ أمسِ.", en: "I went to the university library yesterday.", ar: "فعل ماضٍ مع تركيب إضافي." } },
  { id: "fusha-b1", key: "level_3", code: "B1", track: "fusha", name: { en: "Fusha Intermediate", ar: "الفصحى: متوسط" },
    summary: { en: "Follow the news and read longer texts.", ar: "تتابع الأخبار وتقرأ نصوصًا أطول." },
    can: { en: ["Understand the main points of a news report", "Read an article without vowel marks", "Give and defend an opinion", "Summarise what you read"],
      ar: ["تفهم النقاط الرئيسية في نشرة الأخبار", "تقرأ مقالًا غير مشكول", "تعطي رأيك وتدافع عنه", "تلخّص ما قرأته"] },
    learn: { en: ["Case endings and why they change", "Inna and kana and their sisters", "Relative clauses", "The common verb forms", "Negation with lam, lan and laysa", "Words used in the media"],
      ar: ["علامات الإعراب وأسباب تغيرها", "إنّ وكان وأخواتهما", "الأسماء الموصولة", "أوزان الفعل الشائعة", "النفي بلم ولن وليس", "مفردات الإعلام"] },
    example: { text: "أعلنت الوزارةُ أنّ الدراسةَ ستبدأ الأسبوعَ القادمَ.", en: "The ministry announced that classes will start next week.", ar: "جملة إخبارية من لغة الأخبار." } },
  { id: "fusha-b2", key: "level_4", code: "B2", track: "fusha", name: { en: "Fusha Upper-intermediate", ar: "الفصحى: فوق المتوسط" },
    summary: { en: "Understand the media and write formally.", ar: "تفهم الإعلام وتكتب بأسلوب رسمي." },
    can: { en: ["Follow interviews and documentaries", "Read opinion articles and short stories", "Write a formal letter or report", "Speak on a prepared topic"],
      ar: ["تتابع الحوارات والأفلام الوثائقية", "تقرأ مقالات الرأي والقصص القصيرة", "تكتب خطابًا رسميًا أو تقريرًا", "تتحدث في موضوع أعددته"] },
    learn: { en: ["The passive", "Conditional sentences", "The hal and other adverbials", "All ten verb forms and their nouns", "Linking ideas in long sentences", "Formal and literary style"],
      ar: ["المبني للمجهول", "أساليب الشرط", "الحال والمفاعيل", "أوزان الفعل العشرة ومصادرها", "ربط الأفكار في الجمل الطويلة", "الأسلوب الرسمي والأدبي"] },
    example: { text: "لو توافرت الإمكاناتُ لأُنجِزَ المشروعُ في موعده.", en: "Had the resources been available, the project would have been completed on time.", ar: "أسلوب شرط مع فعل مبني للمجهول." } },
  { id: "egyptian-a1", key: "level_1", code: "A1", track: "egyptian", name: { en: "Egyptian Beginner", ar: "العامية المصرية: مبتدئ" },
    summary: { en: "Greet people, count and shop in everyday Egyptian Arabic.", ar: "تحيّي الناس وتعدّ وتتسوق بالعامية المصرية." },
    can: { en: ["Greet people and answer how are you", "Ask for prices and bargain politely", "Count, and say the time", "Say what you want and what you don't"],
      ar: ["تحيّي الناس وتردّ على السؤال عن الحال", "تسأل عن السعر وتساوم بأدب", "تعدّ وتقول الوقت", "تقول ما تريده وما لا تريده"] },
    learn: { en: ["Sounds that differ from Fusha", "Ayez and aiza: I want", "Question words: eh, feen, emta, leh", "Negation with mish", "Da, di and dol", "Numbers and money"],
      ar: ["الأصوات المختلفة عن الفصحى", "عايز وعايزة", "أدوات السؤال: إيه وفين وإمتى وليه", "النفي بكلمة مش", "أسماء الإشارة: ده ودي ودول", "الأعداد والنقود"] },
    example: { text: "عايز قهوة لو سمحت.", en: "I would like a coffee, please.", ar: "أريد قهوة من فضلك." } },
  { id: "egyptian-a2", key: "level_2", code: "A2", track: "egyptian", name: { en: "Egyptian Elementary", ar: "العامية المصرية: أساسي" },
    summary: { en: "Get around: transport, restaurants and daily life.", ar: "تتنقل وتتعامل في المطاعم والحياة اليومية." },
    can: { en: ["Take a taxi and give directions", "Order a full meal", "Talk about your day and your weekend", "Make plans with friends"],
      ar: ["تركب سيارة أجرة وتصف الطريق", "تطلب وجبة كاملة", "تتحدث عن يومك وعطلتك", "تتفق مع أصدقائك على موعد"] },
    learn: { en: ["The present with b: baruh, bashrab", "The future with h: haruh", "The past and its negation with ma and sh", "Possession with bitaa", "Commands", "Words for the street and the home"],
      ar: ["المضارع بالباء: بروح وبشرب", "المستقبل بالهاء: هروح", "الماضي ونفيه بما والشين", "الملكية بكلمة بتاع", "فعل الأمر", "مفردات الشارع والبيت"] },
    example: { text: "امبارح ما رحتش الشغل.", en: "I didn't go to work yesterday.", ar: "لم أذهب إلى العمل أمس." } },
  { id: "egyptian-b1", key: "level_3", code: "B1", track: "egyptian", name: { en: "Egyptian Intermediate", ar: "العامية المصرية: متوسط" },
    summary: { en: "Chat freely about work and your opinions.", ar: "تتحدث بحرية عن العمل وآرائك." },
    can: { en: ["Hold a long conversation with friends", "Explain a problem and ask for help", "Tell a story in order", "Understand everyday talk at normal speed"],
      ar: ["تجري محادثة طويلة مع الأصدقاء", "تشرح مشكلة وتطلب المساعدة", "تحكي قصة بالترتيب", "تفهم الكلام اليومي بسرعته العادية"] },
    learn: { en: ["Relative clauses with elli", "Conditions with law", "Baqa and ba'ali for time", "Participles such as rayeh and fahem", "Comparing things", "Common expressions"],
      ar: ["جمل الوصل بكلمة اللي", "الشرط بكلمة لو", "التعبير عن المدة بكلمة بقالي", "اسم الفاعل مثل رايح وفاهم", "المقارنة", "التعبيرات الشائعة"] },
    example: { text: "بقالي سنتين بتعلم عربي.", en: "I have been learning Arabic for two years.", ar: "أتعلم العربية منذ سنتين." } },
  { id: "egyptian-b2", key: "level_4", code: "B2", track: "egyptian", name: { en: "Egyptian Upper-intermediate", ar: "العامية المصرية: فوق المتوسط" },
    summary: { en: "Enjoy films, series and Egyptian jokes.", ar: "تستمتع بالأفلام والمسلسلات والنكتة المصرية." },
    can: { en: ["Follow a film or series without subtitles", "Get the joke, and tell one", "Argue a point in a group", "Move between Egyptian and Fusha"],
      ar: ["تتابع فيلمًا أو مسلسلًا دون ترجمة", "تفهم النكتة وتحكي واحدة", "تدافع عن رأيك وسط مجموعة", "تنتقل بين العامية والفصحى"] },
    learn: { en: ["The passive with et", "Unreal conditions about the past", "Proverbs and idioms", "Fast speech and dropped sounds", "Formal words inside spoken Arabic", "Accents across Egypt"],
      ar: ["المبني للمجهول بصيغة اتفعل", "الشرط غير الواقع في الماضي", "الأمثال والتعبيرات", "الكلام السريع والأصوات المحذوفة", "الألفاظ الرسمية داخل الحديث", "لهجات مصر"] },
    example: { text: "لو كنت عرفت، كنت جيت على طول.", en: "If I had known, I would have come right away.", ar: "لو علمتُ لأتيتُ فورًا." } },
];

export const COURSE_LEVEL_SETS = {
  english: { path: "/learn-english/levels", brand: "Voca", lang: "en", pages: ENGLISH_LEVEL_PAGES, trial: "/learn-english#trial",
    en: { title: "English levels A1 to B2: what you learn at each one | Voca", description: "The five English levels of the Voca course from A1 to B2: what you can do at each one, the grammar you meet and the approximate study hours.",
      h1: "English levels from A1 to B2", intro: "Languages are measured on one European scale (CEFR). Choose a level to see what you can do there and what you learn. We teach from Raymond Murphy's Grammar in Use books.",
      note: "Hours are approximate, counted from zero, after Cambridge's guided learning hours." },
    ar: { title: "مستويات الإنجليزية من A1 إلى B2: ماذا تتعلم في كل مستوى | Voca", description: "مستويات دورة Voca الخمسة من A1 إلى B2: ما تستطيع فعله في كل مستوى، وقواعده، وساعات الدراسة التقريبية.",
      h1: "مستويات الإنجليزية من A1 إلى B2", intro: "تُقاس اللغات بمقياس أوروبي واحد (CEFR). اختر مستوى لترى ما تستطيع فعله فيه وما تتعلمه. ندرّس من كتب Grammar in Use لريموند مورفي.",
      note: "الساعات تقريبية ومحسوبة من الصفر، وفق تقديرات كامبريدج لساعات التعلم." } },
  arabic: { path: "/learn-arabic/levels", brand: "maktub", lang: "ar", pages: ARABIC_LEVEL_PAGES, trial: "/learn-arabic#trial-booking",
    en: { title: "Arabic levels A1 to B2: Fusha and Egyptian | maktub", description: "The Arabic levels of the maktub course: four in Fusha (Modern Standard Arabic) and four in spoken Egyptian, with what you can do and learn at each one.",
      h1: "Arabic levels, Fusha and Egyptian", intro: "The course has two tracks: Fusha for reading, writing and formal use, and Egyptian for speaking with people. Each has four levels on the European scale (CEFR).",
      note: "The order of topics can change a little to suit the group." },
    ar: { title: "مستويات العربية من A1 إلى B2: الفصحى والعامية المصرية | maktub", description: "مستويات دورة maktub للعربية: أربعة في الفصحى وأربعة في العامية المصرية، مع ما تستطيع فعله وما تتعلمه في كل مستوى.",
      h1: "مستويات العربية: الفصحى والعامية المصرية", intro: "للدورة مساران: الفصحى للقراءة والكتابة والاستخدام الرسمي، والعامية المصرية للحديث مع الناس. ولكل مسار أربعة مستويات على المقياس الأوروبي (CEFR).",
      note: "قد يتغير ترتيب الموضوعات قليلًا بما يناسب المجموعة." } },
};

export const COURSE_LEVEL_LABELS = {
  en: { can: "What you can do", learn: "What you learn", hours: "Study hours from zero", example: "A sentence at this level", trial: "Book a free trial", all: "All levels", test: "Test your level", enrol: "Choose this level" },
  ar: { can: "ما تستطيع فعله", learn: "ما تتعلمه", hours: "ساعات الدراسة من الصفر", example: "جملة من هذا المستوى", trial: "احجز حصة تجريبية مجانية", all: "كل المستويات", test: "اختبر مستواك", enrol: "اختر هذا المستوى" },
};

export const courseLevelMeta = (course: "english" | "arabic", level: CourseLevelPage, lang: "en" | "ar") => {
  const brand = COURSE_LEVEL_SETS[course].brand;
  return lang === "ar"
    ? { title: `${course === "english" ? "الإنجليزية " : ""}${level.code} (${level.name.ar}): ماذا تتعلم | ${brand}`, description: `${level.summary.ar} ${level.can.ar.slice(0, 3).join("، و")}.` }
    : { title: `${course === "english" ? "English " : ""}${level.code} (${level.name.en}): what you learn | ${brand}`, description: `${level.summary.en} ${level.can.en.slice(0, 2).join(". ")}.` };
};

export const PLACEMENT_META = {
  english: { en: { title: "English level test, free and online | Voca", h1: "Find your English level", description: "A short free English level test from A1 to B2. It stops at your level, and the result appears straight away." },
    ar: { title: "اختبار مستوى الإنجليزية مجانًا | Voca", h1: "اعرف مستواك في الإنجليزية", description: "اختبار قصير ومجاني لمستوى الإنجليزية من A1 إلى B2، دون حساب أو بريد إلكتروني. يتوقف عند مستواك وتظهر النتيجة فورًا." } },
  arabic: { en: { title: "Arabic level test: Fusha or Egyptian | maktub", h1: "Find your Arabic level", description: "A short free Arabic level test in Fusha or Egyptian, from A1 to B2. The result appears straight away." },
    ar: { title: "اختبار مستوى العربية: الفصحى أو العامية | maktub", h1: "اختبار مستوى العربية", description: "اختبار قصير ومجاني لمستوى العربية في الفصحى أو العامية المصرية، من A1 إلى B2. تظهر النتيجة فورًا." } },
  hungarian: { en: { title: "Hungarian level test, free and online | Buda", h1: "Find your Hungarian level", description: "A short free Hungarian level test from A1 to B2. It stops at your level, and the result appears straight away." },
    ar: { title: "اختبار مستوى المجرية مجانًا | Buda", h1: "اعرف مستواك في المجرية", description: "اختبار قصير ومجاني لمستوى المجرية من A1 إلى B2، دون حساب أو بريد إلكتروني. يتوقف عند مستواك وتظهر النتيجة فورًا." } },
};

export const PRACTICE_META = {
  english: { en: { title: "Free English practice: listen and build sentences | Voca", h1: "Practise English", description: "Free English practice by topic: listen, choose what you heard and put the words in order. No account needed." },
    ar: { title: "تدريب مجاني على الإنجليزية | Voca", h1: "تدرّب على الإنجليزية", description: "تدريب مجاني على الإنجليزية بجمل يومية عن التعارف والطعام والتسوق: استمع، واختر المعنى، ورتّب الكلمات. دون حساب." } },
  arabic: { en: { title: "Free Arabic practice: Fusha and Egyptian | maktub", h1: "Practise Arabic", description: "Free Arabic practice by topic in Fusha or Egyptian: read, choose the meaning and put the words in order. No account needed." },
    ar: { title: "تدريب مجاني على العربية | maktub", h1: "تدرّب على العربية", description: "تدريب مجاني على العربية بالفصحى أو العامية المصرية بجمل يومية: اختر المعنى ورتّب الكلمات. دون حساب." } },
  hungarian: { en: { title: "Free Hungarian practice by topic | Buda", h1: "Practise Hungarian", description: "Free Hungarian practice by topic: read, choose the meaning and put the words in order. No account needed." },
    ar: { title: "تدريب مجاني على المجرية | Buda", h1: "تدرّب على المجرية", description: "تدريب مجاني على المجرية بجمل يومية عن التعارف والطعام والتسوق: اختر المعنى ورتّب الكلمات. دون حساب." } },
};
