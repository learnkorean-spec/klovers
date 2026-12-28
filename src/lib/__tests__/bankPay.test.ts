import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { CLASS_CARD_PAYMENT, WHATSAPP_BASE } from "@/lib/siteConfig";
import * as server from "../../../supabase/functions/_shared/bankPay";
import { payLaterText, payLines } from "../../../supabase/functions/_shared/payLater";
import { paymentText, startedUnpaidText, type HuSeat, type HuSlot } from "../../../supabase/functions/_shared/huGroup";
import { cardBooking } from "../../../supabase/functions/_shared/cardPayLater";
import { bundleNoticeText } from "../../../supabase/functions/_shared/privateBundleNotice";

// Re, 28 Dec 2026: outside Egypt classes are booked first and paid later by bank
// transfer, after writing to her. Egypt pays by InstaPay only.
const e = {
  id: "abc", user_id: "u", plan_type: "private", duration: 1, classes_included: 4, amount: 40, currency: "USD",
  preferred_time: "Saturday 14:00", preferred_day: "Saturday", timezone: "Asia/Shanghai", admin_notes: null,
};
const slot = {
  id: "s", name: "x", day_of_week: 1, start_time: "18:00:00", timezone: "Africa/Cairo", duration_min: 45, capacity: 8,
  min_to_run: 3, status: "open", meeting_url: "https://meet.google.com/x", telegram_invite_url: null, start_date: null,
} as HuSlot;
const seat = (country: string) => ({
  id: "i", slot_id: "s", name: "Mona", contact: "", country, chat_id: 1, status: "payment_due",
  price_label: country === "Egypt" ? "1750 EGP" : "$50", pay_due_at: null, link_code: "abcdefgh1234",
}) as HuSeat;
const noCard = (t: string) => { expect(t).not.toMatch(/stripe|by card|بالكارت|بالبطاقة|hu-group-checkout/i); };

describe("classes paid by bank transfer outside Egypt", () => {
  it("has one switch and one WhatsApp number on the site and the server", () => {
    expect(server.CLASS_CARD_PAYMENT).toBe(CLASS_CARD_PAYMENT);
    expect(server.PAY_WHATSAPP).toBe(WHATSAPP_BASE);
  });
  it("asks students abroad to write for the bank details", () => {
    for (const t of [
      payLaterText("Mona", e), payLaterText("Mona", { ...e, admin_notes: "[lang en]", course_language: "english" }),
      bundleNoticeText({ total_classes: 4, total_price: 40, currency: "USD" }),
      ...["english", "arabic", "hungarian"].flatMap((course_language) =>
        [paymentText(seat("China"), { ...slot, course_language }), startedUnpaidText(seat("Hungary"), { ...slot, course_language })]),
    ]) {
      noCard(t);
      expect(t).toContain(server.PAY_WHATSAPP);
      expect(t).toMatch(/bank transfer|تحويل بنكي/);
      expect(t).not.toContain("01126762062");
    }
  });
  it("keeps InstaPay only in Egypt", () => {
    for (const t of [payLines({ ...e, currency: "EGP" }).join("\n"), paymentText(seat("Egypt"), slot)]) {
      noCard(t);
      expect(t).toContain("01126762062");
      expect(t).not.toMatch(/vodafone|فودافون/i);
      expect(t).not.toContain("تحويل بنكي");
    }
  });
  it("saves the booking as an unpaid bank transfer with no card link", async () => {
    let row: Record<string, unknown> = {};
    const chain: Record<string, unknown> = {};
    for (const k of ["select", "eq", "in", "is", "order"]) chain[k] = () => chain;
    chain.limit = async () => ({ data: [] });
    chain.insert = (r: Record<string, unknown>) => { row = r; return { select: () => ({ single: async () => ({ data: { id: "new" }, error: null }) }) }; };
    const book = (b: Record<string, unknown>) => cardBooking({ from: () => chain }, "u", { plan_type: "private", currency: "USD", return_url: "/enroll-now?step=4", ...b });
    // Two weekly days: two packages, whether the page sent the total or one day.
    await book({ duration: 1, amount: 160, weekly_days: 2, preferred_time: "Sunday 14:00, Tuesday 15:00" });
    expect(row).toMatchObject({ amount: 160, classes_included: 8, sessions_remaining: 8 });
    await book({ duration: 1, amount: 80, preferred_time: "Sunday 14:00, Tuesday 15:00" });
    expect(row).toMatchObject({ amount: 160, classes_included: 8 });
    await book({ duration: 3, amount: 220, weekly_days: 1, preferred_time: "14:00" });
    expect(row).toMatchObject({ amount: 220, classes_included: 12 });
    const id = await cardBooking({ from: () => chain }, "u", {
      plan_type: "group", duration: 1, amount: 40, currency: "USD", return_url: "/enroll-now?step=4",
    });
    expect(id).toBe("new");
    expect(row).toMatchObject({ payment_method: "bank_transfer", payment_status: "PENDING_PAYMENT", admin_notes: null });
  });
  it("closes the card pages before Stripe is reached", () => {
    for (const f of ["create-checkout", "hu-group-checkout"]) {
      const code = readFileSync(`supabase/functions/${f}/index.ts`, "utf8");
      const guard = code.indexOf("if (!CLASS_CARD_PAYMENT)");
      expect(guard).toBeGreaterThan(0);
      expect(guard).toBeLessThan(code.indexOf("checkout.sessions.create"));
    }
  });
});
