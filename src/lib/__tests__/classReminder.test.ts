import { describe, expect, it } from "vitest";
import { groupReminders, joinNames, privateChatsOutsideGroup } from "../../../supabase/functions/_shared/classReminder";

const row = (id: string, name: string, chat: number, time = "22:30:00") => ({
  session_id: id, full_name: name, chat_id: chat, meeting_url: "https://meet.google.com/x",
  session_date: "2026-12-24", start_time: time, timezone: "Asia/Kuala_Lumpur",
});

describe("private class reminder", () => {
  it("sends one message to a shared group", () => {
    const out = groupReminders([row("1", "Solafa", -5), row("2", "Lamar", -5)]);
    expect(out).toHaveLength(1);
    expect(out[0].map((r) => r.session_id)).toEqual(["1", "2"]);
  });
  it("keeps other chats and other times apart", () => {
    expect(groupReminders([row("1", "A", -5), row("2", "B", 7), row("3", "A", -5, "23:30:00")])).toHaveLength(3);
  });
  it("joins names in the class language", () => {
    expect(joinNames(["Solafa", " Lamar "], "ar")).toBe("Solafa و Lamar");
    expect(joinNames(["Solafa", "Lamar"], "en")).toBe("Solafa and Lamar");
    expect(joinNames([""], "ar")).toBe("");
  });
  it("also reaches a student who never joined the group", async () => {
    const status = async (_c: number, u: number) => (u === 11 ? "member" : u === 22 ? "left" : null);
    const links = [{ chat_id: 11, tg_user_id: 11 }, { chat_id: 22, tg_user_id: null }, { chat_id: 33, tg_user_id: 33 }, { chat_id: -5, tg_user_id: null }];
    expect(await privateChatsOutsideGroup(-5, links, status)).toEqual([22]);
    expect(await privateChatsOutsideGroup(22, links, status)).toEqual([]);
  });
});
