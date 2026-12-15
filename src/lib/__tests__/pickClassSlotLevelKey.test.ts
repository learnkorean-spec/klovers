import { describe, expect, it } from "vitest";
import { pickClassSlot } from "@/lib/pickClassSlot";

describe("pickClassSlot level keys", () => {
  const slots = [{ id: "a", level: "l1", day_of_week: 1, start_time: "19:00:00" }];
  it("matches a level_1 booking to an l1 class", () => {
    expect(pickClassSlot({ level: "level_1", preferred_day: "Monday" }, slots)?.id).toBe("a");
  });
  it("does not match another level", () => {
    expect(pickClassSlot({ level: "level_2", preferred_day: "Monday" }, slots)).toBeNull();
  });
});
