// The bot asks a student for what her account still misses, one question at a
// time, each with "Skip" (Re, 23 Dec 2026). What the site already knows is never
// asked, and a skipped question is never asked again. Private chats only.

import { tg } from "./telegram.ts";

// deno-lint-ignore no-explicit-any
type Db = any;
export type Field = "country" | "phone" | "level" | "focus";
const ORDER: Field[] = ["country", "phone", "level", "focus"];
const SITE_FORM = "https://kloversegy.com/complete-profile";

/** Stored as the site's country names, with the time zone that goes with them. */
export const COUNTRIES: Record<string, { ar: string; tz: string }> = {
  "Egypt": { ar: "مصر", tz: "Africa/Cairo" }, "Saudi Arabia": { ar: "السعودية", tz: "Asia/Riyadh" },
  "UAE": { ar: "الإمارات", tz: "Asia/Dubai" }, "Kuwait": { ar: "الكويت", tz: "Asia/Kuwait" },
  "Qatar": { ar: "قطر", tz: "Asia/Qatar" }, "Oman": { ar: "عُمان", tz: "Asia/Muscat" },
  "Jordan": { ar: "الأردن", tz: "Asia/Amman" }, "Malaysia": { ar: "ماليزيا", tz: "Asia/Kuala_Lumpur" },
};
const LEVELS: [string, string][] = [
  ["hangul", "من الصفر"], ["level_1", "المستوى 1"], ["level_2", "المستوى 2"], ["level_3", "المستوى 3"],
  ["level_4", "المستوى 4"], ["level_5", "المستوى 5"], ["level_6", "المستوى 6"],
];

export interface Known {
  country: string | null; phone: string | null; level: string | null;
  /** null when she has no private booking, so there is nothing to ask. */
  focus: string | null; hasPrivate: boolean; korean: boolean;
}

/** The next thing to ask, or null when nothing is missing. */
export function nextField(k: Known, skipped: string[]): Field | null {
  const missing: Record<Field, boolean> = {
    country: !k.country?.trim(), phone: !k.phone?.trim(),
    level: k.korean && !k.level?.trim(), focus: k.hasPrivate && !k.focus?.trim(),
  };
  return ORDER.find((f) => missing[f] && !skipped.includes(f)) ?? null;
}

/** "+20 114 174 8048" -> "+201141748048"; null when it is not a phone number. */
export function readPhone(text: string): string | null {
  const western = text.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
  if (!/^[+\d][\d\s().-]*$/.test(western.trim())) return null;
  const digits = western.replace(/\D/g, "");
  return digits.length >= 8 && digits.length <= 15 ? (western.trim().startsWith("+") ? "+" : "") + digits : null;
}

const inTwos = <T>(items: T[]): T[][] => items.reduce<T[][]>((rows, x, i) => {
  if (i % 2) rows[rows.length - 1].push(x); else rows.push([x]);
  return rows;
}, []);

export function question(f: Field, en: boolean) {
  const text = {
    country: en ? "Which country do you live in?" : "في أي بلد تعيش؟",
    phone: en ? "What is your WhatsApp number? Write it here with the country code." : "ما رقم الواتساب؟ اكتبه هنا مع كود البلد.",
    level: en ? "What is your level?" : "ما مستواك في الكورية؟",
    focus: en ? "What do you want the language for? Write a few words (travel, work, study), so we prepare the right material." : "لأي مجال تتعلم؟ اكتب كلمات قليلة (سفر، عمل، دراسة، دراما) لنجهز لك المواد المناسبة.",
  }[f];
  const answers = f === "country"
    ? [...Object.entries(COUNTRIES).map(([k, v]) => ({ text: en ? k : v.ar, callback_data: `pf:country:${k}` })),
      { text: en ? "Another country" : "بلد آخر", callback_data: "pf:country:other" }]
    : f === "level" ? LEVELS.map(([k, ar]) => ({ text: ar, callback_data: `pf:level:${k}` })) : [];
  return {
    text: `${en ? "To complete your account:" : "لإكمال حسابك:"}\n${text}`,
    reply_markup: { inline_keyboard: [
      ...inTwos(answers),
      [{ text: en ? "Skip" : "تخطي", callback_data: `pf:${f}:skip` }, { text: en ? "Skip all" : "تخطي الكل", callback_data: "pf:all:skip" }],
    ] },
  };
}

interface Link { id: string; chat_id: number; tg_user_id: number | null; teacher_student_id: string | null; user_id: string | null; profile_step: string | null; profile_skipped: string[] | null }
const LINK = "id, chat_id, tg_user_id, teacher_student_id, user_id, profile_step, profile_skipped";

async function load(db: Db, link: Link) {
  let student: { user_id: string | null; country: string | null; subject: string } | null = null;
  if (link.teacher_student_id) {
    const { data, error } = await db.from("teacher_students").select("user_id, country, subject").eq("id", link.teacher_student_id).maybeSingle();
    if (error) throw error;
    student = data;
  }
  const userId = link.user_id ?? student?.user_id ?? null;
  if (!userId) return null;
  const [{ data: p, error }, { data: e, error: e2 }] = await Promise.all([
    db.from("profiles").select("country, phone, level, course_level_key, timezone").eq("user_id", userId).maybeSingle(),
    db.from("enrollments").select("id, level, study_focus").eq("user_id", userId).eq("plan_type", "private")
      .is("deleted_at", null).in("approval_status", ["PENDING_PAYMENT", "UNDER_REVIEW", "APPROVED"])
      .order("created_at", { ascending: false }).limit(1),
  ]);
  if (error || e2) throw error ?? e2;
  if (!p) return null;
  const booking = e?.[0] ?? null;
  const known: Known = {
    country: p.country || student?.country || null, phone: p.phone, level: p.course_level_key || p.level || booking?.level || null,
    focus: booking?.study_focus ?? null, hasPrivate: !!booking, korean: (student?.subject ?? "korean") === "korean",
  };
  return { userId, profile: p, booking, known, en: student?.subject === "arabic" };
}

async function askNext(db: Db, token: string, link: Link, answered: boolean): Promise<void> {
  const s = await load(db, link);
  if (!s) return;
  const field = nextField(s.known, link.profile_skipped ?? []);
  const { error } = await db.from("telegram_links").update({ profile_step: field }).eq("id", link.id);
  if (error) throw error;
  if (field) await tg(token, "sendMessage", { chat_id: link.chat_id, ...question(field, s.en) });
  else if (answered) await tg(token, "sendMessage", { chat_id: link.chat_id, text: s.en ? "Thank you, your account is complete ✅" : "شكراً، اكتملت بيانات حسابك ✅" });
}

/** After linking, making the account or booking. Never throws. */
export async function startProfileAsk(db: Db, token: string, who: { studentId?: string; userId?: string }): Promise<void> {
  try {
    const { data, error } = await db.from("telegram_links").select(LINK)
      .eq(who.studentId ? "teacher_student_id" : "user_id", who.studentId ?? who.userId).gt("chat_id", 0).limit(1);
    if (error) throw error;
    // A question already waiting for an answer is not sent again.
    if (data?.[0] && !data[0].profile_step) await askNext(db, token, data[0], false);
  } catch (e) {
    console.error("profile ask failed", e);
  }
}

async function save(db: Db, link: Link, field: Field, value: string): Promise<void> {
  const s = await load(db, link);
  if (!s) return;
  const patch: Record<string, unknown> = field === "country"
    ? { country: value, ...(s.profile.timezone ? {} : { timezone: COUNTRIES[value]?.tz ?? null }) }
    : field === "phone" ? { phone: value } : { course_level_key: value };
  const { error } = field === "focus"
    ? await db.from("enrollments").update({ study_focus: value }).eq("id", s.booking?.id)
    : await db.from("profiles").update(patch).eq("user_id", s.userId);
  if (error) throw error;
  if (field === "country" && link.teacher_student_id) {
    const { error: e2 } = await db.from("teacher_students").update({ country: value }).eq("id", link.teacher_student_id).is("country", null);
    if (e2) console.error("roster country not saved", e2);
  }
}

const mine = async (db: Db, chatId: number, tgUserId: number | undefined): Promise<Link | null> => {
  if (chatId <= 0) return null;
  const { data, error } = await db.from("telegram_links").select(LINK).eq("chat_id", chatId).limit(5);
  if (error) throw error;
  return (data ?? []).find((l: Link) => l.tg_user_id == null || tgUserId == null || l.tg_user_id === tgUserId) ?? null;
};

/** A tapped answer or "Skip". Returns the text that replaces the question, or null when it is not ours. */
export async function handleProfileTap(db: Db, token: string, chatId: number, tgUserId: number | undefined, data: unknown): Promise<string | null> {
  const m = typeof data === "string" ? data.match(/^pf:(country|phone|level|focus|all):([\w ]{1,30})$/) : null;
  if (!m) return null;
  const link = await mine(db, chatId, tgUserId);
  if (!link) return "✔️";
  const [, field, value] = m;
  const skip = (fields: string[]) => {
    link.profile_skipped = [...new Set([...(link.profile_skipped ?? []), ...fields])];
    return db.from("telegram_links").update({ profile_skipped: link.profile_skipped, profile_step: null }).eq("id", link.id);
  };
  if (field === "all") {
    const { error } = await skip(ORDER);
    if (error) throw error;
    return `تمام 👍 يمكنك إكمال بياناتك في أي وقت من هنا:\n${SITE_FORM}`;
  }
  let shown = "تم التخطي";
  if (value === "skip" || value === "other") {
    const { error } = await skip([field]);
    if (error) throw error;
    if (value === "other") shown = `يمكنك اختيار بلدك من هنا:\n${SITE_FORM}`;
  } else if (field === "country" && COUNTRIES[value]) {
    await save(db, link, "country", value);
    shown = `✅ ${COUNTRIES[value].ar}`;
  } else if (field === "level" && LEVELS.some(([k]) => k === value)) {
    await save(db, link, "level", value);
    shown = `✅ ${LEVELS.find(([k]) => k === value)![1]}`;
  } else return "✔️";
  await askNext(db, token, link, true);
  return shown;
}

/** A typed answer to a waiting question. True when it was one. */
export async function handleProfileText(db: Db, token: string, chatId: number, tgUserId: number | undefined, text: string): Promise<boolean> {
  if (!text.trim() || text.trim().startsWith("/") || text.includes("@")) return false;
  const link = await mine(db, chatId, tgUserId);
  if (link?.profile_step === "phone") {
    const phone = readPhone(text);
    if (!phone) return false; // an ordinary message: Re still gets it
    await save(db, link, "phone", phone);
  } else if (link?.profile_step === "focus") {
    // A question to the teacher is not an answer.
    if (/[?؟]/.test(text)) return false;
    await save(db, link, "focus", text.trim().slice(0, 300));
  } else return false;
  await askNext(db, token, link, true);
  return true;
}
