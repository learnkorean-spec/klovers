// What a student is told when Re confirms or declines a suggested class time
// (time_suggestions, admin_resolve_time_suggestion). Re, 20 Dec 2026: the
// confirmation must reach the student on its own, not only when she presses
// "Tell the student". Plain Intl/Date, no Deno APIs, so Vitest can test it.
//
// We do not know the student's language, so every message is Arabic first
// with the same thing in English under it. No em or en dashes in the texts.

export const BOT_USERNAME = "learnkoreanwithkloversbot";
const SITE = "https://kloversegy.com";

export type Suggestion = {
  name: string; contact: string; source: string; starts_at: string;
  duration_min: number; timezone: string; status: string;
  meeting_url?: string | null;
  /** Her package line, once the booking was made or prefilled. */
  booking?: { ar: string; en: string };
};

export type Notice = {
  subject: string;
  ar: string;
  en: string;
  /** The one link the student should tap, also used as the email button. */
  link: string;
  linkLabel: string;
};

/**
 * A new group time: "hu_group" is Hungarian, "hu_group_english_level_2" and
 * "hu_group_arabic_fusha_level_1" the other two (24 Dec 2026).
 */
export const isGroupSource = (source: string) => source === "hu_group" || source.startsWith("hu_group_");
export const groupCourse = (source: string): "hungarian" | "english" | "arabic" =>
  source.startsWith("hu_group_english") ? "english" : source.startsWith("hu_group_arabic") ? "arabic" : "hungarian";
const GROUP_NAME = {
  hungarian: { ar: "مجموعة المجرية", en: "Hungarian" },
  english: { ar: "مجموعة الإنجليزي", en: "English" },
  arabic: { ar: "مجموعة العربي", en: "Arabic" },
} as const;
const isHuGroup = (s: Suggestion) => isGroupSource(s.source);

/** Personal trials are 30 minutes, Hungarian groups 45 (same rule as the admin panel, Re 22 Dec 2026). */
export const lengthFor = (s: Pick<Suggestion, "source" | "duration_min">) =>
  s.source.startsWith("personal_trial_") ? 30 : isGroupSource(s.source) ? 45 : s.duration_min;

export const seatBotLink = (code: string) => `https://t.me/${BOT_USERNAME}?start=${code}`;

/** Where the other free times are for each kind of request. */
export function otherTimesLink(source: string): string {
  if (isGroupSource(source)) return `${SITE}/learn-${groupCourse(source)}#start`;
  if (source === "personal_trial_hungarian") return `${SITE}/learn-hungarian`;
  if (source === "personal_trial_arabic") return `${SITE}/learn-arabic`;
  if (source === "personal_trial_english") return `${SITE}/learn-english`;
  if (source === "free_trial" || source === "personal_trial_korean") return `${SITE}/free-trial`;
  if (source === "enroll") return `${SITE}/enroll-now`;
  if (source === "my_schedule" || source === "change_class") return `${SITE}/dashboard/schedule`;
  if (source === "resubmit_schedule") return `${SITE}/resubmit-schedule`;
  return `${SITE}/dashboard`;
}

function when(s: Suggestion, ar: boolean, weekly: boolean): string {
  const opts: Intl.DateTimeFormatOptions = weekly
    ? { timeZone: s.timezone, weekday: "long", hour: "2-digit", minute: "2-digit", hour12: false }
    : { timeZone: s.timezone, weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", hour12: false };
  const text = new Date(s.starts_at).toLocaleString(ar ? "ar-EG-u-nu-latn" : "en-GB", opts);
  return `${text} (${s.timezone.replace(/_/g, " ")})`;
}

function firstDay(s: Suggestion, ar: boolean): string {
  return new Date(s.starts_at).toLocaleString(ar ? "ar-EG-u-nu-latn" : "en-GB", {
    timeZone: s.timezone, day: "numeric", month: "long",
  });
}

export function buildNotice(s: Suggestion, seatCode: string | null): Notice {
  const len = lengthFor(s);
  const name = (s.name || "").trim();

  if (s.status === "declined") {
    const link = otherTimesLink(s.source);
    const huAr = isHuGroup(s) ? "تقدر تنضم لواحدة من مواعيد المجموعات الحالية أو تختار وقت تاني من هنا:" : "تقدر تختار وقت تاني من المواعيد المتاحة هنا:";
    const huEn = isHuGroup(s) ? "You can join one of the current group times or pick another time here:" : "You can pick another time from the free times here:";
    return {
      subject: "Your suggested class time | موعد الحصة اللي اقترحته",
      ar: `أهلاً ${name} 🙏\nللأسف الموعد اللي اقترحته (${when(s, true, false)}) مش متاح.\n${huAr}\n${link}`,
      en: `Hi ${name}, sorry, the time you suggested (${when(s, false, false)}) is not available.\n${huEn}\n${link}`,
      link,
      linkLabel: "See other times | مواعيد تانية",
    };
  }

  if (isHuGroup(s)) {
    const link = seatCode ? seatBotLink(seatCode) : otherTimesLink(s.source);
    const g = GROUP_NAME[groupCourse(s.source)];
    return {
      subject: `Your ${g.en} group time is confirmed | تم تأكيد موعد ${g.ar}`,
      ar: `أهلاً ${name} 👋\nتم تأكيد موعد ${g.ar} اللي اقترحته ✅\n${when(s, true, true)}، ${len} دقيقة، من ${firstDay(s, true)}.\n\n` +
        `مقعدك محجوز. المجموعة بتبدأ لما نكون 3 طلاب، ومش هتدفع غير ساعتها.\n` +
        `افتح البوت على تيليجرام عشان نبلغك أول ما المجموعة تكتمل:\n${link}`,
      en: `Hi ${name}, your suggested ${g.en} group time is confirmed: every ${when(s, false, true)}, ${len} minutes, from ${firstDay(s, false)}.\n\n` +
        `Your seat is saved. The group starts when 3 students join, and you pay only then.\n` +
        `Open our Telegram bot so we can tell you the moment it is full:\n${link}`,
      link,
      linkLabel: "Open Telegram | افتح تيليجرام",
    };
  }

  if (s.source === "private_weekly") {
    const link = `${SITE}/dashboard`;
    return {
      subject: "Your weekly class day is confirmed | تم تأكيد موعد حصتك الأسبوعية",
      ar: `أهلاً ${name} 👋\nتم تأكيد موعد حصتك الأسبوعية ✅\nكل ${when(s, true, true)}، ${len} دقيقة، من ${firstDay(s, true)}.`,
      en: `Hi ${name}, your weekly class is confirmed: every ${when(s, false, true)}, ${len} minutes, from ${firstDay(s, false)}.`,
      link,
      linkLabel: "My lessons | حصصي",
    };
  }

  const meet = s.meeting_url ?? "";
  return {
    subject: "Your class time is confirmed | تم تأكيد موعد حصتك",
    ar: `أهلاً ${name} 👋\nتم تأكيد موعد حصتك ✅\n${when(s, true, false)}، ${len} دقيقة.${meet ? `\nرابط الحصة على Google Meet:\n${meet}` : ""}${s.booking?.ar ?? ""}\nلو عندك أي سؤال رد على الرسالة دي.`,
    en: `Hi ${name}, your class time is confirmed: ${when(s, false, false)}, ${len} minutes.${meet ? `\nGoogle Meet link:\n${meet}` : ""}${s.booking?.en ?? ""}\nIf you have any question, just reply to this message.`,
    link: meet,
    linkLabel: meet ? "Join the class | دخول الحصة" : "",
  };
}

/** One text for Telegram (and for the manual fallback button): Arabic, then English. */
export const noticeText = (n: Notice) => `${n.ar}\n\n${n.en}`;
