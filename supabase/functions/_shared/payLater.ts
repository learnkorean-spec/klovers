// "Pay later" for a private booking: the student keeps her class days without
// uploading a receipt yet. She is added to My students, gets her own Telegram
// group (telegram-private-group), and the package and days she chose are sent
// into that group. If her Telegram is not linked, she gets a bot link and the
// same steps run when she presses Start (telegram-webhook).
//
// The enrollment stays unpaid. Progress is marked in enrollments.admin_notes,
// so a second click or a second /start never sends the message twice.

import { BANK_AR, BANK_EN, CLASS_CARD_PAYMENT } from "./bankPay.ts";
import { startProfileAsk } from "./profileAsk.ts";
import { getTelegramConfig, sendText } from "./telegram.ts";

// deno-lint-ignore no-explicit-any
type Db = any;

export const REQUESTED = "[pay_later requested";
export const SENT = "[pay_later sent";
const BOT = "learnkoreanwithkloversbot";
const SITE = "https://kloversegy.com";

/** The admin line for what she studies for; empty when she did not say. */
const focusLine = (e: { study_focus?: string | null }) =>
  e.study_focus?.trim() ? `\n📚 المجال: ${e.study_focus.trim()}` : "";

const DAY_AR: Record<string, string> = {
  sunday: "الأحد", monday: "الإثنين", tuesday: "الثلاثاء", wednesday: "الأربعاء",
  thursday: "الخميس", friday: "الجمعة", saturday: "السبت",
};
const WEEK = Object.keys(DAY_AR);

export interface PayLaterEnrollment {
  id: string;
  user_id: string;
  plan_type: string;
  duration: number;
  classes_included: number;
  amount: number;
  currency: string | null;
  preferred_time: string | null;
  preferred_day: string | null;
  timezone: string | null;
  admin_notes: string | null;
  study_focus?: string | null;
  course_language?: string | null;
}

export const COURSE_AR: Record<string, string> = { english: "الإنجليزية", arabic: "العربية", hungarian: "المجرية" };
const COURSE_EN: Record<string, string> = { english: "English", arabic: "Arabic", hungarian: "Hungarian" };
const inEnglish = (e: { admin_notes: string | null }) => !!e.admin_notes?.includes("[lang en]");
const courseTag = (e: { course_language?: string | null }) =>
  COURSE_AR[e.course_language ?? ""] ? ` (${COURSE_AR[e.course_language!]})` : "";

/** "Sunday 22:30, ..." -> one line per day, in English. */
const dayLinesEn = (preferredTime: string | null) =>
  [...(preferredTime ?? "").matchAll(/([A-Za-z]+)\s+(\d{1,2}:\d{2})/g)].map((m) => `• ${m[1]} at ${m[2]}`);

export const ENROLLMENT_COLUMNS =
  "id, user_id, plan_type, duration, classes_included, amount, currency, preferred_time, preferred_day, timezone, admin_notes, approval_status, payment_status, study_focus, package_id, created_at, level, payment_method, course_language";

/** "Sunday 22:30, Thursday 22:00" -> one Arabic line per day, Sunday first. */
export function dayLines(preferredTime: string | null, preferredDay: string | null): string[] {
  const picks = [...(preferredTime ?? "").matchAll(/([A-Za-z]+)\s+(\d{1,2}:\d{2})/g)]
    .map((m) => ({ day: m[1].toLowerCase(), time: m[2] }))
    .filter((p) => DAY_AR[p.day]);
  if (picks.length === 0) {
    const day = DAY_AR[(preferredDay ?? "").toLowerCase()];
    return day ? [`• ${day}${preferredTime ? ` ${preferredTime}` : ""}`] : [];
  }
  return picks.sort((a, b) => WEEK.indexOf(a.day) - WEEK.indexOf(b.day))
    .map((p) => `• ${DAY_AR[p.day]} الساعة ${p.time}`);
}

/** Booked with "Pay later" before a card payment: where she pays by card. */
export const cardLink = (notes: string | null | undefined): string | null =>
  notes?.match(/\[card_link (https:\/\/kloversegy\.com\/[^\]\s]+)\]/)?.[1] ?? null;

/** How to pay, in her message: InstaPay in Egypt, bank transfer elsewhere, and the receipt page. */
export function payLines(e: Pick<PayLaterEnrollment, "id" | "currency" | "admin_notes">): string[] {
  const card = CLASS_CARD_PAYMENT ? cardLink(e.admin_notes) : null;
  if (card) return ["ادفع بالكارت من هنا:", card];
  if (e.currency && e.currency !== "EGP") return [BANK_AR, `بعد التحويل ارفع الإيصال هنا: ${SITE}/pay/${e.id}`];
  return [
    ...(e.currency === "EGP" ? ["طريقة الدفع:", "• إنستا باي: 01126762062"] : []),
    `بعد الدفع ارفع الإيصال هنا: ${SITE}/pay/${e.id}`,
  ];
}

/**
 * A private package is one class a week (4 a month). Each extra weekly day adds
 * 4 classes a month at the same price per class (Re, 22 Dec 2026).
 */
export function extraDaysQuote(
  e: Pick<PayLaterEnrollment, "duration" | "preferred_time" | "preferred_day">,
  baseAmount: number,
) {
  const baseClasses = 4 * e.duration;
  const extraDays = Math.max(0, dayLines(e.preferred_time, e.preferred_day).length - 1);
  const extraClasses = extraDays * baseClasses;
  const perClass = baseAmount / baseClasses;
  const extraAmount = Math.round(extraClasses * perClass);
  return {
    base_amount: baseAmount, base_classes: baseClasses, extra_days: extraDays,
    extra_classes: extraClasses, per_class: perClass, extra_amount: extraAmount,
    classes: baseClasses + extraClasses, total: baseAmount + extraAmount,
  };
}
export type Quote = ReturnType<typeof extraDaysQuote>;

/** Puts the extra days on an unpaid EGP private enrollment, and returns the breakdown. */
export async function applyExtraDays(supabase: Db, e: PayLaterEnrollment): Promise<Quote | null> {
  // Other languages are priced in full when booked (coursePrivate.ts).
  if ((e.course_language ?? "korean") !== "korean") return null;
  if (e.plan_type !== "private" || e.currency !== "EGP" || cardLink(e.admin_notes)) return null;
  const { data: price } = await supabase.from("egp_prices")
    .select("amount_egp").eq("plan_type", "private").eq("duration", e.duration).maybeSingle();
  if (!price) return null;
  const quote = extraDaysQuote(e, Number(price.amount_egp));
  // Only from the untouched package price: never over a figure changed by hand.
  if (quote.extra_days > 0 && e.classes_included === quote.base_classes && Number(e.amount) === quote.base_amount) {
    const { error } = await supabase.from("enrollments").update({
      amount: quote.total,
      classes_included: quote.classes,
      sessions_total: quote.classes,
      sessions_remaining: quote.classes,
      unit_price: quote.per_class,
    }).eq("id", e.id).eq("approval_status", "PENDING_PAYMENT");
    if (error) throw error;
    e.amount = quote.total;
    e.classes_included = quote.classes;
  }
  return Number(e.amount) === quote.total ? quote : null;
}

/** The app and where everything is, in every booking and confirmation message. */
const APP_LINES = [
  "📱 حمّل تطبيق Klovers على الموبايل من kloversegy.com:",
  "• أندرويد (Chrome): القائمة ⋮ ثم «تثبيت التطبيق»",
  "• آيفون (Safari): زر المشاركة ثم «إضافة إلى الشاشة الرئيسية»",
];
const dayLabel = (at: Date, timeZone: string | null, locale: string) =>
  new Intl.DateTimeFormat(locale, { timeZone: timeZone || "Africa/Cairo", weekday: "long", day: "numeric", month: "long" }).format(at);

export function payLaterText(
  name: string,
  e: PayLaterEnrollment,
  quote: Quote | null = null,
  extra: { meetingUrl?: string | null; firstClass?: Date | null } = {},
): string {
  // Re already confirmed a time that came as a suggestion.
  const confirmed = !!e.admin_notes?.includes("[suggestion ");
  const months = e.duration === 1 ? "شهر واحد" : e.duration === 2 ? "شهران" : `${e.duration} أشهر`;
  const days = dayLines(e.preferred_time, e.preferred_day);
  const zone = e.timezone ? ` (بتوقيت ${e.timezone.split("/").pop()?.replace(/_/g, " ")})` : "";
  if (inEnglish(e)) {
    return [
      `Hi ${name.trim().split(/\s+/)[0]} 🌸`,
      `Your private ${COURSE_EN[e.course_language ?? ""] ?? ""} classes are booked.`,
      "",
      `📦 ${e.classes_included} private classes, 1 hour each`,
      `💰 Price: ${e.amount} ${e.currency ?? ""}`,
      `\n🗓 Your times (${e.timezone ?? ""}):\n${dayLinesEn(e.preferred_time).join("\n")}`,
      ...(extra.firstClass ? [`First class: ${dayLabel(extra.firstClass, e.timezone, "en-GB")}`] : []),
      "",
      extra.meetingUrl ? `🎥 Class link (Google Meet), the same every week:\n${extra.meetingUrl}` : "🎥 Your class link will be sent here before the first class.",
      "",
      ...(confirmed ? [] : ["Your teacher will confirm the times here."]),
      ...(e.currency === "EGP"
        ? ["Pay by InstaPay to 01126762062, then upload the receipt:", `${SITE}/pay/${e.id}`]
        : [BANK_EN, "After the transfer, upload the receipt:", `${SITE}/pay/${e.id}`]),
      "",
      `📊 Your dashboard:\n${SITE}/dashboard`,
    ].join("\n");
  }
  return [
    `أهلاً ${name.trim().split(/\s+/)[0]} 🌸`,
    `تم تسجيل حجزك للحصص الخاصة${courseTag(e)}.`,
    "",
    ...(quote && quote.extra_days > 0
      ? [
        `📦 الباقة (${months}، يوم في الأسبوع): ${quote.base_classes} حصص = ${quote.base_amount} EGP`,
        `➕ أيام إضافية في الأسبوع: ${quote.extra_days}، أي ${quote.extra_classes} حصة × ${+quote.per_class.toFixed(2)} = ${quote.extra_amount} EGP`,
        `💰 المطلوب: ${quote.total} EGP مقابل ${quote.classes} حصة، مدة الحصة ساعة`,
      ]
      : [
        `📦 الباقة: ${e.classes_included} حصص خاصة، ${months}، مدة الحصة ساعة`,
        `💰 السعر: ${e.amount} ${e.currency ?? ""}`.trim(),
      ]),
    days.length ? `\n🗓 المواعيد التي اخترتها${zone}:\n${days.join("\n")}` : "",
    ...(extra.firstClass ? [`أول حصة: ${dayLabel(extra.firstClass, e.timezone, "ar-EG-u-nu-latn")}`] : []),
    "",
    extra.meetingUrl
      ? `🎥 رابط الحصة (Google Meet)، نفس الرابط كل أسبوع:\n${extra.meetingUrl}`
      : "🎥 رابط الحصة سيصلك هنا قبل أول حصة.",
    "",
    ...(confirmed ? [] : ["سيؤكد المعلّم المواعيد هنا."]),
    ...payLines(e).map((l, i) => (i === 0 ? `💳 ${l}` : l)),
    "",
    `📊 لوحتك (الباقة والدفع والمواعيد):\n${SITE}/dashboard`,
    "",
    ...APP_LINES,
  ].join("\n").replace(/\n{3,}/g, "\n\n");
}

export async function mark(supabase: Db, e: PayLaterEnrollment, tag: string): Promise<void> {
  const notes = [e.admin_notes, `${tag} ${new Date().toISOString()}]`].filter(Boolean).join("\n");
  const { error } = await supabase.from("enrollments").update({ admin_notes: notes }).eq("id", e.id);
  if (error) console.error("pay_later mark failed", error);
  else e.admin_notes = notes;
}

/** Her My students row, created if this is her first private booking. */
async function ensureStudent(supabase: Db, e: PayLaterEnrollment): Promise<{ id: string; full_name: string }> {
  const { data: mine } = await supabase.from("teacher_students")
    .select("id, full_name").eq("user_id", e.user_id).maybeSingle();
  if (mine) return mine;

  const { data: profile } = await supabase.from("profiles")
    .select("name, email, track").eq("user_id", e.user_id).maybeSingle();
  const email = profile?.email?.trim().toLowerCase() || null;
  if (email) {
    const { data: byEmail } = await supabase.from("teacher_students")
      .select("id, full_name, user_id").eq("email", email).maybeSingle();
    if (byEmail && !byEmail.user_id) {
      await supabase.from("teacher_students").update({ user_id: e.user_id }).eq("id", byEmail.id);
      return byEmail;
    }
  }
  const { data: created, error } = await supabase.from("teacher_students").insert({
    full_name: profile?.name?.trim() || email?.split("@")[0] || "Student",
    subject: COURSE_AR[e.course_language ?? ""] ? e.course_language : profile?.track === "english" ? "english" : "korean",
    status: "active",
    user_id: e.user_id,
    currency: /^[A-Z]{3}$/.test(e.currency ?? "") ? e.currency : null,
    note: "Private booking from the website (pay later)",
  }).select("id, full_name").single();
  if (error) throw error;
  return created;
}

/** Her Telegram link row. An admin testing on her own account is linked to the admin chat. */
async function ensureLink(
  supabase: Db,
  adminChatId: string,
  studentId: string,
  userId: string,
): Promise<{ link_code: string; chat_id: number | null }> {
  const { data: existing } = await supabase.from("telegram_links")
    .select("id, link_code, chat_id").eq("teacher_student_id", studentId).maybeSingle();
  if (existing?.chat_id) return existing;

  const { data: byUser } = await supabase.from("telegram_links")
    .select("chat_id").eq("user_id", userId).maybeSingle();
  let chat: number | null = byUser?.chat_id ? Number(byUser.chat_id) : null;
  if (!chat) {
    const { data: role } = await supabase.from("user_roles")
      .select("role").eq("user_id", userId).eq("role", "admin").maybeSingle();
    if (role) chat = Number(adminChatId);
  }
  const patch = chat ? { chat_id: chat, linked_at: new Date().toISOString() } : {};
  const query = existing
    ? supabase.from("telegram_links").update(patch).eq("id", existing.id)
    : supabase.from("telegram_links").insert({ teacher_student_id: studentId, ...patch });
  const { data, error } = await query.select("link_code, chat_id").single();
  if (error) throw error;
  return data;
}

export type PayLaterResult =
  | { status: "sent" | "already_sent"; group: string | null; invite_link: string | null }
  | { status: "link_telegram"; url: string }
  | { status: "no_group" };

/** Her own Telegram group: the one she has, or the next FREE one. */
async function ensureGroup(
  supabase: Db,
  studentId: string,
  linkChat: number,
  env: { url: string; serviceKey: string },
): Promise<{ id: number; title: string | null; invite: string | null } | null> {
  const res = await fetch(`${env.url}/functions/v1/telegram-private-group`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.serviceKey}` },
    body: JSON.stringify({ action: "assign", teacher_student_id: studentId, auto: true }),
  });
  const assigned = await res.json().catch(() => ({}));
  const title: string | null = assigned.group ?? null;
  let id: number | null = null;
  if (assigned.status === "has_group") {
    id = Number(assigned.chat_id) < 0 ? Number(assigned.chat_id) : linkChat < 0 ? linkChat : null;
  } else if (title) {
    const { data: chats } = await supabase.from("telegram_chats")
      .select("chat_id").eq("title", title).lt("chat_id", 0).limit(1);
    id = chats?.[0] ? Number(chats[0].chat_id) : null;
  }
  if (id === null) {
    console.error("no private group", res.status, assigned);
    return null;
  }
  return { id, title, invite: assigned.invite_link ?? null };
}

export async function runPayLater(
  supabase: Db,
  e: PayLaterEnrollment,
  env: { url: string; serviceKey: string },
): Promise<PayLaterResult> {
  const cfg = await getTelegramConfig(supabase);
  const quote = await applyExtraDays(supabase, e);
  if (!e.admin_notes?.includes(REQUESTED)) {
    await mark(supabase, e, REQUESTED);
    const student = await ensureStudent(supabase, e);
    await sendText(cfg.bot_token, cfg.admin_chat_id,
      `🕓 ${student.full_name} اختار "الدفع لاحقاً"${courseTag(e)}: ${e.classes_included} حصص، ${e.amount} ${e.currency ?? ""}. المواعيد: ${e.preferred_time ?? "-"}${focusLine(e)}`);
  }
  const student = await ensureStudent(supabase, e);
  // Her times are hers from now, before Telegram and before the payment.
  if (!e.admin_notes?.includes(heldMark(e))) {
    try {
      const { problems } = await bookPackage(supabase, e, student.id, false);
      if (problems.length) await sendText(cfg.bot_token, cfg.admin_chat_id, `⚠️ حجز ${student.full_name}:\n${problems.join("\n")}`);
      await mark(supabase, e, heldMark(e).slice(0, -1) + "] [held_at");
    } catch (err) {
      console.error("booking not held", err);
      await sendText(cfg.bot_token, cfg.admin_chat_id, `⚠️ ميعاد ${student.full_name} ما اتحجزش على الموقع. لسه محتاج يتسجل من My students.`);
    }
  }
  const link = await ensureLink(supabase, cfg.admin_chat_id, student.id, e.user_id);
  if (e.admin_notes?.includes(`${SENT} amount=${e.amount} `)) return { status: "already_sent", group: null, invite_link: null };
  if (!link.chat_id) return { status: "link_telegram", url: `https://t.me/${BOT}?start=${link.link_code}` };

  const group = await ensureGroup(supabase, student.id, Number(link.chat_id), env);
  if (!group) return { status: "no_group" };
  const { id: groupId, title } = group;

  const { data: room, error: roomError } = await supabase.from("teacher_students")
    .select("meeting_url").eq("id", student.id).maybeSingle();
  if (roomError) console.error("class link lookup failed", roomError);
  const sent = await sendText(cfg.bot_token, groupId, payLaterText(student.full_name, e, quote, {
    meetingUrl: room?.meeting_url ?? null, firstClass: firstPicked(e),
  }));
  if (!sent.ok) return { status: "no_group" };
  await mark(supabase, e, `${SENT} amount=${e.amount}`);
  await startProfileAsk(supabase, cfg.bot_token, { studentId: student.id });
  return { status: "sent", group: title, invite_link: group.invite };
}

/** After she presses Start: finish a "pay later" that was waiting for Telegram. */
export async function finishPayLater(
  supabase: Db,
  studentId: string,
  env: { url: string; serviceKey: string },
): Promise<void> {
  const { data: student } = await supabase.from("teacher_students")
    .select("user_id").eq("id", studentId).maybeSingle();
  if (!student?.user_id) return;
  const { data: rows } = await supabase.from("enrollments")
    .select(ENROLLMENT_COLUMNS)
    .eq("user_id", student.user_id).eq("plan_type", "private")
    .eq("approval_status", "PENDING_PAYMENT").is("deleted_at", null)
    .like("admin_notes", "%pay_later requested%")
    .order("created_at", { ascending: false }).limit(1);
  if (rows?.[0]) await runPayLater(supabase, rows[0], env);

  // Paid before linking Telegram: the confirmation is still waiting for her.
  const { data: paid } = await supabase.from("enrollments")
    .select(`${ENROLLMENT_COLUMNS}, level`)
    .eq("user_id", student.user_id).eq("plan_type", "private")
    .eq("approval_status", "APPROVED").eq("payment_status", "PAID").is("deleted_at", null)
    .like("admin_notes", "%confirm_admin%")
    .order("created_at", { ascending: false }).limit(1);
  if (paid?.[0]) await runConfirmed(supabase, paid[0], env);
}

/** The bot link for a signed-in student (private, or seated in a group) whose Telegram is not connected yet. */
export async function telegramConnectUrl(supabase: Db, userId: string): Promise<string | null> {
  const { data: student } = await supabase.from("teacher_students")
    .select("id").eq("user_id", userId).limit(1).maybeSingle();
  if (!student) {
    const { data: seat } = await supabase.from("pkg_group_members")
      .select("group_id").eq("user_id", userId).eq("member_status", "active").limit(1).maybeSingle();
    if (!seat) return null;
    const { data: mine } = await supabase.from("telegram_links")
      .select("link_code, chat_id").eq("user_id", userId).limit(1).maybeSingle();
    if (mine) return mine.chat_id ? null : `https://t.me/${BOT}?start=${mine.link_code}`;
    const { data: made, error } = await supabase.from("telegram_links")
      .insert({ user_id: userId }).select("link_code").single();
    if (error) throw error;
    return `https://t.me/${BOT}?start=${made.link_code}`;
  }
  const cfg = await getTelegramConfig(supabase);
  const link = await ensureLink(supabase, cfg.admin_chat_id, student.id, userId);
  return link.chat_id ? null : `https://t.me/${BOT}?start=${link.link_code}`;
}

/** Tells Re on Telegram that a receipt is waiting for her confirmation. Once. */
export async function alertReceipt(supabase: Db, e: PayLaterEnrollment): Promise<{ status: string }> {
  if (e.admin_notes?.includes("[receipt_alert")) return { status: "already_sent" };
  const cfg = await getTelegramConfig(supabase);
  const { data: p } = await supabase.from("profiles").select("name").eq("user_id", e.user_id).maybeSingle();
  const res = await sendText(cfg.bot_token, cfg.admin_chat_id,
    `🧾 ${p?.name ?? "طالب"} رفع إيصال الدفع: ${e.amount} ${e.currency ?? "EGP"}${focusLine(e)}\n` +
    `راجعيه وأكدي من هنا:\n${SITE}/admin`);
  if (res.ok) await mark(supabase, e, "[receipt_alert");
  return { status: res.ok ? "sent" : "failed" };
}

const KL = "Asia/Kuala_Lumpur";

function wallClock(at: Date, timeZone: string) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
    timeZone, hourCycle: "h23", weekday: "long", year: "numeric", month: "2-digit",
    day: "2-digit", hour: "2-digit", minute: "2-digit",
  }).formatToParts(at).map((p) => [p.type, p.value]));
  return {
    weekday: WEEK.indexOf(parts.weekday.toLowerCase()),
    time: `${parts.hour}:${parts.minute}`,
    asUtc: Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute),
  };
}

/** Her weekly picks ("Sunday 22:30, ...", in her time zone) as weekday + time in Kuala Lumpur (or \`target\`). */
/** One day a week is stored as "18:00" with the day beside it. */
export const weeklyTimes = (e: { preferred_time: string | null; preferred_day?: string | null }) =>
  e.preferred_time && e.preferred_day && /^\s*\d{1,2}:\d{2}/.test(e.preferred_time)
    ? `${e.preferred_day} ${e.preferred_time.trim()}`
    : e.preferred_time;

export function weeklySlots(preferredTime: string | null, timeZone: string | null, now = new Date(), target = KL) {
  const zone = timeZone || "Africa/Cairo";
  return [...(preferredTime ?? "").matchAll(/([A-Za-z]+)\s+(\d{1,2}):(\d{2})/g)].flatMap((m) => {
    const day = WEEK.indexOf(m[1].toLowerCase());
    if (day < 0) return [];
    const local = new Date(wallClock(now, zone).asUtc);
    local.setUTCDate(local.getUTCDate() + ((day - local.getUTCDay() + 7) % 7));
    local.setUTCHours(+m[2], +m[3], 0, 0);
    const offset = wallClock(local, zone).asUtc - local.getTime();
    const kl = wallClock(new Date(local.getTime() - offset), target);
    return [{ weekday: kl.weekday, start_time: kl.time }];
  });
}

export function confirmedText(
  name: string,
  e: PayLaterEnrollment,
  extra: { meetingUrl: string | null; hasBook: boolean; firstClass?: Date | null },
): string {
  const days = dayLines(e.preferred_time, e.preferred_day);
  const zone = e.timezone ? ` (بتوقيت ${e.timezone.split("/").pop()?.replace(/_/g, " ")})` : "";
  const firstDay = (locale: string) => extra.firstClass
    ? new Intl.DateTimeFormat(locale, { timeZone: e.timezone || "Africa/Cairo", weekday: "long", day: "numeric", month: "long" }).format(extra.firstClass)
    : null;
  if (inEnglish(e)) {
    return [
      `Payment confirmed, ${name.trim().split(/\s+/)[0]} ✅`,
      `📦 ${e.classes_included} private classes, ${e.amount} ${e.currency ?? ""}, 1 hour each`,
      "",
      `🗓 Your weekly times (${e.timezone ?? ""}):`,
      ...dayLinesEn(e.preferred_time),
      ...(extra.firstClass ? [`First class: ${firstDay("en-GB")}`] : []),
      "",
      extra.meetingUrl ? `🎥 Class link (Google Meet):\n${extra.meetingUrl}` : "🎥 Your class link will be sent here before the first class.",
      "",
      `📊 Your dashboard:\n${SITE}/dashboard`,
    ].join("\n");
  }
  return [
    `تم تأكيد دفعك يا ${name.trim().split(/\s+/)[0]} ✅`,
    `📦 ${e.classes_included} حصة خاصة، ${e.amount} ${e.currency ?? ""}، مدة الحصة ساعة`,
    ...(days.length ? ["", `🗓 مواعيدك كل أسبوع${zone}:`, ...days] : []),
    ...(extra.firstClass ? [`أول حصة: ${firstDay("ar-EG-u-nu-latn")}`] : []),
    "",
    extra.meetingUrl
      ? `🎥 رابط الحصة (Google Meet):\n${extra.meetingUrl}`
      : "🎥 رابط الحصة سيصلك هنا قبل أول حصة.",
    "",
    `📊 لوحتك (الباقة والدفع والمواعيد):\n${SITE}/dashboard`,
    ...(extra.hasBook ? ["📚 كتبك جاهزة للتحميل من نفس الصفحة."] : []),
    "",
    ...APP_LINES,
  ].join("\n");
}

export const plusDays = (date: string, days: number) => {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

/**
 * The day each weekly class starts. Bookings made from the calendar carry the
 * dates she picked ("[start 2026-12-30,...]", Kuala Lumpur dates, same order as
 * preferred_time). With no date, or one already past, it is two days from now,
 * the same notice the booking calendar gives.
 */
export function classStarts(notes: string | null, count: number, today: string): string[] {
  const picked = notes?.match(/\[start ([\d,-]+)\]/)?.[1].split(",") ?? [];
  return Array.from({ length: count }, (_, i) =>
    picked[i] && picked[i] >= today ? picked[i] : plusDays(today, 2));
}

/** Her first class when she (or Re) picked a date; null when only weekdays are known. */
export function firstPicked(e: { admin_notes: string | null; preferred_time: string | null; preferred_day?: string | null; timezone: string | null }): Date | null {
  if (!e.admin_notes?.includes("[start ")) return null;
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo" }).format(new Date());
  const slots = weeklySlots(weeklyTimes(e), e.timezone);
  const starts = classStarts(e.admin_notes, slots.length, today);
  return slots.map((s, i) => firstClassAt(s, starts[i])).sort((a, b) => a.getTime() - b.getTime())[0] ?? null;
}

export interface BookedClass { weekday: number; start_time: string; effective_to: string | null; note: string | null }

/**
 * Where a new package's weekly class starts when she already has classes at
 * that time. Ended ones do not count; a running one is followed by the new
 * package (a renewal). Null: nothing to add (this booking's own class is there,
 * or an open-ended one covers it).
 */
export function startAfter(have: BookedClass[], slot: { weekday: number; start_time: string }, from: string, tag: string): string | null {
  const same = have.filter((c) => c.weekday === slot.weekday && c.start_time.startsWith(slot.start_time));
  if (same.some((c) => c.note === tag || c.effective_to === null)) return null;
  const last = same.map((c) => c.effective_to!).sort().pop();
  return last && last >= from ? plusDays(last, 1) : from;
}

/** The first class of a weekly slot on or after `from`, as an instant. */
export function firstClassAt(slot: { weekday: number; start_time: string }, from: string): Date {
  const ahead = (slot.weekday - new Date(`${from}T00:00:00Z`).getUTCDay() + 7) % 7;
  return new Date(`${plusDays(from, ahead)}T${slot.start_time.slice(0, 5)}:00+08:00`);
}

/**
 * Puts the classes on Re's Google Calendar right away through her Apps Script
 * web app, which also makes the Meet link. Returns that link, or null. Not set
 * up (no app_settings row) or failing: the scheduled task adds them later.
 */
async function addToCalendar(
  supabase: Db,
  enrollmentId: string,
  studentId: string,
): Promise<{ ok: boolean; meetingUrl: string | null }> {
  const { data: setting } = await supabase.from("app_settings")
    .select("value").eq("key", "calendar_script_url").maybeSingle();
  if (!setting?.value) return { ok: true, meetingUrl: null };
  try {
    const { data: job, error } = await supabase.from("calendar_jobs")
      .insert({ enrollment_id: enrollmentId, student_id: studentId }).select("nonce").single();
    if (error) throw error;
    const res = await fetch(setting.value, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nonce: job.nonce }),
      signal: AbortSignal.timeout(30_000),
    });
    const body = await res.json();
    if (body.error) throw new Error(body.error);
    return { ok: true, meetingUrl: body.meeting_url ?? null };
  } catch (err) {
    console.error("calendar script failed", err);
    return { ok: false, meetingUrl: null };
  }
}

/** "[held Friday 16:00 2026-12-25]": the times already booked for this enrollment. */
export const heldMark = (e: { admin_notes: string | null; preferred_time: string | null; preferred_day?: string | null }) =>
  `[held ${weeklyTimes(e) ?? "-"} ${e.admin_notes?.match(/\[start ([\d,-]+)\]/)?.[1] ?? "-"}]`;

/**
 * Her package, weekly times (which close them on the site calendar), Google
 * Calendar events and class link. Runs when she books, still unpaid, and again
 * when the payment is confirmed (Re, 23 Dec 2026: the time is hers from the
 * booking; she may attend before paying). Safe to run twice.
 */
export async function bookPackage(
  supabase: Db,
  e: PayLaterEnrollment,
  studentId: string,
  paid: boolean,
): Promise<{ problems: string[]; firstClass: Date | null; meetingUrl: string | null }> {
  const problems: string[] = [];
  const tag = `enrollment:${e.id}`;
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo" }).format(new Date());
  const slots = weeklySlots(weeklyTimes(e), e.timezone);

  if (!paid) {
    // One unpaid booking at a time: a newer one for the same language replaces it.
    const { data: others, error: othersError } = await supabase.from("student_bundles")
      .select("id, note").eq("student_id", studentId).eq("status", "active")
      .is("paid_on", null).is("pay_closed_at", null).like("note", "enrollment:%").neq("note", tag);
    if (othersError) throw othersError;
    for (const o of others ?? []) {
      const { data: old, error } = await supabase.from("enrollments").select("course_language, approval_status")
        .eq("id", o.note.slice("enrollment:".length)).maybeSingle();
      if (error) throw error;
      if (old && (old.approval_status !== "PENDING_PAYMENT" || (old.course_language ?? "korean") !== (e.course_language ?? "korean"))) continue;
      const { error: releaseError } = await supabase.rpc("fn_release_unpaid_booking", { _bundle: o.id, _reason: "Replaced by a newer booking" });
      if (releaseError) throw releaseError;
    }
  }

  const { data: all, error: haveError } = await supabase.from("teacher_student_classes")
    .select("id, student_id, weekday, start_time, effective_from, effective_to, note")
    .or(`student_id.eq.${studentId},effective_to.is.null,effective_to.gte.${today}`);
  if (haveError) throw haveError;
  let have = (all ?? []).filter((c: { student_id: string }) => c.student_id === studentId);
  let own = have.filter((c: BookedClass) => c.note === tag);
  const held = !!e.admin_notes?.includes(heldMark(e));
  if (!paid && !held && own.length) {
    // She changed her times before paying: the old ones are free again.
    const ids = own.map((c: { id: string }) => c.id);
    const { error: sessionError } = await supabase.from("student_class_sessions").delete()
      .in("class_id", ids).eq("outcome", "scheduled").gt("session_date", today);
    if (sessionError) throw sessionError;
    const { error } = await supabase.from("teacher_student_classes").delete().in("id", ids);
    if (error) throw error;
    have = have.filter((c: { id: string }) => !ids.includes(c.id));
    own = [];
  }

  // Booked already: keep what is there, also a time Re moved by hand since.
  const booked = own.length > 0 && own.length >= slots.length;
  const picked = classStarts(e.admin_notes, slots.length, today);
  const added = slots.map((s, i) => booked ? null : startAfter(have, s, picked[i], tag));
  const starts: string[] = booked
    ? own.map((c: { effective_from: string }) => c.effective_from)
    : added.map((s, i) => s ?? picked[i]);
  const firstClass = (booked ? own as { weekday: number; start_time: string }[] : slots)
    .map((s, i) => firstClassAt(s, starts[i]))
    .filter((d) => d.getTime() > Date.now())
    .sort((a, b) => a.getTime() - b.getTime())[0] ?? null;
  const started = booked && starts.some((s, i) => firstClassAt(own[i], s).getTime() <= Date.now());

  const { error: bundleError } = await supabase.rpc("upsert_booking_bundle", {
    _student: studentId,
    _enrollment: e.id,
    _label: `حصص خاصة${courseTag(e)} (${e.duration === 1 ? "شهر" : `${e.duration} أشهر`})`,
    _classes: e.classes_included,
    _price: e.amount,
    _currency: e.currency || "EGP",
    _start: [...starts].sort()[0] ?? today,
    _paid: paid,
  });
  if (bundleError) throw bundleError;

  for (const [i, slot] of slots.entries()) {
    if (!added[i]) continue;
    const label = `${WEEK[slot.weekday]} ${slot.start_time}`;
    const taken = (all ?? []).some((c: BookedClass & { student_id: string; effective_from: string | null }) =>
      c.student_id !== studentId && c.weekday === slot.weekday && c.start_time.startsWith(slot.start_time) &&
      (!c.effective_to || c.effective_to >= starts[i]) &&
      (!c.effective_from || c.effective_from <= plusDays(starts[i], 28 * e.duration - 1)));
    if (taken) {
      problems.push(`${label} لم يتحجز: الميعاد مع طالب تاني`);
      continue;
    }
    const { error } = await supabase.from("teacher_student_classes").insert({
      student_id: studentId, ...slot, duration_minutes: 60, timezone: KL,
      effective_from: starts[i], effective_to: plusDays(starts[i], 28 * e.duration - 1), note: tag,
    });
    if (error) problems.push(`${label} لم يتحجز: ${error.message}`);
  }
  // Puts the lessons on the list now, not at the nightly run.
  const { error: sessionsError } = await supabase.rpc("fn_generate_scheduled_sessions");
  if (sessionsError) console.error("lessons not generated yet", sessionsError);

  const { data: row, error: rowError } = await supabase.from("teacher_students")
    .select("meeting_url").eq("id", studentId).maybeSingle();
  if (rowError) console.error("class link lookup failed", rowError);
  let meetingUrl: string | null = row?.meeting_url ?? null;
  const adding = addToCalendar(supabase, e.id, studentId);
  if (!paid && meetingUrl) {
    // She has her link already: do not keep her waiting for the calendar.
    // The confirmation adds whatever is missing.
    // deno-lint-ignore no-explicit-any
    (globalThis as any).EdgeRuntime?.waitUntil?.(adding);
    return { problems, firstClass: started ? null : firstClass, meetingUrl };
  }
  const calendar = await adding;
  if (!calendar.ok) problems.push("المواعيد ما اتضافتش في التقويم فوراً، المهمة المجدولة هتضيفها");
  if (!meetingUrl && calendar.meetingUrl) {
    meetingUrl = calendar.meetingUrl;
    await supabase.from("teacher_students").update({ meeting_url: meetingUrl }).eq("id", studentId);
  }
  if (!meetingUrl) {
    // Her own room from the pool; nothing for Re to add by hand.
    const { data: room, error } = await supabase.rpc("fn_assign_private_room", { _student: studentId });
    if (error) console.error("private room assign failed", error);
    meetingUrl = room ?? null;
  }
  if (!meetingUrl) problems.push("مفيش رابط Meet للطالب: ضيفيه من My students");
  return { problems, firstClass: started ? null : firstClass, meetingUrl };
}

const LEVEL_BOOK: Record<string, string> = { hangul: "hangul-a0", level_1: "book-1" };

/**
 * After the payment is confirmed: her package is marked paid, her times stay
 * booked, her level book is assigned and the confirmation goes to Telegram.
 * Safe to run twice.
 */
export async function runConfirmed(
  supabase: Db,
  e: PayLaterEnrollment & { level?: string | null },
  env: { url: string; serviceKey: string },
): Promise<{ status: "sent" | "already_sent" | "saved"; problems: string[] }> {
  if (e.admin_notes?.includes("[confirm_sent")) return { status: "already_sent", problems: [] };
  const cfg = await getTelegramConfig(supabase);
  const student = await ensureStudent(supabase, e);
  const { problems, firstClass, meetingUrl } = await bookPackage(supabase, e, student.id, true);

  const { data: books } = await supabase.from("book_assignments").select("book_id").eq("user_id", e.user_id).limit(1);
  let hasBook = (books?.length ?? 0) > 0;
  const bookId = LEVEL_BOOK[e.level ?? ""];
  if (bookId) {
    const { error } = await supabase.from("book_assignments").upsert({
      user_id: e.user_id, book_id: bookId, enrollment_id: e.id,
      available_from: new Date().toISOString(), assigned_by: "auto:private-paid",
    }, { onConflict: "user_id,book_id", ignoreDuplicates: true });
    if (!error) hasBook = true;
  } else if (!hasBook && (e.course_language ?? "korean") === "korean") {
    problems.push(`مفيش كتاب جاهز لمستوى ${e.level ?? "-"}`);
  }

  const link = await ensureLink(supabase, cfg.admin_chat_id, student.id, e.user_id);
  let sent = false;
  if (link.chat_id) {
    const group = await ensureGroup(supabase, student.id, Number(link.chat_id), env);
    const text = confirmedText(student.full_name, e, { meetingUrl, hasBook, firstClass });
    const targets = new Set([Number(link.chat_id), ...(group ? [group.id] : [])]);
    for (const chat of targets) sent = (await sendText(cfg.bot_token, chat, text)).ok || sent;
  } else {
    problems.push("الطالب لسه ما ربطش تيليجرام، فالتأكيد ما وصلوش");
  }
  // Re hears once, even while the student's Telegram is still unconnected.
  if (!e.admin_notes?.includes("[confirm_admin")) {
    await sendText(cfg.bot_token, cfg.admin_chat_id,
      `✅ ${student.full_name}: الباقة والمواعيد اتسجلوا (${e.preferred_time ?? "-"})${focusLine(e)}` +
      (problems.length ? `\n⚠️ ${problems.join("\n⚠️ ")}` : ""));
    await mark(supabase, e, "[confirm_admin");
  }
  if (sent) {
    await mark(supabase, e, "[confirm_sent");
    if (meetingUrl) {
      await supabase.from("enrollments")
        .update({ class_link_sent_at: new Date().toISOString() }).eq("id", e.id);
    }
  }
  return { status: sent ? "sent" : "saved", problems };
}
