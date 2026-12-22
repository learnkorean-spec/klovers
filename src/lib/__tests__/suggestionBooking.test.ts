import { describe, expect, it } from "vitest";
import { bookingFields, bookingLine, hasPlan, prefilledLink } from "../../../supabase/functions/_shared/suggestionBooking";
import { afterFirst } from "../../../supabase/functions/_shared/suggestionCalendar";
import { weeklySlots, weeklyTimes } from "../../../supabase/functions/_shared/payLater";

const r = {
  id: "d542064a-068b-45bb-892c-648381a7546f", user_id: "u1", contact: "a@b.co", source: "enroll", status: "confirmed",
  starts_at: "2026-12-25T14:00:00Z", timezone: "Africa/Cairo", country: "Egypt",
  plan: { class_type: "private" as const, duration: 3 as const, level: "level_1", country: "Egypt" },
};

describe("a suggested time keeps the package she chose", () => {
  it("books her time, starting on the confirmed day", () => {
    expect(bookingFields(r, 6600)).toMatchObject({
      duration: 3, classes_included: 12, amount: 6600, level: "level_1", preferred_day: "Friday", preferred_time: "Friday 16:00",
    });
    expect(bookingFields(r, 6600).admin_notes).toContain("[start 2026-12-25]");
  });
  it("fills everything in the link for a student who pays another way", () => {
    const q = new URL(prefilledLink(r)).searchParams;
    expect([q.get("classType"), q.get("duration"), q.get("level"), q.get("days"), q.get("time"), q.get("step")])
      .toEqual(["private", "3", "level_1", "Friday", "Friday 16:00", "4"]);
  });
  it("does nothing without a package or before Re confirms", () => {
    expect(hasPlan({ ...r, plan: null })).toBe(false);
    expect(hasPlan({ ...r, status: "pending" })).toBe(false);
    expect(bookingLine({ booked: false, link: null })).toEqual({ ar: "", en: "" });
  });
  it("does not put the suggested class on the calendar twice", () => {
    expect(afterFirst({ weekday: 5, effective_from: "2026-12-25" }, r.starts_at)).toBe("2027-01-01");
    expect(afterFirst({ weekday: 5, effective_from: "2027-01-08" }, r.starts_at)).toBe("2027-01-08");
  });
});

describe("a private student with one day a week", () => {
  it("gets her class booked although only the hour is in preferred_time", () => {
    const e = { preferred_time: "16:00", preferred_day: "Friday" };
    expect(weeklySlots(weeklyTimes(e), "Africa/Cairo", new Date("2026-12-22T00:00:00Z"))).toEqual([{ weekday: 5, start_time: "22:00" }]);
    expect(weeklyTimes({ preferred_time: "Friday 16:00, Sunday 10:00", preferred_day: "Friday" })).toBe("Friday 16:00, Sunday 10:00");
  });
});
