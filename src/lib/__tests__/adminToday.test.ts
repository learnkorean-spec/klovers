import { describe, expect, it } from "vitest";
import { nextClasses, weeklyDates, type ClassInput } from "@/lib/nextClasses";
import { nextStep, payMessage, type UnpaidBooking } from "@/lib/unpaidBookings";

const row = (o: Partial<ClassInput>): ClassInput => ({
  key: "k", kind: "private", title: "Lamar", detail: "", date: "2026-12-29", time: "22:30:00", tz: "Asia/Kuala_Lumpur", minutes: 90, link: "https://meet/x", ...o,
});
const now = new Date("2026-12-29T10:00:00Z");

describe("next classes on Today", () => {
  it("puts classmates in one class and sorts across time zones", () => {
    const list = nextClasses([row({ key: "a" }), row({ key: "b", title: "Solafa" }),
      row({ key: "c", kind: "group", title: "Hangul", date: "2026-12-29", time: "15:00", tz: "Africa/Cairo", minutes: 60, link: null })], now);
    expect(list.map((c) => c.title)).toEqual(["Hangul", "Lamar, Solafa"]);
    expect(list[1].at.toISOString()).toBe("2026-12-29T14:30:00.000Z");
  });
  it("keeps a class that is running, drops finished and far ones", () => {
    expect(nextClasses([row({})], new Date("2026-12-29T15:30:00Z"))).toHaveLength(1);
    expect(nextClasses([row({})], new Date("2026-12-29T16:01:00Z"))).toHaveLength(0);
    expect(nextClasses([row({ date: "2027-01-02" })], now)).toHaveLength(0);
  });
  it("finds the dates of a weekly class", () => {
    expect(weeklyDates(3, now)).toEqual(["2026-12-30"]);
  });
});

describe("booked, not paid yet", () => {
  const b: UnpaidBooking = {
    id: "e1", name: "Mona Ali", phone: "60123", plan_type: "group", duration: 1, classes_included: 4, amount: 36, currency: "USD",
    course_language: "korean", approval_status: "PENDING_PAYMENT", receipt_url: null, admin_notes: null, created_at: "2026-12-29",
  };
  it("leaves room for the bank details outside Egypt and never mentions InstaPay", () => {
    expect(payMessage(b)).toContain("36 USD");
    expect(payMessage(b)).toContain("/pay/e1");
    expect(payMessage(b)).not.toMatch(/01126762062|إنستا/);
    expect(nextStep(b)).toContain("bank");
  });
  it("gives the InstaPay number in Egypt, in the student's language", () => {
    const t = payMessage({ ...b, currency: "EGP", amount: 1200, admin_notes: "[lang en]" });
    expect(t).toContain("01126762062");
    expect(t).not.toMatch(/[\u0600-\u06FF]/);
    expect(nextStep({ ...b, receipt_url: "x" })).toContain("approve");
  });
});
