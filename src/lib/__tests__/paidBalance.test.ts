import { describe, expect, it } from "vitest";
import { groupPaidBalance, privatePaidBalance } from "@/lib/paidBalance";

const b = (o: object) => ({ id: "x", status: "completed", total_classes: 16, total_price: 6400, currency: "EGP", paid_on: "2026-08-23", ...o });
const upcoming = ["2026-12-24", "2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-04", "2027-01-05", "2027-01-06", "2027-01-07"];

describe("paid balance", () => {
  it("counts only the classes the money covers (Lamar, 24 Dec 2026)", () => {
    const r = privatePaidBalance([b({ status: "active", total_price: 3200, credit_applied: 2188.5, paid_on: null })], () => 2, upcoming)!;
    expect(r).toMatchObject({ paid: 2188.5, covered: 10, taken: 2, left: 8, extra: 188.5, due: 1011.5, lastPaidDate: "2027-01-06", payBefore: "2027-01-07" });
  });
  it("adds the older packages (Solafa)", () => {
    const old = [1, 2, 3].map(i => b({ id: `o${i}` }));
    const r = privatePaidBalance([...old, b({ id: "a", status: "active", total_price: 3200, credit_applied: 2188.5, paid_on: null }), b({ id: "c", status: "cancelled", paid_on: null })],
      id => id === "a" ? 2 : id === "c" ? 0 : 16, upcoming)!;
    expect(r).toMatchObject({ paid: 21388.5, covered: 58, taken: 50, left: 8 });
  });
  it("says how many classes were taken without payment", () => {
    const r = privatePaidBalance([b({ total_classes: 4, total_price: 1200 }), b({ id: "a", status: "active", total_classes: 4, total_price: 1200, paid_on: null })],
      id => id === "a" ? 2 : 4, upcoming)!;
    expect(r).toMatchObject({ covered: 4, taken: 6, left: -2, due: 1200, payBefore: null });
  });
  it("does not lose a class to rounding", () => {
    expect(privatePaidBalance([b({ status: "active", total_classes: 12, total_price: 50, credit_applied: 12.5, paid_on: null })], () => 0, [])!.covered).toBe(3);
    expect(privatePaidBalance([], () => 0, [])).toBeNull();
  });
  it("adds up a group student's paid packages", () => {
    const e = (r: number) => ({ amount: 1200, currency: "EGP", sessions_total: 4, sessions_remaining: r });
    expect(groupPaidBalance([e(4), e(0)])).toMatchObject({ paid: 2400, covered: 8, taken: 4, left: 4 });
    expect(groupPaidBalance([e(-1)])).toMatchObject({ covered: 4, taken: 5, left: -1 });
  });
});
