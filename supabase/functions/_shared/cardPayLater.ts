// "Pay later" for a student who pays by card (Re, 22 Dec 2026). The card flow
// only writes an enrollment once Stripe is paid, so this keeps her booking as
// an unpaid one, with the link back to the card step in her message. Stripe
// still decides the price when she pays.

// While cards are off (bankPay.ts) the same booking is paid by bank transfer:
// no card link is kept, so nothing sends her to a closed card page.
import { CLASS_CARD_PAYMENT } from "./bankPay.ts";

// deno-lint-ignore no-explicit-any
type Db = any;

const CLASSES: Record<number, number> = { 1: 4, 3: 12, 6: 24 };
const text = (v: unknown, max = 80) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null);

/** The unpaid enrollment for her choices, or null when they are not usable. */
export async function cardBooking(supabase: Db, userId: string, body: Record<string, unknown>): Promise<string | null> {
  const plan = body.plan_type === "private" ? "private" : body.plan_type === "group" ? "group" : null;
  const duration = Number(body.duration);
  // Each extra weekly day of a private booking is another package (Re, 28 Dec
  // 2026). The days are counted here; an open older page sends one day's price.
  const days = plan === "private"
    ? Math.max(1, (text(body.preferred_time, 200)?.match(/[A-Za-z]+\s+\d{1,2}:\d{2}/g) ?? []).length) : 1;
  const pricedDays = Math.max(1, Math.floor(Number(body.weekly_days)) || 1);
  const amount = Math.round(Number(body.amount) / pricedDays * days * 100) / 100;
  const currency = text(body.currency, 3);
  const path = text(body.return_url, 600);
  if (!plan || !CLASSES[duration] || !(amount > 0 && amount < 1_000_000) || !/^[A-Z]{3}$/.test(currency ?? "")) return null;
  if (!path || !/^\/enroll-now\?[^\]\s]*$/.test(path)) return null;

  const uuid = text(body.package_id, 36);
  const fields = {
    plan_type: plan,
    duration,
    classes_included: CLASSES[duration] * days,
    sessions_total: CLASSES[duration] * days,
    sessions_remaining: CLASSES[duration] * days,
    amount,
    currency,
    level: text(body.level, 20),
    package_id: uuid && /^[0-9a-f-]{36}$/i.test(uuid) ? uuid : null,
    preferred_day: text(body.preferred_day, 12),
    preferred_time: text(body.preferred_time, 200),
    timezone: text(body.timezone, 60),
    study_focus: plan === "private" ? text(body.study_focus, 300) : null,
  };
  const note = CLASS_CARD_PAYMENT ? `[card_link https://kloversegy.com${path}]` : "";
  const method = CLASS_CARD_PAYMENT ? "card" : "bank_transfer";

  const { data: open } = await supabase.from("enrollments")
    .select("id, admin_notes").eq("user_id", userId).eq("plan_type", plan)
    .eq("approval_status", "PENDING_PAYMENT").in("payment_method", ["card", "bank_transfer"]).is("deleted_at", null)
    .order("created_at", { ascending: false }).limit(1);
  if (open?.[0]) {
    const notes = [String(open[0].admin_notes ?? "").replace(/\[card_link [^\]]*\]\n?/, "").trim(), note].filter(Boolean).join("\n") || null;
    const { error } = await supabase.from("enrollments").update({ ...fields, payment_method: method, admin_notes: notes }).eq("id", open[0].id);
    if (error) throw error;
    return open[0].id;
  }
  const { data, error } = await supabase.from("enrollments").insert({
    ...fields,
    user_id: userId,
    payment_provider: "manual",
    payment_method: method,
    payment_status: "PENDING_PAYMENT",
    approval_status: "PENDING_PAYMENT",
    status: "PENDING_PAYMENT",
    admin_notes: note || null,
  }).select("id").single();
  if (error) throw error;
  return data.id;
}

/**
 * She paid by card: the unpaid "pay later" booking is replaced by the paid one,
 * which keeps its notes so nothing is sent to her twice.
 */
export async function replaceCardBooking(supabase: Db, userId: string, plan: string, paidId: string): Promise<void> {
  const { data: rows } = await supabase.from("enrollments")
    .select("id, admin_notes, package_id").eq("user_id", userId).eq("plan_type", plan)
    .eq("approval_status", "PENDING_PAYMENT").like("admin_notes", "%pay_later requested%")
    .is("deleted_at", null).neq("id", paidId);
  if (!rows?.length) return;
  const { data: paid } = await supabase.from("enrollments").select("package_id").eq("id", paidId).maybeSingle();
  await supabase.from("enrollments").update({
    admin_notes: rows[0].admin_notes,
    // A suggested time only got its class time when she chose "Pay later".
    ...(!paid?.package_id && rows[0].package_id ? { package_id: rows[0].package_id } : {}),
  }).eq("id", paidId);
  await supabase.from("enrollments")
    .update({ deleted_at: new Date().toISOString() }).in("id", rows.map((r: { id: string }) => r.id));
}
