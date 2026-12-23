import type { StudentBundle } from "@/types/students";

type PayFields = Pick<StudentBundle, "note" | "paid_on" | "pay_alerted_at" | "pay_deferrals" | "pay_deferred_until" | "pay_closed_at">;

/** What to show beside a student whose website booking is not paid; null for everyone else. */
export function payDeferState(b: PayFields): { label: string; ask: boolean } | null {
  if (b.paid_on || !b.note?.startsWith("enrollment:")) return null;
  if (b.pay_closed_at) return { label: "Not paid, time released", ask: false };
  if (b.pay_alerted_at) return { label: "2 or more confirmed classes, not paid", ask: true };
  if (b.pay_deferred_until) return { label: `Payment postponed to ${b.pay_deferred_until} (week ${b.pay_deferrals} of 2)`, ask: false };
  return { label: "Not paid yet, time held", ask: false };
}

/** One row of admin_group_pay_holds(). */
export interface GroupPayHold {
  ref_id: string; user_id: string | null; name: string; class_name: string | null; price: string | null; attended: number;
  pay_deferrals: number; pay_deferred_until: string | null; pay_alerted_at: string | null; pay_closed_at: string | null;
}

export function groupHoldState(r: GroupPayHold): { label: string; ask: boolean } {
  if (r.pay_closed_at) return { label: "Not paid, seat free again", ask: false };
  if (r.pay_alerted_at) return { label: `${r.attended} classes, not paid`, ask: true };
  if (r.pay_deferred_until) return { label: `Payment postponed to ${r.pay_deferred_until} (week ${r.pay_deferrals} of 2)`, ask: false };
  return { label: `Not paid yet, ${r.attended} of 2 classes before the question`, ask: false };
}
