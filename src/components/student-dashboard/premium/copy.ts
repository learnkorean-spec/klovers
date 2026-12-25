import { de } from "@/i18n/deRuntime";
import { useCallback } from "react";
import { useLanguage } from "@/contexts/LanguageContext";

/**
 * Copy for the redesigned dashboard blocks. Kept beside the components (not
 * in translations.ts) so this PR does not touch the shared i18n files other
 * work is editing. Every string has en/ar/id; Arabic is Modern
 * Standard Arabic, matching the rest of the dashboard.
 */
const COPY = {
  welcomeBack: { en: "Welcome back, {name}", ar: "أهلًا بعودتك يا {name}", id: "Selamat datang kembali, {name}" },
  levelOf: { en: "{n}/{total}", ar: "{n}/{total}", id: "{n}/{total}" },
  leagueRankAria: { en: "XP league {n} of {total}", ar: "دوري النقاط {n} من {total}", id: "Liga XP {n} dari {total}" },
  xpUnit: { en: "XP", ar: "نقطة خبرة", id: "XP" },
  xpToNext: { en: "{n} XP to {league}", ar: "{n} نقطة خبرة حتى {league}", id: "{n} XP menuju {league}" },
  xpTop: { en: "top level reached", ar: "تم بلوغ أعلى مستوى", id: "level tertinggi tercapai" },
  xpBarLabel: { en: "Progress to the next level", ar: "التقدّم نحو المستوى التالي", id: "Progres menuju level berikutnya" },
  streakDays: { en: "{n}-day streak", ar: "سلسلة {days}", id: "Rentetan {n} hari" },
  streakNone: { en: "Start a streak today", ar: "بداية سلسلة جديدة اليوم", id: "Mulai rentetan hari ini" },
  streakAtRisk: { en: "Learn today to keep it", ar: "درس اليوم يحفظ السلسلة", id: "Belajar hari ini untuk menjaganya" },
  continueLearning: { en: "Continue learning", ar: "متابعة التعلّم", id: "Lanjutkan belajar" },
  startLearning: { en: "Start learning", ar: "بدء التعلّم", id: "Mulai belajar" },

  // Cluby (Latin notes use the handwriting face; Arabic stays in Cairo)
  clubyMissionsDone: { en: "Missions complete!", ar: "اكتملت مهام اليوم!", id: "Misi hari ini selesai!" },
  clubyAlmost: { en: "Almost there!", ar: "اقتربنا جدًا!", id: "Sedikit lagi!" },
  clubyStreak: { en: "{n} days strong!", ar: "{days} من التعلّم!", id: "{n} hari berturut-turut!" },
  clubyAtRisk: { en: "Keep the streak alive!", ar: "لنحافظ على السلسلة!", id: "Jaga rentetanmu tetap hidup!" },
  clubyHello: { en: "Let's learn!", ar: "هيا نتعلّم!", id: "Ayo belajar!" },
  // Canon: Cluby is the memory keeper — he remembers, he doesn't hide.
  clubyFound: { en: "I'll remember this one!", ar: "سأتذكّر هذه!", id: "Aku akan mengingat yang ini!" },
  clubyAlt: { en: "Cluby, your study companion", ar: "كلوبي، رفيقك في التعلّم", id: "Cluby, teman belajarmu" },

  // Cluby's clover egg (canon awakening sequence, from real progress only)
  eggAria: { en: "Cluby's clover egg", ar: "بيضة البرسيم", id: "Telur semanggi Cluby" },
  eggTitle0: { en: "A clover egg is waiting for you", ar: "بيضة البرسيم في انتظارك", id: "Sebutir telur semanggi menunggumu" },
  eggBody0: { en: "It reacts to real learning. Learn your first Korean word and see what happens.", ar: "إنها تتفاعل مع التعلّم الحقيقي وحده. أول كلمة كورية ستكشف ما سيحدث.", id: "Telur ini bereaksi terhadap belajar yang sungguhan. Pelajari kata Korea pertamamu dan lihat apa yang terjadi." },
  eggTitle1: { en: "The egg cracked!", ar: "تشقّقت البيضة!", id: "Telurnya retak!" },
  eggBody1: { en: "Your first word woke it a little. Finish a grammar step to make it glow.", ar: "الكلمة الأولى أيقظتها قليلًا. خطوة قواعد واحدة تجعلها تتوهّج.", id: "Kata pertamamu membangunkannya sedikit. Selesaikan satu langkah tata bahasa agar telurnya bersinar." },
  eggTitle2: { en: "The egg is glowing", ar: "البيضة تتوهّج", id: "Telurnya bersinar" },
  eggBody2: { en: "Your first sentence made it glow. Complete a whole lesson, dialogue included, to hatch it.", ar: "الجملة الأولى جعلتها تتوهّج. درس كامل، بما فيه الحوار، يجعلها تفقس.", id: "Kalimat pertamamu membuatnya bersinar. Selesaikan satu pelajaran penuh, termasuk dialognya, agar telur ini menetas." },
  eggHatchedTitle: { en: "Cluby hatched!", ar: "فقس كلوبي!", id: "Cluby menetas!" },
  eggHatchedBody: { en: "His first word was 안녕! From now on he learns alongside you.", ar: "أول كلمة قالها: 안녕! ومن الآن سيتعلّم معك.", id: "Kata pertamanya adalah 안녕! Mulai sekarang dia belajar bersamamu." },
  eggCatchUpTitle: { en: "You've already learned enough to wake him", ar: "ما جرى تعلّمه حتى الآن يكفي لإيقاظه", id: "Kamu sudah belajar cukup banyak untuk membangunkannya" },
  eggCatchUpBody: { en: "Meet Cluby. His first word was 안녕! He'll remember what you learn.", ar: "هذا كلوبي. أول كلمة قالها: 안녕! وسيتذكّر كل ما يُتعلَّم.", id: "Kenalkan Cluby. Kata pertamanya adalah 안녕! Dia akan mengingat semua yang kamu pelajari." },
  eggStep1: { en: "First word", ar: "أول كلمة", id: "Kata pertama" },
  eggStep2: { en: "First sentence", ar: "أول جملة", id: "Kalimat pertama" },
  eggStep3: { en: "First conversation", ar: "أول محادثة", id: "Percakapan pertama" },
  eggDismiss: { en: "Close", ar: "إغلاق", id: "Tutup" },

  // Continue learning
  continueEyebrow: { en: "Continue learning", ar: "متابعة التعلّم", id: "Lanjutkan belajar" },
  lessonN: { en: "Lesson {n}", ar: "الدرس {n}", id: "Pelajaran {n}" },
  stepsProgress: { en: "{done} of {total} steps · {pct}%", ar: "{done} من {total} خطوات · {pct}%", id: "{done} dari {total} langkah · {pct}%" },
  notStarted: { en: "Not started yet", ar: "لم يبدأ بعد", id: "Belum dimulai" },
  continueBtn: { en: "Continue", ar: "متابعة", id: "Lanjutkan" },
  startBtn: { en: "Start lesson", ar: "بدء الدرس", id: "Mulai pelajaran" },
  reasonInProgress: { en: "Pick up where you left off", ar: "الاستئناف من نقطة التوقف", id: "Lanjutkan dari terakhir berhenti" },
  reasonNext: { en: "Your next lesson", ar: "الدرس التالي", id: "Pelajaran berikutnya" },
  reasonStart: { en: "Recommended for your level", ar: "مقترح لهذا المستوى", id: "Direkomendasikan untuk levelmu" },
  noLesson: { en: "Choose a book to begin.", ar: "البداية باختيار كتاب.", id: "Pilih buku untuk memulai." },
  openLibrary: { en: "Open the library", ar: "فتح المكتبة", id: "Buka perpustakaan" },
  loadError: { en: "We couldn't load your progress.", ar: "تعذّر تحميل التقدّم.", id: "Progresmu gagal dimuat." },
  retry: { en: "Try again", ar: "إعادة المحاولة", id: "Coba lagi" },

  // Missions
  missionsTitle: { en: "Today's missions", ar: "مهام اليوم", id: "Misi hari ini" },
  missionsCount: { en: "{done}/{total} done", ar: "{done}/{total} مكتملة", id: "{done}/{total} selesai" },
  missionLesson: { en: "Do one textbook step", ar: "إنجاز خطوة واحدة في الكتاب", id: "Selesaikan satu langkah buku pelajaran" },
  missionLessonSub: { en: "Vocabulary, grammar, reading…", ar: "مفردات، قواعد، قراءة…", id: "Kosakata, tata bahasa, membaca…" },
  missionGame: { en: "Play one game", ar: "لعب لعبة واحدة", id: "Mainkan satu permainan" },
  missionGameSub: { en: "Any game in Games", ar: "أي لعبة من الألعاب", id: "Permainan apa saja di halaman Games" },
  missionWord: { en: "Learn today's word", ar: "تعلّم كلمة اليوم", id: "Pelajari kata hari ini" },
  missionDone: { en: "Done", ar: "تمّت", id: "Selesai" },
  missionGo: { en: "Go", ar: "بدء", id: "Mulai" },
  missionPlay: { en: "Play", ar: "لعب", id: "Main" },
  missionsReward: { en: "Every mission adds XP to your level.", ar: "كل مهمة تضيف نقاط الخبرة إلى مستواك.", id: "Setiap misi menambah XP ke levelmu." },
  missionsAllDone: { en: "All done for today. See you tomorrow!", ar: "اكتملت كل مهام اليوم. إلى اللقاء غدًا!", id: "Semua selesai untuk hari ini. Sampai jumpa besok!" },

  // Journey
  journeyTitle: { en: "Your learning journey", ar: "رحلة التعلّم", id: "Perjalanan belajarmu" },
  journeyDone: { en: "{done} of {total} levels complete", ar: "اكتمل {done} من {total} مستويات", id: "{done} dari {total} level selesai" },
  journeyYouAreIn: { en: "You're in {world}", ar: "الموقع الحالي: {world}", id: "Kamu berada di {world}" },
  journeyUnknown: { en: "Take the placement test to place yourself on the map.", ar: "اختبار تحديد المستوى يحدّد الموقع على الخريطة.", id: "Ikuti tes penempatan untuk menandai posisimu di peta." },
  journeyFindLevel: { en: "Find my level", ar: "تحديد المستوى", id: "Temukan levelku" },
  stateCompleted: { en: "completed", ar: "مكتمل", id: "selesai" },
  stateCurrent: { en: "you are here", ar: "الموقع الحالي", id: "kamu di sini" },
  stateLocked: { en: "locked", ar: "مغلق", id: "terkunci" },

  // Collection
  collectionTitle: { en: "My collection", ar: "مجموعتي", id: "Koleksiku" },
  collectionCount: { en: "{n} / {total} badges", ar: "{n} / {total} شارة", id: "{n} / {total} lencana" },
  nextUnlock: { en: "Next unlock", ar: "الإنجاز التالي", id: "Pembuka berikutnya" },
  nextLeft: { en: "{n} more to unlock", ar: "باقٍ {n} للفتح", id: "{n} lagi untuk membuka" },
  nextNone: { en: "Keep learning, new goals appear as you grow.", ar: "مع مواصلة التعلّم تظهر أهداف جديدة عند كل تقدّم.", id: "Terus belajar, tujuan baru akan muncul seiring progresmu." },
  viewAll: { en: "View all", ar: "عرض الكل", id: "Lihat semua" },
  lockedBadge: { en: "Locked: {name}", ar: "مغلقة: {name}", id: "Terkunci: {name}" },

  // Milestones (names come from the database in English only)
  ms_lessons_completed: { en: "Complete {n} lessons", ar: "إكمال {lessons}", id: "Selesaikan {n} pelajaran" },
  ms_streak_days: { en: "Reach a {n}-day streak", ar: "تحقيق سلسلة {days}", id: "Capai rentetan {n} hari" },
  ms_vocabulary_mastered: { en: "Master {n} words", ar: "إتقان {n} كلمة", id: "Kuasai {n} kata" },
  ms_xp_earned: { en: "Earn {n} XP", ar: "جمع {n} نقطة خبرة", id: "Kumpulkan {n} XP" },

  // Achievements
  achievementsTitle: { en: "Recent achievements", ar: "أحدث الإنجازات", id: "Pencapaian terbaru" },
  achievementsEmpty: { en: "Your first badge is one game away.", ar: "شارتك الأولى على بُعد لعبة واحدة.", id: "Lencana pertamamu tinggal satu permainan lagi." },
  viewAllAchievements: { en: "View all achievements", ar: "عرض كل الإنجازات", id: "Lihat semua pencapaian" },

  // Sections
  nextClassTitle: { en: "Next class", ar: "الحصة القادمة", id: "Kelas berikutnya" },
  accountTitle: { en: "My classes & account", ar: "حصصي وحسابي", id: "Kelas dan akunku" },
  morePractice: { en: "More practice", ar: "تدريب إضافي", id: "Latihan tambahan" },
  insightsTitle: { en: "Learning insights", ar: "إحصاءات التعلّم", id: "Wawasan belajar" },
  exportProgress: { en: "Export progress (.txt)", ar: "تصدير التقدّم (.txt)", id: "Ekspor progres (.txt)" },

  // Tabs (13 Nov 2026): one page became four short ones after a new student
  // said the dashboard was complicated and crowded.
  tabsAria: { en: "Dashboard sections", ar: "أقسام لوحتي", id: "Bagian dasbor" },
  tabToday: { en: "Today", ar: "اليوم", id: "Hari ini" },
  tabClasses: { en: "Classes", ar: "حصصي", id: "Kelas" },
  tabProgress: { en: "Progress", ar: "تقدّمي", id: "Progres" },
  tabExplore: { en: "Explore", ar: "استكشاف", id: "Jelajahi" },

  // New-student start: three steps and nothing else.
  startTitle: { en: "Three steps to begin", ar: "ثلاث خطوات للبداية", id: "Tiga langkah untuk memulai" },
  startBody: { en: "One step at a time. Everything else opens up as you learn.", ar: "خطوة واحدة في كل مرة، وكل شيء آخر يأتي مع التعلّم.", id: "Satu langkah dalam satu waktu. Yang lain akan terbuka seiring kamu belajar." },
  startLevelTitle: { en: "Find your level", ar: "تحديد المستوى", id: "Temukan levelmu" },
  startLevelBody: { en: "A short test that places you in the right class.", ar: "اختبار قصير يحدّد الصف المناسب.", id: "Tes singkat yang menempatkanmu di kelas yang tepat." },
  startLevelCta: { en: "Take the test", ar: "بدء الاختبار", id: "Ikuti tes" },
  startLevelDone: { en: "Your level: {level}", ar: "المستوى الحالي: {level}", id: "Levelmu: {level}" },
  startLessonTitle: { en: "Open your first lesson", ar: "الدرس الأول", id: "Buka pelajaran pertamamu" },
  startLessonBody: { en: "A few minutes is enough to learn your first Korean words.", ar: "دقائق قليلة تكفي لتعلّم أولى الكلمات الكورية.", id: "Beberapa menit saja cukup untuk mempelajari kata-kata Korea pertamamu." },
  startLessonCta: { en: "Start the lesson", ar: "بدء الدرس", id: "Mulai pelajaran" },
  startClassTitle: { en: "Book a free trial class", ar: "حجز حصة تجريبية مجانية", id: "Pesan kelas percobaan gratis" },
  startClassBody: { en: "Meet the teacher in a live class before you enroll.", ar: "لقاء مباشر مع المعلّمة قبل التسجيل.", id: "Temui pengajar dalam kelas langsung sebelum kamu mendaftar." },
  startClassCta: { en: "Book the trial", ar: "حجز الحصة", id: "Pesan kelas percobaan" },
  startEnrollLink: { en: "Ready already? Enroll now", ar: "جاهز للبدء؟ التسجيل الآن", id: "Sudah siap? Daftar sekarang" },
  startStepOf: { en: "Step {n}", ar: "الخطوة {n}", id: "Langkah {n}" },
  startDone: { en: "Done", ar: "تمّت", id: "Selesai" },

  // Explore doors (one slim row on Today; the full cards live in Explore)
  doorsTitle: { en: "Explore", ar: "استكشاف", id: "Jelajahi" },
  doorWorld: { en: "KLOVERS World", ar: "عالم كلوفرز", id: "Dunia KLOVERS" },
  doorExchange: { en: "Language exchange", ar: "تبادل اللغة", id: "Pertukaran bahasa" },
  doorAudio: { en: "Hangul book audio", ar: "صوت كتاب الهانغل", id: "Audio buku Hangul" },
  doorsMore: { en: "See all", ar: "عرض الكل", id: "Lihat semua" },
  collectionSection: { en: "Collection and achievements", ar: "المجموعة والإنجازات", id: "Koleksi dan pencapaian" },

  // One-tap clarity question
  clarityQuestion: { en: "Is this page clear?", ar: "هل هذه الصفحة واضحة؟", id: "Apakah halaman ini jelas?" },
  clarityYes: { en: "Yes, clear", ar: "نعم، واضحة", id: "Ya, jelas" },
  clarityNo: { en: "A bit confusing", ar: "مربكة قليلًا", id: "Agak membingungkan" },
  clarityThanks: { en: "Thank you. That helps us improve.", ar: "شكرًا، رأيك يساعدنا على التحسين.", id: "Terima kasih. Ini membantu kami menjadi lebih baik." },
} as const;

export type CopyKey = keyof typeof COPY;

export function useDashCopy() {
  const { language } = useLanguage();
  const lang: "en" | "ar" | "id" = language === "ar" ? "ar" : language === "id" ? "id" : "en";
  const c = useCallback(
    (key: CopyKey, vars?: Record<string, string | number>) => {
      let s: string = lang === "en" ? de(COPY[key].en) : COPY[key][lang];
      if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
      return s;
    },
    [lang, language],
  );
  return { c, lang };
}

/** Western digits in every language (same choice as the rest of the dashboard). */
export function fmt(n: number, lang: "en" | "ar" | "id") {
  return n.toLocaleString(lang === "ar" ? "ar-EG-u-nu-latn" : lang === "id" ? "id-ID" : "en-US");
}

/**
 * Arabic counted nouns: 1 → singular, 2 → dual, 3–10 → plural, 11+ → accusative
 * singular. Used where a number sits next to "day" or "lesson". Bahasa has no
 * plural inflection, so `id` callers pass the number straight into the {n}
 * placeholder instead of calling this helper (see streakDays/clubyStreak above).
 */
const AR_NOUNS = {
  days: { one: "يوم واحد", two: "يومان", few: "أيام", many: "يومًا" },
  lessons: { one: "درس واحد", two: "درسان", few: "دروس", many: "درسًا" },
} as const;

export function arCount(n: number, noun: keyof typeof AR_NOUNS): string {
  const w = AR_NOUNS[noun];
  if (n === 1) return w.one;
  if (n === 2) return w.two;
  const mod = n % 100;
  if (mod >= 3 && mod <= 10) return `${n} ${w.few}`;
  return `${n} ${w.many}`;
}
