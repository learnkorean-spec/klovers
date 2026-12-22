import { describe, expect, it } from "vitest";
import { dayLines, extraDaysQuote, payLaterText } from "../../../supabase/functions/_shared/payLater";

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
});
