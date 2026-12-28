import { describe, expect, it } from "vitest";
import { groupPayText, groupTitle, groupWaitingText, runGroupConfirmed } from "../groupPayLater";

const e = {
  id: "e1", user_id: "u1", plan_type: "group", duration: 1, classes_included: 4, amount: 1200, currency: "EGP",
  preferred_time: "15:00", preferred_day: "Friday", timezone: "Africa/Cairo", admin_notes: null, package_id: "p1",
};
const pkg = { id: "p1", level: "l1", day_of_week: 1, start_time: "19:00:00", capacity: 8 };

describe("group pay later", () => {
  it("names the Telegram group after the class, never as a free one", () => {
    expect(groupTitle(pkg)).toBe("Korean Level 1 Monday 19:00");
  });
  it("sends package, InstaPay, pay link and the invite", () => {
    const text = groupPayText("Sara Ali", e, "الهانغل", "https://t.me/+abc");
    expect(text).toContain("أهلاً Sara");
    expect(text).toContain("1200 EGP");
    expect(text).toContain("01126762062");
    expect(text).toContain("/pay/e1");
    expect(text).toContain("https://t.me/+abc");
  });
  it("says how many are still missing", () => {
    expect(groupWaitingText("Sara", "الهانغل", 2)).toContain("طالبين");
  });
  it("sends a student outside Egypt to WhatsApp for the bank details, never to the card page", () => {
    const text = groupPayText("Sara", { ...e, currency: "USD", admin_notes: "[card_link https://kloversegy.com/enroll-now?step=4]" }, "x", null);
    expect(text).toContain("تحويل بنكي");
    expect(text).toContain("https://wa.me/201010003084");
    expect(text).toContain("/pay/e1");
    expect(text).not.toContain("enroll-now?step=4");
    expect(text).not.toContain("01126762062");
  });
  it("leaves older paid group bookings alone", async () => {
    const result = await runGroupConfirmed({}, { ...e, created_at: "2026-11-14" }, { url: "", serviceKey: "" });
    expect(result.status).toBe("skipped");
  });
});
