/**
 * Levels for the English (Voca) and Arabic (maktub) courses (Re, 22 Dec 2026).
 *
 * English follows the Murphy books Re teaches from: Essential Grammar in Use
 * (A1 to B1) for levels 1 to 3, English Grammar in Use (B1 to B2) for 4 and 5.
 * Arabic has two tracks, Fusha (Modern Standard) and Egyptian dialect, with
 * four levels each.
 *
 * `open` levels have group days on the site (hu_group_slots, 2 days each).
 * The others are listed with a "tell me when it opens" button and are opened
 * when students ask for them. A group only takes Re's time once it has 3
 * students.
 */

export type LevelKey = "level_1" | "level_2" | "level_3" | "level_4" | "level_5";
export type ArabicTrack = "fusha" | "egyptian";

export interface CourseLevel {
  key: LevelKey;
  cefr: string;
  name: { en: string; ar: string };
  /** What a student can do by the end of the level ("I can ..."). */
  canDo: { en: string; ar: string };
  book?: string;
  open: boolean;
}

export const ENGLISH_LEVELS: CourseLevel[] = [
  { key: "level_1", cefr: "A1", open: true, book: "Essential Grammar in Use",
    name: { en: "Level 1 · Beginner", ar: "المستوى 1 · مبتدئ" },
    canDo: { en: "Introduce yourself and talk about your day.", ar: "تعرّف بنفسك وتتحدث عن يومك." } },
  { key: "level_2", cefr: "A2", open: true, book: "Essential Grammar in Use",
    name: { en: "Level 2 · Elementary", ar: "المستوى 2 · أساسي" },
    canDo: { en: "Handle travel, shopping and simple work talk.", ar: "تتعامل في السفر والتسوق ومواقف العمل البسيطة." } },
  { key: "level_3", cefr: "B1", open: true, book: "Essential Grammar in Use",
    name: { en: "Level 3 · Pre-intermediate", ar: "المستوى 3 · ما قبل المتوسط" },
    canDo: { en: "Speak with confidence about familiar topics.", ar: "تتحدث بثقة في المواضيع المألوفة." } },
  { key: "level_4", cefr: "B1+", open: false, book: "English Grammar in Use",
    name: { en: "Level 4 · Intermediate", ar: "المستوى 4 · متوسط" },
    canDo: { en: "Join a discussion or a job interview.", ar: "تشارك في نقاش أو مقابلة عمل." } },
  { key: "level_5", cefr: "B2", open: false, book: "English Grammar in Use",
    name: { en: "Level 5 · Upper-intermediate", ar: "المستوى 5 · فوق المتوسط" },
    canDo: { en: "Work in English and get ready for IELTS.", ar: "تعمل بالإنجليزية وتستعد لاختبار IELTS." } },
];

export const ARABIC_TRACKS: { key: ArabicTrack; name: { en: string; ar: string }; about: { en: string; ar: string } }[] = [
  { key: "fusha", name: { en: "Fusha (Modern Standard Arabic)", ar: "الفصحى" },
    about: { en: "For reading, writing, news, religious texts and formal use.", ar: "للقراءة والكتابة والأخبار والنصوص الدينية والاستخدام الرسمي." } },
  { key: "egyptian", name: { en: "Egyptian Arabic (spoken)", ar: "العامية المصرية" },
    about: { en: "How people really talk, understood across the Arab world.", ar: "كما يتكلم الناس فعلًا، ومفهومة في كل العالم العربي." } },
];

export const ARABIC_LEVELS: Record<ArabicTrack, CourseLevel[]> = {
  fusha: [
    { key: "level_1", cefr: "A1", open: true, name: { en: "Level 1 · Beginner", ar: "المستوى 1 · مبتدئ" },
      canDo: { en: "Read the letters and write your first sentences.", ar: "تقرأ الحروف وتكتب جملك الأولى." } },
    { key: "level_2", cefr: "A2", open: true, name: { en: "Level 2 · Elementary", ar: "المستوى 2 · أساسي" },
      canDo: { en: "Use the core grammar and read short texts.", ar: "تستخدم القواعد الأساسية وتقرأ نصوصًا قصيرة." } },
    { key: "level_3", cefr: "B1", open: false, name: { en: "Level 3 · Intermediate", ar: "المستوى 3 · متوسط" },
      canDo: { en: "Follow the news and read longer texts.", ar: "تتابع الأخبار وتقرأ نصوصًا أطول." } },
    { key: "level_4", cefr: "B2", open: false, name: { en: "Level 4 · Upper-intermediate", ar: "المستوى 4 · فوق المتوسط" },
      canDo: { en: "Understand the media and write formally.", ar: "تفهم الإعلام وتكتب بأسلوب رسمي." } },
  ],
  egyptian: [
    { key: "level_1", cefr: "A1", open: true, name: { en: "Level 1 · Beginner", ar: "المستوى 1 · مبتدئ" },
      canDo: { en: "Greet people, count and shop.", ar: "تحيّي الناس وتعدّ وتتسوق." } },
    { key: "level_2", cefr: "A2", open: true, name: { en: "Level 2 · Elementary", ar: "المستوى 2 · أساسي" },
      canDo: { en: "Get around: transport, restaurants, daily life.", ar: "تتنقل وتتعامل في المطاعم والحياة اليومية." } },
    { key: "level_3", cefr: "B1", open: false, name: { en: "Level 3 · Intermediate", ar: "المستوى 3 · متوسط" },
      canDo: { en: "Chat freely about work and your opinions.", ar: "تتحدث بحرية عن العمل وآرائك." } },
    { key: "level_4", cefr: "B2", open: false, name: { en: "Level 4 · Upper-intermediate", ar: "المستوى 4 · فوق المتوسط" },
      canDo: { en: "Enjoy films, series and Egyptian jokes.", ar: "تستمتع بالأفلام والمسلسلات والنكتة المصرية." } },
  ],
};

export const levelsFor = (course: "english" | "arabic", track: ArabicTrack = "fusha"): CourseLevel[] =>
  course === "english" ? ENGLISH_LEVELS : ARABIC_LEVELS[track];

/** WhatsApp link a student uses to ask for a level that is not open yet. */
export const notifyLevelUrl = (courseName: string, levelName: string) =>
  `https://wa.me/201010003084?text=${encodeURIComponent(`Hi, please tell me when ${courseName} ${levelName} opens.`)}`;
