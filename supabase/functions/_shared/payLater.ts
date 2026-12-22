// "Pay later" for a private booking: the student keeps her class days without
// uploading a receipt yet. She is added to My students, gets her own Telegram
// group (telegram-private-group), and the package and days she chose are sent
// into that group. If her Telegram is not linked, she gets a bot link and the
// same steps run when she presses Start (telegram-webhook).
//
// The enrollment stays unpaid. Progress is marked in enrollments.admin_notes,
// so a second click or a second /start never sends the message twice.

import { getTelegramConfig, sendText } from "./telegram.ts";

// deno-lint-ignore no-explicit-any
type Db = any;

export const REQUESTED = "[pay_later requested";
export const SENT = "[pay_later sent";
const BOT = "learnkoreanwithkloversbot";
const SITE = "https://kloversegy.com";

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
}

export const ENROLLMENT_COLUMNS =
  "id, user_id, plan_type, duration, classes_included, amount, currency, preferred_time, preferred_day, timezone, admin_notes, approval_status, payment_status";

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
  if (e.plan_type !== "private" || e.currency !== "EGP") return null;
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

export function payLaterText(name: string, e: PayLaterEnrollment, quote: Quote | null = null): string {
  const months = e.duration === 1 ? "شهر واحد" : e.duration === 2 ? "شهران" : `${e.duration} أشهر`;
  const days = dayLines(e.preferred_time, e.preferred_day);
  const zone = e.timezone ? ` (بتوقيت ${e.timezone.split("/").pop()?.replace(/_/g, " ")})` : "";
  return [
    `أهلاً ${name.trim().split(/\s+/)[0]} 🌸`,
    "تم تسجيل حجزك للحصص الخاصة.",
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
    "",
    "سيؤكد المعلّم المواعيد هنا.",
    ...(e.currency === "EGP"
      ? ["طرق الدفع:", "• إنستا باي: 01126762062", "• فودافون كاش أو فوري: 01010003084"]
      : []),
    `بعد الدفع ارفع الإيصال هنا: ${SITE}/pay/${e.id}`,
  ].join("\n").replace(/\n{3,}/g, "\n\n");
}

async function mark(supabase: Db, e: PayLaterEnrollment, tag: string): Promise<void> {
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
    subject: profile?.track === "english" ? "english" : "korean",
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
      `🕓 ${student.full_name} اختار "الدفع لاحقاً": ${e.classes_included} حصص، ${e.amount} ${e.currency ?? ""}. المواعيد: ${e.preferred_time ?? "-"}`);
  }
  const student = await ensureStudent(supabase, e);
  const link = await ensureLink(supabase, cfg.admin_chat_id, student.id, e.user_id);
  if (e.admin_notes?.includes(`${SENT} amount=${e.amount} `)) return { status: "already_sent", group: null, invite_link: null };
  if (!link.chat_id) return { status: "link_telegram", url: `https://t.me/${BOT}?start=${link.link_code}` };

  // Give her a group (or find the one she has).
  const res = await fetch(`${env.url}/functions/v1/telegram-private-group`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.serviceKey}` },
    body: JSON.stringify({ action: "assign", teacher_student_id: student.id, auto: true }),
  });
  const assigned = await res.json().catch(() => ({}));

  let groupId: number | null = null;
  let title: string | null = assigned.group ?? null;
  if (assigned.status === "has_group") {
    groupId = Number(link.chat_id) < 0 ? Number(link.chat_id) : null;
  } else if (title) {
    const { data: chats } = await supabase.from("telegram_chats")
      .select("chat_id").eq("title", title).lt("chat_id", 0).limit(1);
    groupId = chats?.[0] ? Number(chats[0].chat_id) : null;
  }
  if (groupId === null) {
    console.error("pay_later: no group", res.status, assigned);
    return { status: "no_group" };
  }

  const sent = await sendText(cfg.bot_token, groupId, payLaterText(student.full_name, e, quote));
  if (!sent.ok) return { status: "no_group" };
  await mark(supabase, e, `${SENT} amount=${e.amount}`);
  return { status: "sent", group: title, invite_link: assigned.invite_link ?? null };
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
}
