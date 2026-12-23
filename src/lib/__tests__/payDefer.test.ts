import { describe, expect, it } from "vitest";
import { groupHoldState, payDeferState } from "../payDefer";
import { readDefer, readGroupDefer } from "../../../supabase/functions/_shared/payDefer";
import { heldMark } from "../../../supabase/functions/_shared/payLater";

const id = "d50076f8-1de0-4363-9297-c58e63ac5abf";
const b = { note: `enrollment:${id}`, paid_on: null, pay_alerted_at: null, pay_deferrals: 0, pay_deferred_until: null, pay_closed_at: null };

describe("unpaid website booking", () => {
  it("asks only after the alert, and never about a paid or hand-made package", () => {
    expect(payDeferState(b)?.ask).toBe(false);
    expect(payDeferState({ ...b, pay_alerted_at: "2027-01-02" })?.ask).toBe(true);
    expect(payDeferState({ ...b, pay_deferrals: 1, pay_deferred_until: "2027-01-09" })?.label).toContain("week 1 of 2");
    expect(payDeferState({ ...b, pay_alerted_at: "2027-01-02", pay_closed_at: "2027-01-16" })?.ask).toBe(false);
    expect(payDeferState({ ...b, paid_on: "2026-12-30" })).toBeNull();
    expect(payDeferState({ ...b, note: null })).toBeNull();
  });
  it("reads only its own buttons", () => {
    expect(readDefer(`df:week:${id}`)).toEqual({ action: "week", bundleId: id });
    expect(readDefer(`df:month:${id}`)).toBeNull();
    expect(readDefer(`sg:${id}:none`)).toBeNull();
  });
  it("knows when the booked times changed", () => {
    const e = { preferred_time: "16:00", preferred_day: "Friday", admin_notes: "[start 2026-12-25]" };
    expect(heldMark(e)).toBe("[held Friday 16:00 2026-12-25]");
    expect(heldMark({ ...e, admin_notes: "[start 2027-01-01]" })).not.toBe(heldMark(e));
  });
  it("asks about a group student the same way, with its own buttons", () => {
    const r = { ref_id: id, user_id: null, name: "A", class_name: "B", price: "1", attended: 2, pay_deferrals: 0, pay_deferred_until: null, pay_alerted_at: null, pay_closed_at: null };
    expect(groupHoldState(r).ask).toBe(false);
    expect(groupHoldState({ ...r, pay_alerted_at: "2027-01-12" }).ask).toBe(true);
    expect(readGroupDefer(`dg:close:${id}`)).toEqual({ action: "close", ref: id });
    expect(readGroupDefer(`df:close:${id}`)).toBeNull();
  });
});
