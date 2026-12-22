import { describe, expect, it } from "vitest";
import { dayLines, extraDaysQuote, payLaterText, weeklySlots } from "../../../supabase/functions/_shared/payLater";

describe("pay later message", () => {
  it("lists the chosen days in week order", () => {
    expect(dayLines("Thursday 22:00, Sunday 22:30", "Sunday")).toEqual([
      "• الأحد الساعة 22:30",
      "• الخميس الساعة 22:00",
    ]);
  });

  it("states the package, price, timezone and pay link", () => {
    const text = payLaterText("Reham Elshrkawy", {
      id: "abc", user_id: "u", plan_type: "private", duration: 1, classes_included: 4, amount: 2350,
      currency: "EGP", preferred_time: "Saturday 14:00", preferred_day: "Saturday",
      timezone: "Asia/Singapore", admin_notes: null,
    });
    expect(text).toContain("4 حصص خاصة");
    expect(text).toContain("2350 EGP");
    expect(text).toContain("Singapore");
    expect(text).toContain("/pay/abc");
  });

  it("charges each extra weekly day as another package of classes", () => {
    const picks = "Sunday 22:30, Thursday 22:00, Saturday 14:00, Friday 22:30, Wednesday 14:00";
    const e = { duration: 1, preferred_time: picks, preferred_day: "Sunday" };
    const quote = extraDaysQuote(e, 2350);
    expect(quote).toMatchObject({ extra_days: 4, extra_classes: 16, extra_amount: 9400, classes: 20, total: 11750 });
    const text = payLaterText("Reham", {
      ...e, id: "abc", user_id: "u", plan_type: "private", classes_included: 20, amount: 11750,
      currency: "EGP", timezone: "Asia/Singapore", admin_notes: null,
    }, quote);
    expect(text).toContain("16 حصة × 587.5 = 9400 EGP");
    expect(text).toContain("المطلوب: 11750 EGP");
    expect(text).toContain("01126762062");
  });

  it("books the weekly times in Kuala Lumpur time", () => {
    const now = new Date("2026-12-22T12:00:00Z");
    expect(weeklySlots("Sunday 22:30, Wednesday 14:00", "Asia/Singapore", now)).toEqual([
      { weekday: 0, start_time: "22:30" },
      { weekday: 3, start_time: "14:00" },
    ]);
    // 22:00 Thursday in Cairo is 04:00 Friday in Kuala Lumpur.
    expect(weeklySlots("Thursday 22:00", "Africa/Cairo", now)).toEqual([{ weekday: 5, start_time: "04:00" }]);
  });
});
