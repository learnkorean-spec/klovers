import { afterEach, describe, expect, it, vi } from "vitest";
import { askWhichStudent, pickData, readPick, sendToPicked } from "../../../supabase/functions/_shared/suggestionStudent";

const SUG = "d542064a-068b-45bb-892c-648381a7546f";
const STU = "37d1b92a-24b5-4c0a-8f3a-17330d23c3fd";
const cfg = { bot_token: "t", admin_chat_id: "1", webhook_secret: "s" };
const row = {
  id: SUG, name: "Mervat", contact: "other@mail.com", source: "enroll", starts_at: "2026-12-25T14:00:00Z",
  duration_min: 60, timezone: "Africa/Cairo", status: "confirmed", user_id: null, student_notified_via: "email", meeting_url: "https://meet.google.com/x",
};

function setup(over = {}) {
  const updates: any[] = [];
  const calls: any[] = [];
  vi.stubGlobal("fetch", vi.fn(async (url: string, init: any) => {
    calls.push({ url, body: JSON.parse(init.body) });
    return new Response(JSON.stringify({ ok: true, result: {} }));
  }));
  const db = { from: (table: string) => {
    const q: any = {};
    for (const m of ["select", "not", "eq"]) q[m] = () => q;
    q.maybeSingle = async () => ({ data: { ...row, ...over }, error: null });
    q.update = (v: any) => { updates.push(v); return { eq: async () => ({ error: null }) }; };
    q.then = (res: any) => res({ data: table === "telegram_links" ? [{ chat_id: 99, teacher_students: { id: STU, full_name: "Mervat", user_id: "u1" } }] : [], error: null });
    return q;
  } };
  return { db, updates, calls };
}

describe("a confirmed time whose sender the bot does not know", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("fits the button in Telegram's 64 bytes and reads it back", () => {
    const data = pickData(SUG, STU);
    expect(data.length).toBeLessThanOrEqual(64);
    expect(readPick(data)).toEqual({ suggestionId: SUG, student: "37d1b92a" });
    expect(readPick("att:yes:x")).toBeNull();
  });

  it("asks Re, not the student", async () => {
    const { db, calls } = setup();
    expect(await askWhichStudent(db, cfg, row, true)).toBeNull();
    expect(calls).toHaveLength(1);
    expect(calls[0].body.chat_id).toBe("1");
    expect(calls[0].body.reply_markup.inline_keyboard[0][0].text).toBe("Mervat");
  });

  it("sends the picked student the message and links the request to her", async () => {
    const { db, calls, updates } = setup();
    expect(await sendToPicked(db, cfg, readPick(pickData(SUG, STU))!)).toContain("اتبعتت");
    expect(calls[0].body.chat_id).toBe(99);
    expect(calls[0].body.text).toContain("https://meet.google.com/x");
    expect(updates[0]).toMatchObject({ user_id: "u1", student_notified_via: "email,telegram" });
  });

  it("never sends twice", async () => {
    const { db, calls } = setup({ student_notified_via: "email,telegram" });
    await sendToPicked(db, cfg, readPick(pickData(SUG, STU))!);
    expect(calls).toHaveLength(0);
  });
});
