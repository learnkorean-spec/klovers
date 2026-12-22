import { describe, expect, it } from "vitest";
import { payLaterText } from "../../../supabase/functions/_shared/payLater";

const e: any = {
  id: "d50076f8-1de0-4363-9297-c58e63ac5abf", user_id: "u", plan_type: "private", duration: 1, classes_included: 4, amount: 2350, currency: "EGP",
  preferred_time: "Friday 16:00", preferred_day: "Friday", timezone: "Africa/Cairo", course_language: "korean",
  admin_notes: "[start 2026-12-25]\n[suggestion d542064a-068b-45bb-892c-648381a7546f]",
};

describe("the booking message", () => {
  it("carries everything: class link, first class, payment, dashboard, app", () => {
    const text = payLaterText("Mervat", e, null, { meetingUrl: "https://meet.google.com/x", firstClass: new Date("2026-12-25T14:00:00Z") });
    for (const part of ["https://meet.google.com/x", "25 ديسمبر", "الجمعة الساعة 16:00", "2350 EGP", "01126762062", `/pay/${e.id}`, "/dashboard", "تطبيق Klovers"]) {
      expect(text).toContain(part);
    }
    expect(text).not.toContain("سيؤكد المعلّم");
    expect(text).not.toMatch(/[—–]/);
  });
  it("says the link will come when there is none yet", () => {
    expect(payLaterText("Mervat", { ...e, admin_notes: null })).toContain("رابط الحصة سيصلك هنا");
  });
});
