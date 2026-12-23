import { describe, it, expect } from "vitest";
import { reminderDue, slotWhen, studentLocalWhen } from "../../../supabase/functions/_shared/huGroup";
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

describe("class reminder of a live group", () => {
  const live = { id: "1", name: "English", day_of_week: 2, start_time: "12:00:00", timezone: "Africa/Cairo", duration_min: 45, capacity: 8, min_to_run: 3, status: "live", course_language: "english", meeting_url: "https://meet.google.com/x", telegram_invite_url: null, start_date: "2027-01-05" };
  it("is due in the hour before the class, once, and not before the first class", () => {
    expect(reminderDue(live, new Date("2027-01-05T09:10:00Z"))).toBe("2027-01-05");
    expect(reminderDue(live, new Date("2027-01-05T08:50:00Z"))).toBeNull();
    expect(reminderDue(live, new Date("2027-01-05T10:05:00Z"))).toBeNull();
    expect(reminderDue({ ...live, reminded_on: "2027-01-05" }, new Date("2027-01-05T09:30:00Z"))).toBeNull();
    expect(reminderDue(live, new Date("2026-12-29T09:30:00Z"))).toBeNull();
    expect(reminderDue({ ...live, status: "forming" }, new Date("2027-01-05T09:30:00Z"))).toBeNull();
  });
});
