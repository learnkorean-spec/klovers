// A confirmed time suggestion from the enrol page becomes the student's booking
// by itself: she had already chosen the package before suggesting the time, so
// she is never asked for it again (Re, 23 Dec 2026). Egypt private packages are
// booked here at the price in egp_prices; anyone else gets one link with
// everything filled in, so only paying is left.

import { pickLabel } from "./coursePrivate.ts";
import { ENROLLMENT_COLUMNS, runPayLater } from "./payLater.ts";

// deno-lint-ignore no-explicit-any
type Db = any;
export interface SuggestionPlan { class_type: "private"; duration: 1 | 3 | 6; level: string; country?: string; phone?: string; focus?: string }
export interface PlannedSuggestion {
  id: string; user_id: string | null; contact: string; source: string; status: string;
  starts_at: string; timezone: string; country: string | null; plan: SuggestionPlan | null;
}
const CLASSES = { 1: 4, 3: 12, 6: 24 } as const;

export const hasPlan = (r: { source: string; status: string; plan?: unknown }) =>
  r.source === "enroll" && r.status === "confirmed" && !!r.plan;

/** The enrol page with her package, level and confirmed time already in it. */
export function prefilledLink(r: PlannedSuggestion): string {
  const label = pickLabel(r.starts_at, r.timezone);
  const q = new URLSearchParams({
    classType: "private", duration: String(r.plan!.duration), level: r.plan!.level,
    country: r.plan!.country || r.country || "", days: label.split(" ")[0], time: label, tz: r.timezone, step: "4",
  });
  if (r.plan!.phone) q.set("phone", r.plan!.phone);
  return `https://kloversegy.com/enroll-now?${q}`;
}

/** What is stored for her: her one weekly time, starting on the confirmed day. */
export function bookingFields(r: PlannedSuggestion, price: number) {
  const plan = r.plan!;
  const label = pickLabel(r.starts_at, r.timezone);
  const classes = CLASSES[plan.duration];
  const start = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kuala_Lumpur" }).format(new Date(r.starts_at));
  return {
    plan_type: "private", course_language: "korean", duration: plan.duration,
    classes_included: classes, sessions_total: classes, sessions_remaining: classes,
    amount: price, currency: "EGP", level: plan.level,
    preferred_day: label.split(" ")[0], preferred_time: label, timezone: r.timezone,
    study_focus: plan.focus ?? null,
    payment_provider: "manual", payment_status: "PENDING_PAYMENT",
    approval_status: "PENDING_PAYMENT", status: "PENDING_PAYMENT",
    admin_notes: `[start ${start}]\n[suggestion ${r.id}]`,
  };
}

export async function bookSuggestion(
  db: Db, r: PlannedSuggestion, env: { url: string; serviceKey: string },
): Promise<{ booked: boolean; link: string | null }> {
  if (!hasPlan(r)) return { booked: false, link: null };
  let userId = r.user_id;
  if (!userId && r.contact.includes("@")) {
    const { data, error } = await db.from("profiles").select("user_id").eq("email", r.contact.trim().toLowerCase()).limit(2);
    if (error) throw error;
    if (data?.length === 1) userId = data[0].user_id;
  }
  if (!userId || (r.plan!.country || r.country) !== "Egypt") return { booked: false, link: prefilledLink(r) };

  const { data: mine, error: findError } = await db.from("enrollments").select(ENROLLMENT_COLUMNS)
    .eq("user_id", userId).eq("plan_type", "private").eq("course_language", "korean")
    .is("deleted_at", null).or(`approval_status.eq.PENDING_PAYMENT,admin_notes.like.*suggestion ${r.id}*`)
    .order("created_at", { ascending: false }).limit(1);
  if (findError) throw findError;
  let booking = mine?.[0];
  // A booking she made herself, or this one already: never a second.
  if (booking && !booking.admin_notes?.includes(`[suggestion ${r.id}]`)) return { booked: false, link: `https://kloversegy.com/pay/${booking.id}` };
  if (!booking) {
    const { data: price, error: priceError } = await db.from("egp_prices").select("amount_egp")
      .eq("plan_type", "private").eq("duration", r.plan!.duration).maybeSingle();
    if (priceError) throw priceError;
    if (!price?.amount_egp) return { booked: false, link: prefilledLink(r) };
    const { data, error } = await db.from("enrollments")
      .insert({ ...bookingFields(r, Number(price.amount_egp)), user_id: userId }).select(ENROLLMENT_COLUMNS).single();
    if (error) throw error;
    booking = data;
  }
  if (booking.approval_status === "PENDING_PAYMENT") await runPayLater(db, booking, env);
  return { booked: true, link: `https://kloversegy.com/pay/${booking.id}` };
}

/** Added under the "your time is confirmed" message. */
export function bookingLine(b: { booked: boolean; link: string | null }): { ar: string; en: string } {
  if (!b.link) return { ar: "", en: "" };
  return b.booked
    ? { ar: `\nباقتك محجوزة بنفس اختيارك. للدفع ورفع الإيصال:\n${b.link}`, en: `\nYour package is booked as you chose it. Pay and upload the receipt here:\n${b.link}` }
    : { ar: `\nباقتك وميعادك جاهزين، باقي التأكيد من هنا:\n${b.link}`, en: `\nYour package and time are filled in. Finish here:\n${b.link}` };
}
