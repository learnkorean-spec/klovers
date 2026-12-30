import { describe, expect, it } from "vitest";
import { weeklyTimeIn } from "../../../supabase/functions/send-confirmation-email/groupClassDetails";

describe("a private student's weekly time in her own time zone", () => {
  const now = new Date("2027-01-04T00:00:00Z");
  it("moves the hour, and the day when it crosses midnight", () => {
    expect(weeklyTimeIn({ weekday: 6, start_time: "17:00:00", timezone: "Asia/Kuala_Lumpur" }, "Asia/Muscat", now))
      .toEqual({ day: "Saturday", time: "13:00" });
    expect(weeklyTimeIn({ weekday: 2, start_time: "02:00:00", timezone: "Asia/Kuala_Lumpur" }, "Africa/Cairo", now))
      .toEqual({ day: "Monday", time: "20:00" });
  });
});
