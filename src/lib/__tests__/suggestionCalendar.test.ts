import { describe, expect, it } from "vitest";
import { goesOnCalendar, suggestionJob } from "../../../supabase/functions/_shared/suggestionCalendar";
import { buildNotice } from "../../../supabase/functions/_shared/timeSuggestionNotice";

const row = {
  id: "s1", name: "Mervat Test", contact: "a@b.co", source: "enroll", starts_at: "2026-12-25T14:00:00Z",
  duration_min: 60, timezone: "Africa/Cairo", status: "confirmed",
};

describe("confirmed suggestion on the calendar", () => {
  it("is one class on that day in Kuala Lumpur time, first name only", () => {
    expect(suggestionJob(row)).toEqual({
      title: "Klovers class: Mervat", meeting_url: null,
      classes: [{ id: "s1", weekday: 5, start_time: "22:00", duration_minutes: 60, effective_from: "2026-12-25", effective_to: "2026-12-25" }],
    });
  });
  it("after midnight uses the Kuala Lumpur date", () => {
    expect(suggestionJob({ ...row, starts_at: "2026-12-25T16:00:00Z" }).classes[0])
      .toMatchObject({ weekday: 6, start_time: "00:00", effective_from: "2026-12-26" });
  });
  it("skips groups, weekly picks and declines", () => {
    expect(goesOnCalendar(row)).toBe(true);
    expect(goesOnCalendar({ ...row, source: "hu_group" })).toBe(false);
    expect(goesOnCalendar({ ...row, source: "private_weekly" })).toBe(false);
    expect(goesOnCalendar({ ...row, status: "declined" })).toBe(false);
  });
  it("sends the Meet link to the student", () => {
    const n = buildNotice({ ...row, meeting_url: "https://meet.google.com/abc" }, null);
    expect(n.ar).toContain("https://meet.google.com/abc");
    expect(n.link).toBe("https://meet.google.com/abc");
  });
});
