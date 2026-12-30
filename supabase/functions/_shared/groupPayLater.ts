// "Pay later" for group bookings (Re, 22 Dec 2026). The booking counts for its
// class time right away. When the class reaches its minimum (3), it gets its
// own FREE Telegram group and every waiting student is sent, privately, the
// invite link, the package, the day and how to pay. After the payment is
// confirmed she gets the same kind of confirmation as a private student.

import { sendGroupInvite } from "./groupJoin.ts";
import { startProfileAsk } from "./profileAsk.ts";
import { dayLines, mark, payLines, REQUESTED, SENT, weeklySlots } from "./payLater.ts";
import { getTelegramConfig, sendText, tg, trialBotLink } from "./telegram.ts";
import type { PayLaterEnrollment } from "./payLater.ts";

// deno-lint-ignore no-explicit-any
type Db = any;
type Env = { url: string; serviceKey: string };
export type GroupEnrollment = PayLaterEnrollment & {
  package_id: string | null; level?: string | null; created_at?: string;
};

const SITE = "https://kloversegy.com";
/** Group confirmations start with this flow; older paid bookings are left alone. */
const CONFIRM_SINCE = "2026-12-22";
const DAYS_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const DAYS_AR = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

interface Pkg { id: string; level: string; day_of_week: number; start_time: string; capacity: number | null }

const levelAr = (l: string) => (l === "hangul" ? "الهانغل" : `المستوى ${l.replace(/\D/g, "")}`);
const levelEn = (l: string) => (l === "hangul" ? "Hangul" : `Level ${l.replace(/\D/g, "")}`);
export const groupTitle = (p: Pkg) =>
  `Korean ${levelEn(p.level)} ${DAYS_EN[p.day_of_week]} ${p.start_time.slice(0, 5)}`;
const classLine = (p: Pkg) => `${levelAr(p.level)}، ${DAYS_AR[p.day_of_week]} الساعة ${p.start_time.slice(0, 5)} بتوقيت القاهرة`;
const first = (name: string) => name.trim().split(/\s+/)[0] || "";

export function groupPayText(
  name: string, e: GroupEnrollment, when: string, invite: string | null,
  room: { meetingUrl?: string | null; startDate?: string | null } = {},
): string {
  const start = room.startDate && new Date(`${room.startDate}T23:59:59Z`).getTime() > Date.now()
    ? new Intl.DateTimeFormat("ar-EG-u-nu-latn", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" })
      .format(new Date(`${room.startDate}T12:00:00Z`))
    : null;
  return [
    `أهلاً ${first(name)} 🌸`,
    "اكتملت مجموعتك ✅",
    `📚 ${when}`,
    `📦 الباقة: ${e.classes_included} حصص جماعية`,
    `💰 السعر: ${e.amount} ${e.currency ?? ""}`.trim(),
    ...(start ? [`🗓 أول حصة: ${start}`] : []),
    "",
    room.meetingUrl
      ? `🎥 رابط الحصة (Google Meet)، نفس الرابط كل أسبوع:\n${room.meetingUrl}`
      : "🎥 رابط الحصة سيصلك هنا قبل أول حصة.",
    ...(invite ? ["", `ادخل جروب المجموعة من هنا (الرابط يعمل مرة واحدة):\n${invite}`] : ["", "سنرسل لك رابط الجروب قريباً."]),
    "",
    ...payLines(e),
    "",
    `📊 لوحتك:\n${SITE}/dashboard`,
  ].join("\n");
}

export function groupWaitingText(name: string, when: string, missing: number): string {
  return [
    `أهلاً ${first(name)} 🌸`,
    "تم تسجيل حجزك في المجموعة.",
    ...(when ? [`📚 ${when}`] : []),
    missing > 0
      ? `ننتظر ${missing === 1 ? "طالباً واحداً" : missing === 2 ? "طالبين" : `${missing} طلاب`} لتبدأ المجموعة، وسنرسل لك رابط الجروب وتفاصيل الدفع هنا.`
      : "سيؤكد المعلّم موعد مجموعتك هنا.",
  ].join("\n");
}

async function profileName(supabase: Db, userId: string): Promise<string> {
  const { data } = await supabase.from("profiles").select("name").eq("user_id", userId).maybeSingle();
  return data?.name?.trim() || "طالب";
}

/** Her Telegram link row (by account). An admin testing is linked to the admin chat. */
async function userLink(supabase: Db, adminChatId: string, userId: string): Promise<{ link_code: string; chat_id: number | null }> {
  const { data: existing } = await supabase.from("telegram_links")
    .select("id, link_code, chat_id").eq("user_id", userId).maybeSingle();
  if (existing?.chat_id) return existing;
  const { data: role } = await supabase.from("user_roles")
    .select("role").eq("user_id", userId).eq("role", "admin").maybeSingle();
  const patch = role ? { chat_id: Number(adminChatId), linked_at: new Date().toISOString() } : {};
  if (existing && !role) return existing;
  const query = existing
    ? supabase.from("telegram_links").update(patch).eq("id", existing.id)
    : supabase.from("telegram_links").insert({ user_id: userId, ...patch });
  const { data, error } = await query.select("link_code, chat_id").single();
  if (error?.code === "23505") {
    // Two bookings at the same moment (a double tap): the other one made the row.
    const { data: made, error: madeError } = await supabase.from("telegram_links")
      .select("link_code, chat_id").eq("user_id", userId).single();
    if (madeError) throw madeError;
    return made;
  }
  if (error) throw error;
  return data;
}

async function packageOf(supabase: Db, id: string | null): Promise<Pkg | null> {
  if (!id) return null;
  const { data } = await supabase.from("schedule_packages")
    .select("id, level, day_of_week, start_time, capacity").eq("id", id).maybeSingle();
  return data ?? null;
}

/**
 * She chose a day with no class time yet (a suggested free time): open one, so
 * the next students see it first. Only for times the site itself suggests.
 */
export async function ensureClassTime(supabase: Db, e: GroupEnrollment): Promise<Pkg | null> {
  const existing = await packageOf(supabase, e.package_id);
  if (existing) return existing;
  const time = e.preferred_time?.match(/^(\d{1,2}:\d{2})$/)?.[1];
  const level = e.level === "hangul" ? "hangul" : e.level?.match(/^(?:level_|l)([1-9])$/)?.[1];
  if (!time || !e.preferred_day || !level) return null;
  const key = level === "hangul" ? level : `l${level}`;
  const slot = weeklySlots(`${e.preferred_day} ${time}`, e.timezone, new Date(), "Africa/Cairo")[0];
  if (!slot) return null;

  const { data: found } = await supabase.from("schedule_packages")
    .select("id, level, day_of_week, start_time, capacity")
    .eq("level", key).eq("day_of_week", slot.weekday).eq("start_time", slot.start_time)
    .eq("course_type", "group").eq("is_active", true).limit(1);
  let pkg: Pkg | null = found?.[0] ?? null;
  if (!pkg) {
    const { data: free } = await supabase.rpc("fn_suggest_group_slots", { p_level: e.level, p_count: 400 });
    if (!(free ?? []).some((f: { day_of_week: number; start_time: string }) =>
      f.day_of_week === slot.weekday && f.start_time === slot.start_time)) return null;
    const { data, error } = await supabase.from("schedule_packages").insert({
      level: key, day_of_week: slot.weekday, start_time: slot.start_time, duration_min: 60,
      timezone: "Africa/Cairo", capacity: 8, course_type: "group", class_language: "arabic", is_active: true,
    }).select("id, level, day_of_week, start_time, capacity").single();
    if (error) { console.error("class time insert", error); return null; }
    pkg = data;
  }
  const { error } = await supabase.from("enrollments").update({ package_id: pkg!.id }).eq("id", e.id);
  if (error) { console.error("class time link", error); return null; }
  e.package_id = pkg!.id;
  return pkg;
}

/** The site group of a class time, created on first use. */
async function siteGroup(supabase: Db, pkg: Pkg): Promise<{ id: string; min_to_run: number | null; meeting_url: string | null; start_date: string | null }> {
  const find = () => supabase.from("pkg_groups").select("id, min_to_run, meeting_url, start_date")
    .eq("package_id", pkg.id).eq("is_active", true).order("created_at").limit(1);
  const { data } = await find();
  if (data?.[0]) return data[0];
  const { error } = await supabase.from("pkg_groups").insert({
    package_id: pkg.id,
    name: `${levelEn(pkg.level)} · ${DAYS_EN[pkg.day_of_week]} ${pkg.start_time.slice(0, 5)} Cairo`,
    capacity: pkg.capacity ?? 8,
  });
  if (error) console.error("pkg_groups insert", error);
  const { data: again } = await find();
  if (!again?.[0]) throw new Error("no group for package");
  return again[0];
}

/** The Telegram group of a site group: the linked one, or the next FREE one. */
async function telegramGroup(env: Env, groupId: string, title: string): Promise<number | null> {
  const res = await fetch(`${env.url}/functions/v1/telegram-private-group`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.serviceKey}` },
    body: JSON.stringify({ action: "assign_group", pkg_group_id: groupId, title }),
  });
  const body = await res.json().catch(() => ({}));
  return body.chat_id ? Number(body.chat_id) : null;
}

async function inviteLink(token: string, chatId: number | null, name: string): Promise<string | null> {
  if (!chatId) return null;
  const r = await tg<{ invite_link: string }>(token, "createChatInviteLink", {
    chat_id: chatId, name: `Student: ${name}`.slice(0, 32), member_limit: 1,
  });
  return r.ok ? r.result.invite_link : null;
}

export type GroupResult =
  | { status: "sent" | "already_sent"; invite_link: string | null }
  | { status: "waiting"; needed: number; url: string | null }
  | { status: "link_telegram"; url: string };

/** Sends the group details to every waiting student once the class has enough. */
async function openIfReady(supabase: Db, pkg: Pkg, env: Env): Promise<{ needed: number; invites: Map<string, string | null> }> {
  const invites = new Map<string, string | null>();
  const group = await siteGroup(supabase, pkg);
  const { data: rows, error } = await supabase.rpc("group_cohort_rows", { p_package_ids: [pkg.id] });
  if (error) throw error;
  const cohort = (rows ?? []) as Array<{ user_id: string; enrollment_id: string | null; seated: boolean }>;
  const needed = Math.max(0, (group.min_to_run ?? 3) - new Set(cohort.map((c) => c.user_id)).size);
  if (needed > 0) return { needed, invites };

  // Seated before paying (Re, 23 Dec 2026): class reminders and the attendance
  // question reach them; after 2 confirmed classes Re is asked about the payment.
  const { error: seatError } = await supabase.rpc("seat_waiting_students", { _package: pkg.id });
  if (seatError) console.error("seating failed", seatError);

  const cfg = await getTelegramConfig(supabase);
  let chatId: number | null | undefined;
  for (const member of cohort.filter((c) => c.enrollment_id)) {
    const { data: e } = await supabase.from("enrollments")
      .select("id, user_id, plan_type, duration, classes_included, amount, currency, preferred_time, preferred_day, timezone, admin_notes, package_id, payment_status")
      .eq("id", member.enrollment_id).maybeSingle();
    if (!e || e.payment_status === "PAID" || !e.admin_notes?.includes(REQUESTED) || e.admin_notes.includes(SENT)) continue;
    const link = await userLink(supabase, cfg.admin_chat_id, e.user_id);
    if (!link.chat_id) continue; // sent when she presses Start
    if (chatId === undefined) chatId = await telegramGroup(env, group.id, groupTitle(pkg));
    const name = await profileName(supabase, e.user_id);
    const invite = await inviteLink(cfg.bot_token, chatId, name);
    if (!(await sendText(cfg.bot_token, link.chat_id, groupPayText(name, e, classLine(pkg), invite, { meetingUrl: group.meeting_url, startDate: group.start_date }))).ok) continue;
    invites.set(e.id, invite);
    await mark(supabase, e, `${SENT} amount=${e.amount}`);
  }
  if (invites.size) {
    await sendText(cfg.bot_token, cfg.admin_chat_id,
      `👥 ${groupTitle(pkg)}: المجموعة اكتملت، واتبعتت تفاصيل الدفع لـ ${invites.size}.` +
      (chatId ? "" : "\n⚠️ مفيش جروب تيليجرام يقدر يعمل لينك: ضيفي البوت أدمن أو اعملي جروب FREE."));
  }
  return { needed: 0, invites };
}

export async function runGroupPayLater(supabase: Db, e: GroupEnrollment, env: Env): Promise<GroupResult> {
  const cfg = await getTelegramConfig(supabase);
  const name = await profileName(supabase, e.user_id);
  const pkg = await ensureClassTime(supabase, e);
  if (!e.admin_notes?.includes(REQUESTED)) {
    await mark(supabase, e, REQUESTED);
    const days = dayLines(e.preferred_time, e.preferred_day).join(" ");
    await sendText(cfg.bot_token, cfg.admin_chat_id,
      `🕓 ${name} اختار "الدفع لاحقاً" (جروب): ${e.classes_included} حصص، ${e.amount} ${e.currency ?? ""}. ` +
      (pkg ? groupTitle(pkg) : `${days || "-"}\n⚠️ اليوم ده مش مربوط بمجموعة: حدديها من الـ Matcher.`));
  }
  if (e.admin_notes?.includes(SENT)) return { status: "already_sent", invite_link: null };
  const link = await userLink(supabase, cfg.admin_chat_id, e.user_id);
  const url = link.chat_id ? null : trialBotLink(link.link_code);

  const opened = pkg ? await openIfReady(supabase, pkg, env) : null;
  if (opened?.invites.has(e.id)) return { status: "sent", invite_link: opened.invites.get(e.id) ?? null };
  if (url) return { status: "link_telegram", url };

  const needed = opened?.needed ?? 0;
  if (!e.admin_notes?.includes("[waiting_sent")) {
    const sent = await sendText(cfg.bot_token, link.chat_id!, groupWaitingText(name, pkg ? classLine(pkg) : "", needed));
    if (sent.ok) {
      await mark(supabase, e, "[waiting_sent");
      await startProfileAsk(supabase, cfg.bot_token, { userId: e.user_id });
    }
  }
  return { status: "waiting", needed, url: null };
}

/** The date of the group's next class, today included ("الثلاثاء، 5 يناير"). */
async function nextClassDate(supabase: Db, groupId: string): Promise<string | null> {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo" }).format(new Date());
  const { data } = await supabase.from("pkg_group_sessions").select("session_date")
    .eq("group_id", groupId).gte("session_date", today).order("session_date").limit(1);
  const date = data?.[0]?.session_date;
  if (!date) return null;
  return new Intl.DateTimeFormat("ar-EG-u-nu-latn", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" })
    .format(new Date(`${date}T12:00:00Z`));
}

/** After the payment is confirmed. */
export async function runGroupConfirmed(
  supabase: Db,
  e: GroupEnrollment,
  env: Env,
): Promise<{ status: "sent" | "already_sent" | "saved" | "skipped" }> {
  if (e.admin_notes?.includes("[confirm_sent")) return { status: "already_sent" };
  if (!e.admin_notes?.includes(REQUESTED) && !((e.created_at ?? "") >= CONFIRM_SINCE)) return { status: "skipped" };
  const cfg = await getTelegramConfig(supabase);
  const name = await profileName(supabase, e.user_id);
  const pkg = await packageOf(supabase, e.package_id);
  const link = await userLink(supabase, cfg.admin_chat_id, e.user_id);

  // Her payment may be the one that completes the class.
  const needed = pkg ? (await openIfReady(supabase, pkg, env)).needed : null;
  // Re hears once that the student is not on the bot yet, as for a private one.
  if (!e.admin_notes?.includes("[confirm_admin")) {
    const told = await sendText(cfg.bot_token, cfg.admin_chat_id,
      `✅ ${name}: تم تأكيد الدفع${pkg ? ` (${classLine(pkg)})` : ""}` +
      (link.chat_id ? "" : "\n⚠️ لسه ما ربطش تيليجرام. الرابط موجود في إيميل التأكيد وفي لوحة الطالب."));
    if (told.ok) await mark(supabase, e, "[confirm_admin");
  }
  if (!link.chat_id) return { status: "saved" };

  const { data: books } = await supabase.from("book_assignments").select("book_id").eq("user_id", e.user_id).limit(1);
  const group = pkg ? await siteGroup(supabase, pkg) : null;
  // Invite her only if she has not had one with the payment details.
  let groupChat: number | null = null;
  if (group && !e.admin_notes?.includes(SENT)) {
    const { data: chats } = await supabase.from("telegram_chats")
      .select("chat_id, can_invite").eq("pkg_group_id", group.id).limit(1);
    let chatId: number | null = chats?.[0]?.can_invite ? Number(chats[0].chat_id) : null;
    // Paid straight away (Re, 29 Dec 2026): a class with a start date, or one
    // that is full enough, gets its Telegram group now, as a private student does.
    if (!chats?.[0] && (group.start_date || needed === 0)) chatId = await telegramGroup(env, group.id, groupTitle(pkg!));
    groupChat = chatId;
  }
  const nextClass = group ? await nextClassDate(supabase, group.id) : null;
  const text = [
    `تم تأكيد دفعك يا ${first(name)} ✅`,
    `📦 ${e.classes_included} حصص جماعية، ${e.amount} ${e.currency ?? ""}`,
    ...(pkg ? [`🗓 ${classLine(pkg)}`] : []),
    ...(nextClass ? [`📍 حصتك القادمة: ${nextClass}`] : []),
    "",
    group?.meeting_url
      ? `🎥 رابط الحصة (Google Meet):\n${group.meeting_url}`
      : "🎥 رابط الحصة سيصلك هنا قبل أول حصة.",
    "",
    `📊 لوحتك:\n${SITE}/dashboard`,
    ...(books?.length ? ["📚 كتابك جاهز للتحميل من نفس الصفحة."] : []),
    "",
    "📱 حمّل تطبيق Klovers على الموبايل من kloversegy.com:",
    "• أندرويد (Chrome): القائمة ⋮ ثم «تثبيت التطبيق»",
    "• آيفون (Safari): زر المشاركة ثم «إضافة إلى الشاشة الرئيسية»",
  ].join("\n");
  if (!(await sendText(cfg.bot_token, link.chat_id, text)).ok) return { status: "saved" };
  await mark(supabase, e, "[confirm_sent");
  // The group invite is its own message with a button; telegram-followups
  // reminds her once and then tells Re.
  if (groupChat) {
    if (await sendGroupInvite(cfg, link.chat_id, groupChat, name)) await mark(supabase, e, `[group_invited chat=${groupChat}`);
    else await sendText(cfg.bot_token, cfg.admin_chat_id, `⚠️ ${name}: ما قدرتش أعمل دعوة لجروب الحصة. ضيفيها بإيدك.`);
  }
  return { status: "sent" };
}

/** After a group student presses Start: send whatever was waiting for Telegram. */
export async function finishGroupPayLater(supabase: Db, userId: string, env: Env): Promise<void> {
  const { data: rows } = await supabase.from("enrollments")
    .select("id, user_id, plan_type, duration, classes_included, amount, currency, preferred_time, preferred_day, timezone, admin_notes, package_id, level, approval_status, payment_status, created_at")
    .eq("user_id", userId).eq("plan_type", "group").is("deleted_at", null)
    .or(`admin_notes.like.*pay_later requested*,and(payment_status.eq.PAID,created_at.gte.${CONFIRM_SINCE})`)
    .order("created_at", { ascending: false }).limit(1);
  const e = rows?.[0];
  if (!e) return;
  if (e.approval_status === "PENDING_PAYMENT") await runGroupPayLater(supabase, e, env);
  else if (e.approval_status === "APPROVED" && e.payment_status === "PAID") await runGroupConfirmed(supabase, e, env);
}
