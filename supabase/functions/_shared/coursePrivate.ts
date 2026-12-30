// Private booking for English, Arabic and Hungarian on the same system as
// Korean (Re, 22 Dec 2026): it becomes an enrollment, so pay later, the private
// Telegram group, the calendar, Meet and the dashboard work the same way.
//
// The price is worked out here, never taken from the browser. The tables mirror
// src/lib/coursePackages.ts (a test keeps them equal).

import { weeklySlots } from "./payLater.ts";

// deno-lint-ignore no-explicit-any
type Db = any;
type Tier = "local" | "regional" | "global";

const TIER_COUNTRIES: Record<Tier, string[]> = {
  local: ["Egypt", "Morocco", "Tunisia", "Algeria", "Libya", "Jordan", "Lebanon", "Iraq", "Syria", "Sudan", "Yemen", "Indonesia", "Vietnam", "Philippines", "India", "Pakistan"],
  regional: ["Malaysia", "China", "Thailand", "Brazil", "Mexico", "Colombia", "Argentina", "Turkey"],
  global: ["UAE", "Saudi Arabia", "Qatar", "Bahrain", "Oman", "Kuwait", "United States", "United Kingdom", "Germany", "France", "Hungary", "Canada", "Australia", "Japan", "South Korea"],
};
const PRIVATE_USD: Record<"english" | "arabic", Record<Tier, Record<number, number>>> = {
  english: { local: { 1: 50, 3: 140, 6: 250 }, regional: { 1: 65, 3: 180, 6: 310 }, global: { 1: 75, 3: 210, 6: 360 } },
  arabic: { local: { 1: 50, 3: 140, 6: 250 }, regional: { 1: 70, 3: 195, 6: 335 }, global: { 1: 100, 3: 275, 6: 480 } },
};
const PRIVATE_EGP: Record<"english" | "arabic", Record<number, number>> = {
  english: { 1: 2000, 3: 5600, 6: 10000 },
  arabic: { 1: 2350, 3: 6600, 6: 11750 },
};
const HUNGARIAN_EGP_PRIVATE = 3250;
const HUNGARIAN_USD_PRIVATE: Record<Tier, number> = { local: 60, regional: 80, global: 120 };
export const COURSES = ["english", "arabic", "hungarian"] as const;
export type Course = (typeof COURSES)[number];

export function privatePrice(course: Course, months: number, country: string) {
  // "Other": a country outside the list pays the highest group (Re, 31 Dec 2026).
  const tier = country === "Other" ? "global" : (Object.keys(TIER_COUNTRIES) as Tier[]).find((t) => TIER_COUNTRIES[t].includes(country));
  if (course === "hungarian") {
    if (months !== 1) return null;
    if (country === "Egypt") return { amount: HUNGARIAN_EGP_PRIVATE, currency: "EGP" };
    return tier ? { amount: HUNGARIAN_USD_PRIVATE[tier], currency: "USD" } : null;
  }
  const egypt = country === "Egypt";
  const amount = egypt ? PRIVATE_EGP[course][months] : tier ? PRIVATE_USD[course][tier][months] : undefined;
  return amount ? { amount, currency: egypt ? "EGP" : "USD" } : null;
}

/** "2030-01-06T14:00Z" -> "Sunday 22:00" in her time zone. */
export function pickLabel(iso: string, timeZone: string): string {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
    timeZone, hourCycle: "h23", weekday: "long", hour: "2-digit", minute: "2-digit",
  }).formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return `${p.weekday} ${p.hour}:${p.minute}`;
}

const validZone = (tz: string) => {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
};

/** Her unpaid private enrollment for these choices, or why it cannot be made. */
/**
 * The level and Arabic track chosen on the page, as the "focus" line Re and the
 * student read on Telegram. Not the `level` column: that one also moves the
 * student's Korean level.
 */
export function courseFocus(body: Record<string, unknown>): string | null {
  const ar = body.lang === "ar";
  const parts: string[] = [];
  if (body.course === "arabic" && body.track === "fusha") parts.push(ar ? "الفصحى" : "Fusha (Modern Standard Arabic)");
  if (body.course === "arabic" && body.track === "egyptian") parts.push(ar ? "العامية المصرية" : "Egyptian Arabic");
  const level = /^level_([1-5])$/.exec(String(body.level ?? ""))?.[1];
  if (level && body.course !== "hungarian") parts.push(ar ? `المستوى ${level}` : `Level ${level}`);
  return parts.length ? parts.join(ar ? "، " : ", ") : null;
}

export async function coursePrivateBooking(
  supabase: Db,
  userId: string,
  body: Record<string, unknown>,
): Promise<{ id: string } | { error: "details" | "time_taken" }> {
  const course = COURSES.find((c) => c === body.course);
  const duration = Number(body.duration);
  const zone = typeof body.timezone === "string" && validZone(body.timezone) ? body.timezone : null;
  const picks = Array.isArray(body.picks) ? body.picks.filter((p): p is string => typeof p === "string") : [];
  const price = course ? privatePrice(course, duration, String(body.country ?? "")) : null;
  if (!course || !zone || !price || picks.length < 1 || picks.length > 4) return { error: "details" };

  const { data: open_, error: findError } = await supabase.from("enrollments")
    .select("id, admin_notes").eq("user_id", userId).eq("plan_type", "private").eq("course_language", course)
    .eq("approval_status", "PENDING_PAYMENT").is("deleted_at", null)
    .order("created_at", { ascending: false }).limit(1);
  if (findError) throw findError;

  const { data: free, error: freeError } = await supabase.rpc("get_free_times");
  if (freeError) throw freeError;
  const open = new Set(((free ?? []) as string[]).map((s) => new Date(s).getTime()));
  // Her own unpaid booking already holds its times; picking them again is fine.
  const own = new Set<string>();
  if (open_?.[0]) {
    const { data: mine, error } = await supabase.from("teacher_student_classes")
      .select("weekday, start_time").eq("note", `enrollment:${open_[0].id}`);
    if (error) throw error;
    for (const c of mine ?? []) own.add(`${c.weekday} ${c.start_time.slice(0, 5)}`);
  }
  const isOwn = (p: string) => {
    const [slot] = weeklySlots(pickLabel(p, "Asia/Kuala_Lumpur"), "Asia/Kuala_Lumpur");
    return own.has(`${slot.weekday} ${slot.start_time}`);
  };
  if (!picks.every((p) => open.has(new Date(p).getTime()) || isOwn(p))) return { error: "time_taken" };

  // One time per weekday; each extra weekly day is another package of classes.
  const byDay = new Map([...picks].sort().map((p) => [pickLabel(p, zone).split(" ")[0], p]));
  const labels = [...byDay.values()].map((p) => pickLabel(p, zone));
  // The dates she picked are when the classes start (read by classStarts).
  const start = `[start ${[...byDay.values()].map((p) =>
    new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kuala_Lumpur" }).format(new Date(p))).join(",")}]`;
  const preferred = labels.join(", ");
  if (weeklySlots(preferred, zone).length !== labels.length) return { error: "details" };
  const classes = 4 * duration * labels.length;
  const fields = {
    plan_type: "private",
    course_language: course,
    duration,
    classes_included: classes,
    sessions_total: classes,
    sessions_remaining: classes,
    amount: price.amount * labels.length,
    currency: price.currency,
    preferred_day: labels[0].split(" ")[0],
    preferred_time: preferred,
    timezone: zone,
    ...(courseFocus(body) ? { study_focus: courseFocus(body) } : {}),
  };

  if (open_?.[0]) {
    const { error } = await supabase.from("enrollments").update({
      ...fields,
      admin_notes: `${(open_[0].admin_notes ?? "").replace(/\[start [^\]]*\]\n?/g, "").trim()}\n${start}`,
    }).eq("id", open_[0].id);
    if (error) throw error;
    return { id: open_[0].id };
  }
  const { data, error } = await supabase.from("enrollments").insert({
    ...fields,
    user_id: userId,
    payment_provider: "manual",
    payment_status: "PENDING_PAYMENT",
    approval_status: "PENDING_PAYMENT",
    status: "PENDING_PAYMENT",
    admin_notes: `[lang ${body.lang === "ar" && course !== "arabic" ? "ar" : "en"}]\n${start}`,
  }).select("id").single();
  if (error) throw error;
  return { id: data.id };
}
