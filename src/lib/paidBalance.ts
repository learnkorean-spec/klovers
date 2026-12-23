/**
 * Re's way of explaining a student's account (24 Dec 2026, "this is our way of
 * explaining, add those to admin always"): the money received, how many classes
 * it buys, how many were taken, how many PAID classes are left, and the class
 * by which the next payment is due. Classes not paid for yet are never "left".
 */
export interface PaidBalance {
  currency: string;
  /** Money received, all packages. */
  paid: number;
  /** Whole classes that money buys. */
  covered: number;
  /** Classes held and counted. */
  taken: number;
  /** covered - taken. Below zero: classes taken and not paid. */
  left: number;
  /** Money over, too little for one more class. */
  extra: number;
  /** Still to pay on packages already opened. */
  due: number;
  /** Date of the last class the money covers, when it is on the calendar. */
  lastPaidDate: string | null;
  /** Date of the first class it does not cover: pay before this one. */
  payBefore: string | null;
}

interface BundleMoney {
  id: string; status: string; voided_at?: string | null; total_classes: number; total_price: number;
  credit_applied?: number | null; currency: string; paid_on?: string | null;
}

const cents = (n: number) => Math.round(n * 100) / 100;

/** `upcoming`: this student's class dates still to come, soonest first. */
export function privatePaidBalance(
  bundles: BundleMoney[], used: (bundleId: string) => number, upcoming: string[], savedCredit = 0,
): PaidBalance | null {
  const real = bundles.filter(b => b.status !== "cancelled" && !b.voided_at);
  const current = real.find(b => b.status === "active") ?? real[0];
  if (!current) return null;
  // Money in two currencies cannot be added up: only the current one is told.
  const mine = real.filter(b => b.currency === current.currency);
  let paid = 0, covered = 0, taken = 0, extra = 0, due = 0;
  for (const b of mine) {
    taken += used(b.id);
    const price = Number(b.total_price) || 0;
    if (b.paid_on || price === 0) { paid += price; covered += b.total_classes; continue; }
    const got = Math.min(price, Number(b.credit_applied ?? 0) + (b === current ? savedCredit : 0));
    const each = price / b.total_classes;
    const whole = Math.floor(cents(got / each));
    paid += got; covered += whole; extra += got - whole * each; due += price - got;
  }
  const left = covered - taken;
  return {
    currency: current.currency, paid: cents(paid), covered, taken, left, extra: cents(extra), due: cents(due),
    lastPaidDate: left > 0 ? upcoming[left - 1] ?? null : null,
    payBefore: left >= 0 ? upcoming[left] ?? null : null,
  };
}

/** A group student's paid enrollments. */
export function groupPaidBalance(
  rows: { amount: number | null; currency: string | null; sessions_total: number | null; sessions_remaining: number | null }[],
): PaidBalance | null {
  if (!rows.length) return null;
  const currency = rows[0].currency ?? "EGP";
  const mine = rows.filter(r => (r.currency ?? "EGP") === currency);
  const covered = mine.reduce((n, r) => n + (r.sessions_total ?? 0), 0);
  const left = mine.reduce((n, r) => n + (r.sessions_remaining ?? 0), 0);
  return {
    currency, paid: cents(mine.reduce((n, r) => n + Number(r.amount ?? 0), 0)), covered, taken: covered - left, left,
    extra: 0, due: 0, lastPaidDate: null, payBefore: null,
  };
}
