import { describe, it, expect } from "vitest";
import { pickClassSlot } from "./pickClassSlot";

const slots = [
  { id: "a", level: "hangul", day_of_week: 5, start_time: "15:00:00" },
  { id: "b", level: "hangul", day_of_week: 5, start_time: "18:00:00" },
  { id: "c", level: "l1", day_of_week: 1, start_time: "19:00:00" },
];

describe("pickClassSlot", () => {
  it("picks the only class on that level and day", () => {
    expect(pickClassSlot({ level: "l1", preferred_day: "Monday" }, slots)?.id).toBe("c");
  });
  it("uses the time to separate two classes on one day", () => {
    expect(pickClassSlot({ level: "hangul", preferred_day: "Friday", preferred_time: "18:00" }, slots)?.id).toBe("b");
  });
  it("leaves it to the admin when ambiguous or incomplete", () => {
    expect(pickClassSlot({ level: "hangul", preferred_day: "Friday" }, slots)).toBeNull();
    expect(pickClassSlot({ level: "l1" }, slots)).toBeNull();
    expect(pickClassSlot({ level: "l1", preferred_day: "Monday", preferred_time: "10:00" }, slots)).toBeNull();
  });
});
