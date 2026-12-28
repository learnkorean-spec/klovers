import { describe, expect, it } from "vitest";
import { packageClasses, renewalText, type HuSeat, type HuSlot } from "../huGroup.ts";

const slot = { id: "s", name: "g", day_of_week: 1, start_time: "18:00", timezone: "Africa/Cairo", duration_min: 60, capacity: 8, min_to_run: 3,
  status: "live", course_language: "english", meeting_url: "x", telegram_invite_url: null, start_date: "2027-01-04" } as HuSlot;
const seat = { id: "a", slot_id: "s", name: "Mona", contact: "x", country: "Egypt", chat_id: 1, status: "active",
  price_label: "2,450 EGP · 3 months (12 classes)", pay_due_at: null, link_code: "abcdefgh1234" } as HuSeat;

describe("renewal message", () => {
  it("explains the money by balance and gives InstaPay in Egypt", () => {
    const text = renewalText(seat, slot, packageClasses(seat.price_label), 12);
    expect(text).toContain("عدد الحصص المدفوعة: 12");
    expect(text).toContain("المتبقي: 0");
    expect(text).toContain("(12 حصة مقابل 2,450 جنيه)");
    expect(text).not.toMatch(/month|classes/);
    expect(text).toContain("01126762062");
    expect(text).not.toMatch(/[—–]/);
  });
  it("asks for the bank details on WhatsApp outside Egypt, in English for the Arabic course", () => {
    const text = renewalText({ ...seat, country: "Germany", price_label: "$60 · 1 month (4 classes)" }, { ...slot, course_language: "arabic" }, 4, 4);
    expect(text).toContain("Paid: 4 classes");
    expect(text).toContain("bank transfer");
    expect(text).toContain("https://wa.me/201010003084");
    expect(text).not.toContain("hu-group-checkout");
    expect(text).not.toMatch(/[\u0600-\u06FF]/);
  });
});
