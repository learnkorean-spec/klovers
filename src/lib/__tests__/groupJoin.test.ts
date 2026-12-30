import { describe, expect, it } from "vitest";
import { inviteText, invitedChat, joinStep, markedAt } from "../../../supabase/functions/_shared/groupJoin";

const now = Date.parse("2027-01-10T12:00:00.000Z");
const at = (h: number) => new Date(now - h * 3_600_000).toISOString();
const invited = (h: number) => `x\n[group_invited chat=-100123 ${at(h)}]`;

describe("class group invite", () => {
  it("reads its own marks", () => {
    expect(invitedChat(invited(1))).toBe(-100123);
    expect(markedAt(invited(2), "group_invited")).toBe(now - 2 * 3_600_000);
    expect(invitedChat("")).toBeNull();
  });
  it("reminds once after 3 hours, tells Re after a day, then stops", () => {
    expect(joinStep(invited(1), now)).toBeNull();
    expect(joinStep(invited(4), now)).toBe("nudge");
    expect(joinStep(`${invited(5)}\n[group_nudge ${at(1)}]`, now)).toBeNull();
    expect(joinStep(`${invited(25)}\n[group_nudge ${at(20)}]`, now)).toBe("alert");
    expect(joinStep(`${invited(30)}\n[group_nudge ${at(20)}]\n[group_alert ${at(2)}]`, now)).toBeNull();
    expect(joinStep(`${invited(30)}\n[group_joined ${at(2)}]`, now)).toBeNull();
  });
  it("greets by first name", () => {
    expect(inviteText("Mona Ali", false)).toContain("أهلاً Mona 🌸");
  });
});
