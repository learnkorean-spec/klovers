import { describe, it, expect } from "vitest";
import { slotWhen, studentLocalWhen } from "../../../supabase/functions/_shared/huGroup";
const slot: any = { id: "s", name: "Mon", day_of_week: 1, start_time: "18:00", timezone: "Africa/Cairo", duration_min: 45, capacity: 8, min_to_run: 3, status: "forming", meeting_url: null, telegram_invite_url: null, start_date: null };
describe("Hungarian bot times", () => {
  it("adds the student's own time when the zone differs", () => {
    const t = studentLocalWhen(slot, "Asia/Singapore", new Date("2026-12-20T00:00:00Z"));
    expect(t).toContain("الثلاثاء");
    expect(t).toContain("12:00");
    expect(t).toContain("Asia/Singapore");
  });
  it("keeps Cairo only for Cairo students or unknown zones", () => {
    expect(studentLocalWhen(slot, "Africa/Cairo")).toBeNull();
    expect(studentLocalWhen(slot, null)).toBeNull();
    expect(studentLocalWhen(slot, "Not/AZone")).toBeNull();
    expect(slotWhen(slot, "Africa/Cairo")).toBe("كل الاتنين 6 بالليل بتوقيت القاهرة، 45 دقيقة");
    expect(slotWhen(slot, "Asia/Singapore").split("\n")).toHaveLength(2);
  });
});
