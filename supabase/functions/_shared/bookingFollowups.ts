// Bookings that stopped half way (Re, 23 Dec 2026: "fix all"). Part of the
// bot's 15-minute sweep (telegram-followups). Each step is sent once, marked in
// enrollments.admin_notes, and only by day in Cairo.
//   unfinished   3 hours after booking: finish it here (Telegram, or email).
//   no_telegram  2 hours after "pay later": the bot link by email. After a day
//                Re gets the name and phone.
//   waiting      7 days in a class that has not filled: the student is offered
//                another time, and Re is told. At 38 days Re is told again,
//                a week before the booking stops counting.
// groupRooms: a started class without a Meet link gets a calendar event and a
// link through Re's calendar script.

import { mark, plusDays, weeklySlots } from "./payLater.ts";
import { firstName, sendText, type TelegramConfig, trialBotLink } from "./telegram.ts";

// deno-lint-ignore no-explicit-any
type Db = any;
type Env = { url: string; serviceKey: string };
const SITE = "https://kloversegy.com";
const HOUR = 3_600_000;

export interface Stuck {
  enrollment_id: string; user_id: string; name: string; email: string | null; phone: string | null; plan_type: string;
  course_language: string; level: string | null; package_id: string | null; class_name: string | null;
  stage: "unfinished" | "no_telegram" | "waiting"; since: string; needed: number | null;
  chat_id: number | null; link_code: string | null; admin_notes: string;
}
export type Step = "nudge_unfinished" | "nudge_telegram" | "alert_telegram" | "nudge_waiting" | "alert_waiting";

/** What this booking needs now, or null. */
export function nextStep(b: Pick<Stuck, "stage" | "since" | "needed" | "plan_type" | "admin_notes">, now = Date.now()): Step | null {
  const hours = (now - new Date(b.since).getTime()) / HOUR;
  const done = (s: Step) => b.admin_notes.includes(`[${s} `);
  if (b.stage === "unfinished") return hours >= 3 && hours < 7 * 24 && !done("nudge_unfinished") ? "nudge_unfinished" : null;
  if (b.stage === "no_telegram") {
    if (hours >= 2 && !done("nudge_telegram")) return "nudge_telegram";
    return hours >= 24 && !done("alert_telegram") ? "alert_telegram" : null;
  }
  if (b.plan_type !== "group" || !b.needed) return null;
  if (hours >= 7 * 24 && !done("nudge_waiting")) return "nudge_waiting";
  return hours >= 38 * 24 && !done("alert_waiting") ? "alert_waiting" : null;
}

const hi = (name: string) => `أهلاً ${firstName(name)} 🌸`;
/** Arabic-course students are foreigners; others booked in English say so in the notes. */
const en = (b: Pick<Stuck, "course_language" | "admin_notes">) => b.course_language === "arabic" || b.admin_notes.includes("[lang en]");
export function unfinishedText(b: Stuck): string {
  if (en(b)) return `Hi ${firstName(b.name)} 🌸\nYour booking is saved, but it is not finished yet.\n\nOpen the page below, then upload your receipt or press "Pay later" and we will keep your place:`;
  return `${hi(b.name)}\nحجزك محفوظ${b.class_name ? ` (${b.class_name})` : ""}، لكنه لم يكتمل بعد.\n\nافتح الصفحة التالية، ثم ارفع إيصال الدفع أو اضغط «ادفع لاحقاً» لنحتفظ بمقعدك:`;
}
export function waitingText(b: Stuck, other: string | null): string {
  return [
    hi(b.name),
    `ما زلنا ننتظر ${b.needed === 1 ? "طالباً واحداً" : b.needed === 2 ? "طالبين" : `${b.needed} طلاب`} لتبدأ مجموعتك (${b.class_name ?? ""}). مقعدك محفوظ.`,
    "",
    "إذا كنت لا تريد الانتظار:",
    ...(other ? [`• المجموعة الأقرب للاكتمال في مستواك: ${other}. اكتب لنا هنا وننقلك إليها.`] : ["• اكتب لنا هنا الأيام التي تناسبك وسنبحث لك عن موعد آخر."]),
    `• أو حصص خاصة في الوقت الذي تختاره:\n${SITE}/ar/enroll-now?classType=private`,
  ].join("\n");
}

async function email(env: Env, b: Stuck, subject: string, body: string, url: string, label: string): Promise<boolean> {
  if (!b.email) return false;
  const res = await fetch(`${env.url}/functions/v1/send-confirmation-email`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.serviceKey}` },
    body: JSON.stringify({ template: "admin_message", language: en(b) ? "en" : "ar", email: b.email, name: b.name, subject, body, cta_url: url, cta_label: label }),
  });
  if (!res.ok) console.error("booking follow-up email", b.enrollment_id, res.status);
  return res.ok;
}

export async function bookingFollowups(db: Db, cfg: TelegramConfig, env: Env): Promise<number> {
  const { data, error } = await db.rpc("fn_stuck_bookings");
  if (error) throw error;
  const rows = (data ?? []) as Stuck[];
  const who = (b: Stuck) => `${b.name}${b.phone ? ` (${b.phone})` : b.email ? ` (${b.email})` : ""}`;
  let n = 0;
  for (const b of rows) {
    const step = nextStep(b);
    if (!step) continue;
    let ok = false;
    if (step === "nudge_unfinished") {
      const url = `${SITE}/pay/${b.enrollment_id}`;
      const text = unfinishedText(b);
      ok = b.chat_id ? (await sendText(cfg.bot_token, b.chat_id, `${text}\n${url}`)).ok : await email(env, b, en(b) ? "Your Klovers booking is not finished yet" : "حجزك في كلوفرز لم يكتمل بعد", text, url, en(b) ? "Finish my booking" : "إكمال الحجز");
    } else if (step === "nudge_telegram") {
      ok = b.link_code
        ? await email(env, b, en(b) ? "One last step for your Klovers booking" : "خطوة أخيرة لحجزك في كلوفرز",
          en(b) ? `Hi ${firstName(b.name)} 🌸\nYour place is booked. The class link, reminders and payment details reach you on Telegram.\n\nPress the button, then press Start.` : `${hi(b.name)}\nتم حجز مقعدك${b.class_name ? ` (${b.class_name})` : ""}. رابط الحصة والتذكير وتفاصيل الدفع تصلك على تيليجرام.\n\nاضغط الزر، ثم اضغط Start.`,
          trialBotLink(b.link_code), en(b) ? "Open Telegram" : "فتح تيليجرام")
        : false;
      // Nothing to send it to: Re hears about it at the next step.
      if (!ok && (!b.email || !b.link_code)) ok = true;
    } else if (step === "alert_telegram") {
      ok = (await sendText(cfg.bot_token, cfg.admin_chat_id,
        `📵 ${who(b)} حجز ${b.class_name ?? "حصص"} ولسه ما داسش Start على البوت، فرسايل البوت مش بتوصله. كلّميه.` +
        (b.link_code ? `\nاللينك بتاعه:\n${trialBotLink(b.link_code)}` : ""))).ok;
    } else if (step === "nudge_waiting") {
      let other: string | null = null;
      if (b.level) {
        const { data: near, error: nearError } = await db.rpc("fn_fullest_class", { _level: b.level, _except: b.package_id });
        if (nearError) console.error("nearest class", nearError);
        other = near ?? null;
      }
      ok = !!b.chat_id && (await sendText(cfg.bot_token, b.chat_id, waitingText(b, other))).ok;
      if (ok) await sendText(cfg.bot_token, cfg.admin_chat_id,
        `⏳ ${who(b)} مستني من أسبوع في ${b.class_name} وناقص ${b.needed}. عرضت عليه ${other ? `ينتقل لـ ${other} أو ` : "ميعاد تاني أو "}حصص خاصة.`);
    } else {
      ok = (await sendText(cfg.bot_token, cfg.admin_chat_id,
        `⚠️ ${who(b)} مستني في ${b.class_name} من أكتر من 5 أسابيع وناقص ${b.needed}. بعد أسبوع حجزه مش هيتحسب في الـ Matcher، فكلّميه.`)).ok;
    }
    if (!ok) continue;
    await mark(db, { id: b.enrollment_id, admin_notes: b.admin_notes } as never, `[${step}`);
    n++;
  }
  return n;
}

export async function groupRooms(db: Db, cfg: TelegramConfig): Promise<number> {
  const { data: groups, error } = await db.from("pkg_groups")
    .select("id, name, meeting_url, start_date, pkg_group_members(member_status)").eq("is_active", true).not("start_date", "is", null);
  if (error) throw error;
  const bare = (groups ?? []).filter((g: { meeting_url: string | null; pkg_group_members: { member_status: string }[] }) =>
    !g.meeting_url?.trim() && g.pkg_group_members.some((m) => m.member_status === "active"));
  if (!bare.length) return 0;
  const { data: setting, error: settingError } = await db.from("app_settings").select("value").eq("key", "calendar_script_url").maybeSingle();
  if (settingError) throw settingError;
  if (!setting?.value) return 0;
  let n = 0;
  for (const g of bare) {
    const { data: job, error: jobError } = await db.from("calendar_jobs").insert({ pkg_group_id: g.id }).select("nonce").single();
    if (jobError) throw jobError;
    const res = await fetch(setting.value, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nonce: job.nonce }), signal: AbortSignal.timeout(30_000),
    });
    const body = await res.json().catch(() => ({}));
    if (!body.meeting_url) { console.error("no room for group", g.id, body); continue; }
    // Setting the link also emails it to everyone seated (database trigger).
    const { error: saveError } = await db.from("pkg_groups").update({ meeting_url: body.meeting_url }).eq("id", g.id);
    if (saveError) throw saveError;
    const { data: chats, error: chatError } = await db.from("telegram_chats").select("chat_id").eq("pkg_group_id", g.id).limit(1);
    if (chatError) console.error("group chat lookup", chatError);
    if (chats?.[0]) await sendText(cfg.bot_token, Number(chats[0].chat_id), `🎥 رابط الحصة (Google Meet)، نفس الرابط كل أسبوع:\n${body.meeting_url}`);
    await sendText(cfg.bot_token, cfg.admin_chat_id, `🎥 ${g.name}: اتعمل لها لينك Meet ونزلت على الكالندر واتبعت للطلاب.\n${body.meeting_url}`);
    n++;
  }
  return n;
}

/** The weekly event of a group class, for the calendar script: 12 weeks, Kuala Lumpur time. */
export function groupClass(id: string, startDate: string, dayOfWeek: number, startTime: string, minutes: number) {
  const day = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][dayOfWeek];
  const [slot] = weeklySlots(`${day} ${startTime.slice(0, 5)}`, "Africa/Cairo", new Date(`${startDate}T00:00:00Z`));
  return { id, ...slot, duration_minutes: minutes, effective_from: startDate, effective_to: plusDays(startDate, 12 * 7) };
}
