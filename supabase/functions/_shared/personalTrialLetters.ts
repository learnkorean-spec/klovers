// Letters for the free trials of Hungarian, English and Arabic
// (personal_trial_bookings), so they get what a Korean trial gets:
//   1. confirmation, right after booking: the time and the room
//   2. reminder, from two hours before the class until it starts
//   3. next step, from two hours after the class ends, for ten hours
//
// Each letter has its own stamp on the booking. The stamp is claimed BEFORE the
// send, so the booking request and the cron can never both send it, and it is
// given back when the send fails.
//
// Old bookings are never written to: a confirmation needs a class that has not
// started, and the next step has a ten hour window.

import { FROM_EMAIL, REPLY_TO_EMAIL } from "./sender.ts";
import { cairoHour, zonedMidnightUtc } from "./cairoTime.ts";
import {
  BRAND_DARK, BRAND_GRAY, BRAND_MUTED, BRAND_TEXT, BRAND_YELLOW, SITE_URL,
  brandButton, brandWrapper, unsubscribeFooter,
} from "../send-confirmation-email/templates/common.ts";

const MINUTE = 60_000;
const REMIND_BEFORE_MIN = 120;
const NEXT_STEP_AFTER_MIN = 120;
const NEXT_STEP_WINDOW_MIN = 600;
const SEND_FROM_HOUR = 7;
const SEND_UNTIL_HOUR = 22;

export type LetterKind = "confirmation" | "reminder" | "followup";
export type TrialCourse = "hungarian" | "english" | "arabic";

export interface TrialBooking {
  id: string;
  language: TrialCourse;
  name: string;
  email: string | null;
  confirmation_sent_at: string | null;
  reminder_sent_at: string | null;
  followup_sent_at: string | null;
  answer_token?: string | null;
  answer?: string | null;
}

export interface TrialSlot {
  slot_date: string;
  start_time: string;
  timezone: string | null;
  duration_min: number | null;
  audience: string | null;
  meeting_url: string | null;
}

const COURSE: Record<TrialCourse, { en: string; ar: string }> = {
  hungarian: { en: "Hungarian", ar: "المجرية" },
  english: { en: "English", ar: "الإنجليزية" },
  arabic: { en: "Arabic", ar: "العربية" },
};

const STAMP: Record<LetterKind, "confirmation_sent_at" | "reminder_sent_at" | "followup_sent_at"> = {
  confirmation: "confirmation_sent_at",
  reminder: "reminder_sent_at",
  followup: "followup_sent_at",
};

export function startMs(slot: TrialSlot): number {
  const [h, m] = slot.start_time.split(":").map(Number);
  return zonedMidnightUtc(slot.slot_date, slot.timezone || "Africa/Cairo").getTime() + (h * 60 + m) * MINUTE;
}

/** Which letter is due now, or null. One at a time, never a late one. */
export function dueLetter(b: TrialBooking, slot: TrialSlot, now: number): LetterKind | null {
  const start = startMs(slot);
  const end = start + (slot.duration_min || 30) * MINUTE;
  if (now < start) {
    if (!b.confirmation_sent_at) return "confirmation";
    if (!b.reminder_sent_at && slot.meeting_url && now >= start - REMIND_BEFORE_MIN * MINUTE) return "reminder";
    return null;
  }
  const from = end + NEXT_STEP_AFTER_MIN * MINUTE;
  if (!b.followup_sent_at && now >= from && now < from + NEXT_STEP_WINDOW_MIN * MINUTE) return "followup";
  return null;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function whenLabel(slot: TrialSlot, isAr: boolean): string {
  const at = new Date(startMs(slot));
  const fmt = (timeZone: string) => new Intl.DateTimeFormat(isAr ? "ar-EG-u-nu-latn" : "en-GB", {
    weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone,
  }).format(at);
  if (isAr) return `${fmt("Africa/Cairo")} بتوقيت القاهرة`;
  const cairo = `${fmt("Africa/Cairo")} Cairo time`;
  return slot.audience === "americas" ? `${fmt("America/New_York")} New York time (${cairo})` : cairo;
}

export function buildLetter(kind: LetterKind, b: TrialBooking, slot: TrialSlot, token?: string, askAnswer = false): { subject: string; html: string } {
  const isAr = slot.audience === "arabic_speakers";
  const t = (en: string, ar: string) => (isAr ? ar : en);
  const course = isAr ? COURSE[b.language].ar : COURSE[b.language].en;
  const name = esc(b.name.trim());
  const side = isAr ? "right" : "left";
  const room = (slot.meeting_url ?? "").trim();
  const minutes = slot.duration_min || 30;
  const small = (s: string) => `<p style="color: ${BRAND_MUTED}; font-size: 13px;">${s}</p>`;
  const button = (text: string, href: string) => `<div style="margin: 24px 0; text-align: center;">${brandButton(text, href)}</div>`;
  const time = `<div style="background-color: ${BRAND_GRAY}; border-${side}: 4px solid ${BRAND_YELLOW}; border-radius: 4px; padding: 14px 18px; margin: 16px 0;">
      <p style="margin: 0; color: ${BRAND_TEXT}; font-size: 14px;">${t("Your class", "موعد الحصة")}: <strong>${whenLabel(slot, isAr)}</strong></p>
    </div>`;
  const hello = `<h1 style="color: ${BRAND_DARK}; font-size: 22px;">${t(`Hi ${name},`, `مرحبًا ${name}،`)}</h1>`;
  // "Will you come?" sits inside the letters that go out anyway: no extra email
  // (Re, 24 Dec 2026: the monthly email allowance must last).
  const answerUrl = `${SITE_URL}${isAr ? "/ar" : ""}/trial-answer/${b.answer_token}`;
  const cannotCome = askAnswer && b.answer_token ? (b.answer === "yes" ? "" : `<div style="border-top: 1px solid #ddd; margin-top: 20px; padding-top: 16px; text-align: center;">
      <p style="margin: 0 0 12px; font-weight: bold;">${t("Will you come?", "هل ستحضر الحصة؟")}</p>
      <p style="margin: 0 0 14px; color: ${BRAND_MUTED}; font-size: 13px;">${t("Please tell us either way. If you cannot come, your place goes to someone else and you can pick another day.", "يسعدنا الرد في الحالتين. وعند تعذّر الحضور، يُتاح المقعد لشخص آخر ويمكن اختيار يوم آخر.")}</p>
      <a href="${answerUrl}" style="color: ${BRAND_DARK}; font-weight: bold;">${t("Answer yes or no", "الرد بنعم أو لا")}</a>
    </div>`) : small(t(
    "If something comes up and you cannot make it, reply to this letter and we will find you another day.",
    "إن حدث ظرف يمنع الحضور، يكفي الرد على هذه الرسالة لترتيب موعد آخر.",
  ));

  let subject: string;
  let body: string;
  if (kind === "confirmation") {
    subject = t(`Your free ${course} class is booked`, `تم حجز حصة ${course} المجانية`);
    body = `<p>${t(
      `Your free ${course} trial class is booked. It is a small group class of ${minutes} minutes.`,
      `تم حجز حصة ${course} التجريبية المجانية. الحصة جماعية ومدتها ${minutes} دقيقة.`,
    )}</p>${time}${room
      ? button(t("Class link", "رابط الحصة"), room) + small(t("Keep this letter. The same link opens the class on the day, and we remind you two hours before.", "يُرجى الاحتفاظ بهذه الرسالة. الرابط نفسه يفتح الحصة في موعدها، وسنرسل تذكيرًا قبلها بساعتين."))
      : small(t("We will send the class link before the class.", "سنرسل رابط الحصة قبل موعدها."))}${cannotCome}`;
  } else if (kind === "reminder") {
    subject = t(`Your ${course} trial class is today`, `حصة ${course} التجريبية اليوم`);
    body = `<p>${t("Your trial class is today, and this is the link to join.", "الحصة التجريبية اليوم، وهذا رابط الدخول.")}</p>${time}${button(t("Join the class", "دخول الحصة"), room)}${small(t(
      "Open the link five minutes early, on a phone or a laptop.",
      "يُفضّل فتح الرابط قبل الموعد بخمس دقائق من الهاتف أو الحاسوب.",
    ))}${cannotCome}`;
  } else {
    const prefix = isAr ? "/ar" : "";
    subject = t(`Your next step in ${course}`, `الخطوة التالية في ${course}`);
    body = `<p>${t(
      `Thank you for booking a trial class. If you would like to go on with ${course}, choose a group or private classes and the days that suit you. You can reserve now and pay later.`,
      `شكرًا على حجز الحصة التجريبية. لمتابعة تعلّم ${course}، يمكن اختيار حصص جماعية أو خاصة والأيام المناسبة. الحجز متاح الآن والدفع لاحقًا.`,
    )}</p>${button(t("Choose my classes", "اختيار الحصص"), `${SITE_URL}${prefix}/enroll/${b.language}`)}${small(t(
      `Missed the class? You can <a href="${SITE_URL}/learn-${b.language}#${b.language === "arabic" ? "trial-booking" : "trial"}" style="color: ${BRAND_DARK};">book another free trial</a>.`,
      `لم يتيسر الحضور؟ يمكن <a href="${SITE_URL}/ar/learn-${b.language}#${b.language === "arabic" ? "trial-booking" : "trial"}" style="color: ${BRAND_DARK};">حجز حصة تجريبية أخرى</a>.`,
    ))}`;
  }
  return { subject, html: brandWrapper(`${hello}${body}${unsubscribeFooter(token, isAr)}`, isAr, "Language Academy") };
}

// deno-lint-ignore no-explicit-any
type Db = any;

async function resend(to: string, subject: string, html: string): Promise<string> {
  const key = Deno.env.get("RESEND_API_KEY");
  if (!key) throw new Error("RESEND_API_KEY is not configured");
  const send = () => fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({ from: FROM_EMAIL, reply_to: REPLY_TO_EMAIL, to: [to], subject, html }),
  });
  let res = await send();
  for (let i = 1; res.status === 429 && i <= 3; i++) {
    await res.body?.cancel();
    await new Promise((r) => setTimeout(r, i * 1000));
    res = await send();
  }
  if (!res.ok) throw new Error(`Resend error: ${await res.text()}`);
  return (await res.json()).id;
}

export async function sendPersonalTrialLetters(
  supabase: Db,
  opts: { bookingId?: string; dryRun?: boolean } = {},
): Promise<{ due: { id: string; kind: LetterKind }[]; sent: number; errors: string[] }> {
  const out = { due: [] as { id: string; kind: LetterKind }[], sent: 0, errors: [] as string[] };
  const now = Date.now();
  const { data: flag, error: flagError } = await supabase.from("app_settings").select("value").eq("key", "course_trial_answer").maybeSingle();
  if (flagError) console.error("[personal-trial-letters] flag:", flagError.message);
  const askAnswer = flag?.value === "on";
  let query = supabase.from("personal_trial_bookings")
    .select("id, language, name, email, confirmation_sent_at, reminder_sent_at, followup_sent_at, answer_token, answer, personal_trial_slots!inner(slot_date, start_time, timezone, duration_min, audience, meeting_url)")
    .eq("status", "confirmed")
    .not("email", "is", null)
    .gte("personal_trial_slots.slot_date", new Date(now - 2 * 24 * 60 * MINUTE).toISOString().slice(0, 10));
  if (opts.bookingId) query = query.eq("id", opts.bookingId);
  const { data, error } = await query.limit(200);
  if (error) throw new Error(`bookings: ${error.message}`);

  const hour = cairoHour();
  const daytime = hour >= SEND_FROM_HOUR && hour < SEND_UNTIL_HOUR;
  for (const row of data ?? []) {
    const b = row as TrialBooking & { personal_trial_slots: TrialSlot };
    const slot = b.personal_trial_slots;
    const kind = dueLetter(b, slot, now);
    if (!kind || !b.email) continue;
    // A confirmation answers something the student did just now; the rest wait for the day.
    if (kind !== "confirmation" && !daytime) continue;
    out.due.push({ id: b.id, kind });
    if (opts.dryRun) continue;

    const stamp = STAMP[kind];
    const { data: claimed, error: claimError } = await supabase.from("personal_trial_bookings")
      .update({ [stamp]: new Date().toISOString() }).eq("id", b.id).is(stamp, null).select("id");
    if (claimError) { out.errors.push(`${b.id}: ${claimError.message}`); continue; }
    if (!claimed?.length) continue;

    const { data: lead, error: leadError } = await supabase.from("leads").select("unsubscribe_token, email_unsubscribed")
      .eq("email", b.email.trim().toLowerCase()).limit(1).maybeSingle();
    if (leadError) console.error("[personal-trial-letters] lead:", leadError.message);
    if (kind === "followup" && lead?.email_unsubscribed) continue;

    const template = `course_trial_${kind}`;
    try {
      const { subject, html } = buildLetter(kind, b, slot, lead?.unsubscribe_token ?? undefined, askAnswer);
      const id = await resend(b.email, subject, html);
      out.sent++;
      const { error: logError } = await supabase.from("email_logs")
        .insert({ template, to_email: b.email, to_name: b.name, status: "sent", resend_id: id });
      if (logError) console.error("[personal-trial-letters] log:", logError.message);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      out.errors.push(`${b.id} ${kind}: ${msg}`);
      const { error: backError } = await supabase.from("personal_trial_bookings").update({ [stamp]: null }).eq("id", b.id);
      if (backError) console.error("[personal-trial-letters] unclaim:", backError.message);
      const { error: logError } = await supabase.from("email_logs")
        .insert({ template, to_email: b.email, to_name: b.name, status: "failed", error: msg });
      if (logError) console.error("[personal-trial-letters] log:", logError.message);
    }
  }
  return out;
}
