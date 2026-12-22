import { describe, expect, it } from "vitest";
import { dayLines, payLaterText } from "../../../supabase/functions/_shared/payLater";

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
});
