/**
 * page-faqs.mjs: short questions and answers under the main pages (25 Dec 2026, SEO/GEO check of every
 * page). One source for the page (src/components/PageFaq.tsx, shown above the footer), the crawler HTML
 * and the FAQPage JSON-LD (scripts/prerender-meta.mjs), so they can never disagree.
 *
 * Every answer restates what the site already says. Do not add a price, a date or a promise that is not
 * on the page it belongs to. Pages with their own FAQ (home, /faq, /affiliate, /welcome-back and the
 * three course homes) are not listed here.
 *
 * Row: [English question, English answer, Arabic question, Arabic answer].
 */
const T = (name) => `/placement-test/${name}`;

const testRows = (en, ar, extra = []) => [
  [`Is the ${en} level test free?`, "Yes. It is free, and you need no account and no email. The result appears straight away.", `هل اختبار مستوى ${ar} مجاني؟`, "نعم، مجاني ودون حساب أو بريد إلكتروني، وتظهر النتيجة فورًا."],
  ["How long does the test take?", "Only a few minutes. There are four questions at each level, easiest first, and the test stops at your level.", "كم يستغرق الاختبار؟", "دقائق قليلة. في كل مستوى أربعة أسئلة، من الأسهل إلى الأصعب، ويتوقف الاختبار عند مستواك."],
  ["Which levels does the test cover?", "From A1 to B2 on the European scale (CEFR). Three right answers out of four open the next level.", "ما المستويات التي يقيسها الاختبار؟", "من A1 إلى B2 حسب الإطار الأوروبي (CEFR). ثلاث إجابات صحيحة من أربع تفتح المستوى التالي."],
  ["Is the result exact?", "It is a quick estimate of grammar and reading. The teacher confirms your level with you in the free trial class.", "هل النتيجة دقيقة؟", "هي تقدير سريع للقواعد والقراءة، وتؤكد المعلمة مستواك معك في الحصة التجريبية المجانية."],
  ...extra,
];
const practiceRows = (en, ar) => [
  [`Is the ${en} practice free?`, "Yes. Every topic is open, and no account is needed.", `هل التدريب على ${ar} مجاني؟`, "نعم، كل الموضوعات مفتوحة ودون حساب."],
  ["What do I practise here?", "Short everyday sentences by topic, such as meeting people, food, shopping and getting around. You choose the meaning and put the words in order.", "على ماذا أتدرب هنا؟", "جمل يومية قصيرة حسب الموضوع، مثل التعارف والطعام والتسوق والمواصلات. تختار المعنى وترتّب الكلمات."],
  ["How often should I practise?", "A few minutes every day works better than one long session a week. Read the sentences aloud before you start the exercise.", "كم مرة أتدرب؟", "دقائق قليلة كل يوم أفضل من جلسة طويلة مرة في الأسبوع. واقرأ الجمل بصوت عالٍ قبل بدء التمرين."],
];
const levelsRows = (en, ar, test, extra) => [
  [`How do I know my ${en} level?`, `Take the free ${en} level test at kloversegy.com${test}. It takes a few minutes, and the teacher confirms the result in a free trial class.`, `كيف أعرف مستواي في ${ar}؟`, `بالاختبار المجاني على kloversegy.com${test}. يستغرق دقائق قليلة، وتؤكد المعلمة النتيجة في الحصة التجريبية المجانية.`],
  ["Can I start from zero?", "Yes. A1 is the first level and it needs no earlier study.", "هل يمكنني البدء من الصفر؟", "نعم، A1 هو المستوى الأول ولا يحتاج إلى دراسة سابقة."],
  extra,
];

export const PAGE_FAQS = {
  "/courses": [
    ["Which Korean course should I start with?", "If you can't read Korean yet, start with Hangul Foundation, which is 4 classes. If you can, the free placement test shows your level.", "بأي دورة كورية أبدأ؟", "إذا كنت لا تقرأ الكورية بعد فابدأ بأساسيات الهانغول، وهي 4 حصص. وإن كنت تقرأها فاختبار تحديد المستوى المجاني يبيّن مستواك."],
    ["How long is one level?", "Each level from 1 to 6 is 24 classes over about 6 months, with one 60-minute live class a week.", "كم مدة المستوى الواحد؟", "كل مستوى من 1 إلى 6 يتكوّن من 24 حصة في نحو 6 أشهر، بحصة مباشرة واحدة مدتها 60 دقيقة كل أسبوع."],
    ["Who teaches the classes?", "Reham Elshrkawy, the founder of Klovers. She studied Korean at the Faculty of Al-Alsun and has taught it for 13 years.", "من يدرّس الحصص؟", "ريهام الشرقاوي، مؤسسة كلوفرز. درست الكورية في كلية الألسن وتدرّسها منذ 13 عامًا."],
    ["Are the classes in English or Arabic?", "Both. You choose the English track or the Arabic track.", "هل الشرح بالعربية أم بالإنجليزية؟", "بالاثنتين. تختار المسار العربي أو المسار الإنجليزي."],
  ],
  "/pricing": [
    ["How much do Korean classes cost?", "The price depends on your country. Group classes are from $25 to $60 a month for 4 live classes, and this page shows the price in your own currency.", "كم تكلفة حصص الكورية؟", "السعر حسب البلد. الحصص الجماعية من 25 إلى 60 دولارًا في الشهر مقابل 4 حصص مباشرة، وفي مصر بالجنيه. وتعرض هذه الصفحة السعر بعملة بلدك."],
    ["Does the plan renew automatically?", "No. Every payment is one-time, and nothing is charged automatically.", "هل يتجدد الاشتراك تلقائيًا؟", "لا. كل دفعة تُسدَّد مرة واحدة، ولا يُخصم شيء تلقائيًا."],
    ["What if I don't like the first class?", "If your first paid class isn't right for you, Klovers refunds you or books you another class.", "ماذا لو لم تناسبني الحصة الأولى؟", "إذا لم تناسبك أول حصة مدفوعة، تعيد لك كلوفرز المبلغ أو تحجز لك حصة أخرى."],
    ["How can I pay?", "In Egypt by InstaPay or Vodafone Cash. Outside Egypt you book first and pay later by bank transfer: message us on WhatsApp for the account details.", "كيف أدفع؟", "في مصر عبر InstaPay أو فودافون كاش. وخارج مصر يكون الحجز أولًا والدفع لاحقًا بتحويل بنكي، وبيانات الحساب عبر واتساب."],
  ],
  "/free-trial": [
    ["Is the trial class really free?", "Yes. You need no credit card and no account, and there is no obligation after the class.", "هل الحصة التجريبية مجانية فعلًا؟", "نعم، دون بطاقة ودون حساب، ولا يوجد أي التزام بعدها."],
    ["How long is the trial class?", "30 minutes, live and online with the teacher. It includes a level check and a recommendation for your next step.", "كم مدة الحصة التجريبية؟", "30 دقيقة مباشرة عبر الإنترنت مع المعلمة، وفيها تحديد للمستوى وتوصية بالخطوة التالية."],
    ["When are the trial classes?", "Every week, in Arabic and in English. The booking page shows the next dates.", "متى تُعقد الحصص التجريبية؟", "كل أسبوع، بالعربية وبالإنجليزية. وتعرض صفحة الحجز المواعيد القادمة."],
    ["Do I need to know any Korean?", "No. Complete beginners are welcome, and there is nothing to prepare.", "هل أحتاج إلى معرفة سابقة بالكورية؟", "لا. الحصة مناسبة لمن يبدأ من الصفر، ولا تحتاج إلى تحضير."],
  ],
  "/placement-test": [
    ["Is the Korean placement test free?", "Yes, it is free. You can start without an account. Sign in if you want your result saved.", "هل اختبار تحديد مستوى الكورية مجاني؟", "نعم، مجاني، ويمكنك البدء دون حساب. سجّل الدخول إذا أردت حفظ نتيجتك."],
    ["How many questions are in the test?", "52 reading questions in the TOPIK style, from Hangul up to Level 4. You can finish early when they get too hard.", "كم عدد أسئلة الاختبار؟", "52 سؤال قراءة على نمط TOPIK، من الهانغول حتى المستوى 4. ويمكنك إنهاء الاختبار مبكرًا عندما تصعب الأسئلة."],
    ["What if I can't read Hangul?", "Choose \"I can't read Hangul yet\". You go straight to your result: Hangul Foundation, the level where beginners start.", "ماذا لو كنت لا أقرأ الهانغول؟", "اختر «لا أقرأ الهانغول بعد» وستنتقل مباشرة إلى نتيجتك: أساسيات الهانغول، وهو المستوى الذي يبدأ منه المبتدئون."],
  ],
  "/contact": [
    ["What is the fastest way to contact Klovers?", "WhatsApp, on +20 101 000 3084. You can also write to learnkorean@kloversegy.com.", "ما أسرع طريقة للتواصل مع كلوفرز؟", "واتساب على الرقم ‎+20 101 000 3084. ويمكنك أيضًا الكتابة إلى learnkorean@kloversegy.com."],
    ["Does Klovers have in-person classes?", "No. All classes are live and online, so you can join from any country.", "هل توجد حصص حضورية؟", "لا. كل الحصص مباشرة عبر الإنترنت، ويمكنك الانضمام من أي بلد."],
    ["Who answers the messages?", "Messages go to the teacher, Reham Elshrkawy. She replies by WhatsApp or email.", "من يرد على الرسائل؟", "تصل الرسائل إلى المعلمة ريهام الشرقاوي، وترد عبر واتساب أو البريد الإلكتروني."],
  ],
  "/about": [
    ["What is Klovers?", "Klovers is an online academy for learning Korean with live classes, in English or Arabic, in small groups or one-to-one.", "ما هي كلوفرز؟", "أكاديمية لتعلم الكورية عبر الإنترنت بحصص مباشرة، بالعربية أو الإنجليزية، في مجموعات صغيرة أو حصص خاصة."],
    ["Who founded Klovers?", "Reham Elshrkawy. She studied Korean language and literature at the Faculty of Al-Alsun and has taught more than 200 students in 13 years.", "من أسس كلوفرز؟", "ريهام الشرقاوي. درست اللغة الكورية وآدابها في كلية الألسن، ودرّست أكثر من 200 طالب خلال 13 عامًا."],
    ["Does Klovers teach other languages?", "Yes. Klovers also has English classes (Voca), Hungarian classes (Buda) and Arabic classes (maktub).", "هل تدرّس كلوفرز لغات أخرى؟", "نعم. لدى كلوفرز أيضًا حصص إنجليزية (Voca) ومجرية (Buda) وعربية لغير الناطقين بها (maktub)."],
  ],
  "/enroll-now": [
    ["What happens after I pay?", "Your class time is confirmed within 24 hours, and then you get the link for your first class.", "ماذا يحدث بعد الدفع؟", "يُؤكَّد موعد حصتك خلال 24 ساعة، ثم يصلك رابط أول حصة."],
    ["Should I choose group or private classes?", "Group classes cost less, and you learn with others once a week. Private classes are one-to-one, with flexible times.", "أختار الحصص الجماعية أم الخاصة؟", "الحصص الجماعية أقل تكلفة وتتعلم فيها مع آخرين مرة في الأسبوع. أما الخاصة ففردية ومواعيدها مرنة."],
    ["Can I try a class before I enroll?", "Yes. The 30-minute trial class is free and needs no credit card.", "هل يمكنني تجربة حصة قبل التسجيل؟", "نعم، الحصة التجريبية مدتها 30 دقيقة، وهي مجانية ولا تحتاج إلى بطاقة."],
  ],
  "/topik-exam-preparation": [
    ["What score do I need to pass TOPIK?", "TOPIK I: 80 for Level 1 and 140 for Level 2, out of 200. TOPIK II: 120 for Level 3, 150 for Level 4, 190 for Level 5 and 230 for Level 6, out of 300.", "ما الدرجة المطلوبة للنجاح في TOPIK؟", "في TOPIK I من 200: 80 للمستوى 1 و140 للمستوى 2. وفي TOPIK II من 300: 120 للمستوى 3 و150 للمستوى 4 و190 للمستوى 5 و230 للمستوى 6."],
    ["How long is a TOPIK result valid?", "Two years.", "كم مدة صلاحية نتيجة TOPIK؟", "سنتان."],
    ["Where can I find TOPIK past papers?", "They are free on the official site, topik.go.kr. The site also has the current dates and registration information.", "أين أجد اختبارات TOPIK السابقة؟", "مجانًا على الموقع الرسمي topik.go.kr، وفيه أيضًا المواعيد الحالية ومعلومات التسجيل."],
    ["Does TOPIK I have a writing section?", "No. TOPIK I has listening and reading only. Writing is part of TOPIK II, in questions 51 to 54.", "هل في TOPIK I قسم للكتابة؟", "لا، فيه الاستماع والقراءة فقط. الكتابة في TOPIK II، في الأسئلة من 51 إلى 54."],
  ],
  "/learn-korean-kdramas": [
    ["Can I learn Korean just by watching K-dramas?", "Watching alone is not enough. Studying one short scene at a time gives you listening practice and real phrases, and a class explains the grammar.", "هل يمكن تعلم الكورية من الدراما فقط؟", "المشاهدة وحدها لا تكفي. دراسة مشهد قصير في كل مرة تعطيك تدريبًا على الاستماع وعبارات حقيقية، والحصة تشرح القواعد."],
    ["Which K-dramas are best for beginners?", "Modern stories at work, at school or at home, with everyday Seoul speech. Leave historical dramas and fast thrillers for later.", "ما أفضل الدراما للمبتدئين؟", "القصص الحديثة في العمل أو المدرسة أو البيت بلهجة سيول اليومية. واترك الدراما التاريخية وأعمال الإثارة السريعة لوقت لاحق."],
    ["Should I use Korean subtitles?", "Yes, on the second viewing. Watch once in your own language for the story, then replay a two or three minute scene with Korean subtitles.", "هل أستخدم الترجمة الكورية؟", "نعم، في المشاهدة الثانية. شاهد أولًا بلغتك لفهم القصة، ثم أعد مشهدًا من دقيقتين أو ثلاث بترجمة كورية."],
  ],
  "/learn-korean-arabic-speakers": [
    ["Is Korean hard for Arabic speakers?", "Some of it is new: the verb comes last, and some consonants need practice. Other ideas are familiar, such as endings that show a word's job and polite forms.", "هل الكورية صعبة على العرب؟", "بعضها جديد: الفعل في آخر الجملة، وبعض الحروف تحتاج إلى تدريب. وبعضها مألوف، مثل العلامات التي تبيّن وظيفة الكلمة وصيغ الاحترام."],
    ["Are the classes explained in Arabic?", "Yes. Reham Elshrkawy explains in Arabic or in English and compares Korean with Arabic where it helps.", "هل الشرح بالعربية؟", "نعم. تشرح ريهام الشرقاوي بالعربية أو بالإنجليزية، وتقارن الكورية بالعربية عندما يفيد ذلك."],
    ["How long does it take to learn Hangul?", "At Klovers, Hangul is four live classes. It has 24 basic letters and is quick to learn.", "كم يستغرق تعلم الهانغول؟", "في كلوفرز أربع حصص مباشرة. في الهانغول 24 حرفًا أساسيًا، وتعلمه سريع."],
  ],
  "/scholarships": [
    ["Do I need TOPIK for the Global Korea Scholarship (GKS)?", "No TOPIK level is required to apply. The award includes a full year of Korean language training.", "هل أحتاج إلى TOPIK لمنحة GKS؟", "لا يُشترط مستوى TOPIK عند التقديم، وتشمل المنحة سنة كاملة من دراسة اللغة الكورية."],
    ["Can students from Egypt apply for GKS?", "Yes. Egypt has its own yearly quota for undergraduate and graduate study. You apply through the Korean embassy or a GKS university.", "هل يمكن للطلاب من مصر التقديم على GKS؟", "نعم، لمصر حصة سنوية في البكالوريوس والدراسات العليا، ويكون التقديم عبر السفارة الكورية أو جامعة معتمدة في GKS."],
    ["What does the GKS scholarship cover?", "Flights, a year of language training, tuition, a monthly allowance and health insurance. Read the current official guideline for the amounts.", "ماذا تغطي منحة GKS؟", "تذاكر الطيران وسنة لغة والرسوم الدراسية وبدلًا شهريًا وتأمينًا صحيًا. وراجع الدليل الرسمي الحالي لمعرفة المبالغ."],
  ],
  "/hangul-starter": [
    ["Is the Hangul sheet free?", "Yes. The PDF is free to download and print, in English and in Arabic.", "هل ورقة الهانغول مجانية؟", "نعم، ملف PDF مجاني للتحميل والطباعة، بالعربية وبالإنجليزية."],
    ["How many letters does Hangul have?", "40 in total: 14 basic consonants, 5 double consonants, 10 basic vowels and 11 compound vowels.", "كم عدد حروف الهانغول؟", "40 حرفًا: 14 ساكنًا أساسيًا و5 سواكن مشددة و10 حروف علة أساسية و11 حرف علة مركبًا."],
    ["How do Korean letters make a word?", "Letters are grouped into syllable blocks. For example, ㅎ + ㅏ + ㄴ makes 한 (han).", "كيف تكوّن الحروف الكورية كلمة؟", "تتجمع الحروف في مقاطع. مثلًا ㅎ + ㅏ + ㄴ تصبح 한 (هان)."],
  ],
  "/games": [
    ["Are the Korean games free?", "Yes. Ten of the thirty games are open to everyone with no sign-up, and they run in your browser.", "هل ألعاب الكورية مجانية؟", "نعم. عشر ألعاب من ثلاثين مفتوحة للجميع دون تسجيل، وتعمل في المتصفح."],
    ["What can I practise with the games?", "Reading Hangul, vocabulary, numbers, particles, verb forms, word order and polite speech.", "على ماذا أتدرب في الألعاب؟", "قراءة الهانغول والمفردات والأرقام والأدوات وتصريف الأفعال وترتيب الكلمات والكلام المهذب."],
    ["Can I learn Korean with games only?", "Games are good for review and daily practice. For speaking and grammar, add a course or a live class.", "هل تكفي الألعاب لتعلم الكورية؟", "الألعاب جيدة للمراجعة والتدريب اليومي. أما المحادثة والقواعد فتحتاج إلى دورة أو حصة مباشرة."],
  ],
  "/shop": [
    ["Are the Klovers books printed or digital?", "They are digital PDF files. You can read them on a phone, a tablet or a computer, or print them yourself.", "هل كتب كلوفرز مطبوعة أم رقمية؟", "ملفات PDF رقمية، تقرأها على الهاتف أو الجهاز اللوحي أو الكمبيوتر، أو تطبعها بنفسك."],
    ["Where do I find a book after I buy it?", "Under My books in your student dashboard. You can download it again at any time.", "أين أجد الكتاب بعد شرائه؟", "في «كتبي» داخل لوحة الطالب، ويمكنك تحميله مرة أخرى في أي وقت."],
    ["Can I get a refund for a digital book?", "Not after you download it. You get the full price back if the file doesn't work and can't be fixed, or if you paid twice by mistake.", "هل يمكن استرداد ثمن الكتاب الرقمي؟", "لا يُسترد بعد التحميل. ويُسترد الثمن كاملًا إذا لم يعمل الملف وتعذّر إصلاحه، أو إذا دفعت مرتين بالخطأ."],
  ],
  "/journey": [
    ["What are the main periods of Korean history?", "This journey has five: the legends and first kingdoms, Silla, the Joseon era, traditional village life, and modern Korea.", "ما أهم مراحل تاريخ كوريا؟", "في هذه الرحلة خمس مراحل: الأساطير والممالك الأولى، ثم سيلا، ثم عصر جوسون، ثم الحياة التقليدية، ثم كوريا الحديثة."],
    ["What was the first Korean kingdom?", "Gojoseon. The legend says that Dangun, the son of a bear who became a woman, founded it.", "ما أول مملكة كورية؟", "غوجوسون. وتقول الأسطورة إن مؤسسها دانغون، ابن دبّة تحولت إلى امرأة."],
    ["When was Hangul created?", "In the Joseon era. King Sejong created it in 1443, and it was published in 1446.", "متى ابتُكر الهانغول؟", "في عصر جوسون. ابتكره الملك سيجونغ عام 1443 ونُشر عام 1446."],
  ],
  [T("english")]: testRows("English", "الإنجليزية"),
  [T("hungarian")]: testRows("Hungarian", "المجرية"),
  [T("arabic")]: testRows("Arabic", "العربية", [
    ["Should I take the Fusha or the Egyptian test?", "Take Fusha for reading, writing and formal Arabic. Take Egyptian for everyday conversation. You can take both.", "أختار اختبار الفصحى أم العامية المصرية؟", "الفصحى للقراءة والكتابة والعربية الرسمية، والعامية المصرية للمحادثة اليومية. ويمكنك إجراء الاختبارين."],
  ]),
  "/practice/english": practiceRows("English", "الإنجليزية"),
  "/practice/hungarian": practiceRows("Hungarian", "المجرية"),
  "/practice/arabic": practiceRows("Arabic", "العربية"),
  "/learn-english/levels": levelsRows("English", "الإنجليزية", T("english"),
    ["What are the English levels?", "On this page they go from A1 (beginner) to B2 (upper intermediate), with B1+ between B1 and B2. Each level has its own page.", "ما مستويات اللغة الإنجليزية؟", "في هذه الصفحة تبدأ من A1 للمبتدئين حتى B2 فوق المتوسط، وبينهما B1+. ولكل مستوى صفحة خاصة."]),
  "/learn-hungarian/levels": levelsRows("Hungarian", "المجرية", T("hungarian"),
    ["At which levels can I take the ECL exam?", "The ECL exam is offered at A2, B1, B2 and C1. Its certificate is state accredited in Hungary.", "في أي المستويات يُقدَّم امتحان ECL؟", "في A2 و B1 و B2 و C1، وشهادته معتمدة من الدولة في المجر."]),
  "/learn-arabic/levels": levelsRows("Arabic", "العربية", T("arabic"),
    ["What is the difference between the Fusha and Egyptian levels?", "Fusha levels teach reading, writing and formal Arabic. Egyptian levels teach the everyday spoken language of Egypt. Both go from A1 to B2.", "ما الفرق بين مستويات الفصحى ومستويات العامية المصرية؟", "مستويات الفصحى للقراءة والكتابة والعربية الرسمية، ومستويات العامية للكلام اليومي في مصر. وكلاهما من A1 إلى B2."]),
};

const pickLang = (rows, lang) => rows.map(([qEn, aEn, qAr, aAr]) => (lang === "ar" ? { q: qAr, a: aAr } : { q: qEn, a: aEn }));

/** Questions of a page by its English path, or null. */
export const pageFaq = (path, lang) => (PAGE_FAQS[path] ? pickLang(PAGE_FAQS[path], lang) : null);

const COURSE = {
  english: { en: "English", ar: "الإنجليزية" },
  hungarian: { en: "Hungarian", ar: "المجرية" },
  arabic: { en: "Arabic", ar: "العربية" },
  fusha: { en: "Fusha Arabic", ar: "الفصحى" },
  egyptian: { en: "Egyptian Arabic", ar: "العامية المصرية" },
};
const lower = (s) => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);

/**
 * Questions of one level page, written from that level's own data (can, learn, hours), so every level
 * has its own answers. `level` is a HU_LEVELS or COURSE_LEVEL_SETS row.
 */
export function levelFaq(course, level, lang) {
  const name = COURSE[level.track] ?? COURSE[course];
  const code = (/^(?:.*-)?(a1|a2|b1-plus|b1|b2|c1|c2)$/.exec(level.id)?.[1] ?? level.id).replace("-plus", "+").toUpperCase();
  const can = level.can[lang], learn = level.learn[lang], hours = level.hours?.[lang];
  const test = `kloversegy.com${lang === "ar" ? "/ar" : ""}${T(course)}`;
  const tested = !/^C/.test(code);
  if (lang === "ar") {
    const n = `${name.ar} ${code}`;
    return [
      { q: `ماذا أستطيع أن أفعل في مستوى ${n}؟`, a: `${can.join("، و")}.` },
      { q: `ماذا أدرس في مستوى ${n}؟`, a: `${learn.join("، و")}.` },
      ...(hours ? [{ q: `كم ساعة أحتاج للوصول إلى ${n}؟`, a: `${hours} من الصفر تقريبًا. وهذا تقدير غير رسمي يعتمد على دراستك كل أسبوع.` }] : []),
      { q: `كيف أعرف أن ${code} هو مستواي؟`, a: tested ? `أجرِ الاختبار المجاني القصير على ${test}، ثم تؤكد المعلمة ريهام الشرقاوي مستواك في الحصة التجريبية المجانية.` : "تحدد المعلمة ريهام الشرقاوي مستواك معك في الحصة التجريبية المجانية، فالاختبار القصير على الموقع يصل إلى B2." },
    ];
  }
  const n = `${name.en} ${code}`;
  return [
    { q: `What can you do at ${n}?`, a: `You can ${can.map(lower).join("; ")}.` },
    { q: `What do you study at ${n}?`, a: `${learn.join("; ")}.` },
    ...(hours ? [{ q: `How many hours does it take to reach ${n}?`, a: `${/^more/.test(hours) ? hours.replace(/^m/, "M") : `About ${hours.replace(/^about /, "")}`} from zero. This is an unofficial estimate and depends on how much you study each week.` }] : []),
    { q: `How do I know if ${code} is my level?`, a: tested ? `Take the short free test at ${test}. The teacher, Reham Elshrkawy, confirms your level in a free trial class.` : "The teacher, Reham Elshrkawy, finds your level with you in a free trial class. The short test on this site goes up to B2." },
  ];
}

export const PAGE_FAQ_HEADING = { en: "Common questions", ar: "أسئلة شائعة" };
