import { afterEach, describe, expect, it, vi } from "vitest";
import { handleProfileTap, handleProfileText, nextField, question, readPhone, startProfileAsk } from "../../../supabase/functions/_shared/profileAsk";

const empty = { country: null, phone: null, level: null, focus: null, hasPrivate: true, korean: true };

describe("what the bot asks for", () => {
  it("asks only what is missing, in order, and never what was skipped", () => {
    expect(nextField(empty, [])).toBe("country");
    expect(nextField({ ...empty, country: "Egypt", phone: "+20" }, [])).toBe("level");
    expect(nextField({ ...empty, country: "Egypt", phone: "+20", level: "level_3" }, [])).toBe("focus");
    expect(nextField(empty, ["country", "phone", "level", "focus"])).toBeNull();
    expect(nextField({ ...empty, country: "Egypt", phone: "+20", korean: false, hasPrivate: false }, [])).toBeNull();
  });
  it("always offers Skip, inside Telegram's 64 bytes", () => {
    for (const f of ["country", "phone", "level", "focus"] as const) {
      const all = question(f, false).reply_markup.inline_keyboard.flat();
      expect(all.map((b) => b.text)).toContain("تخطي");
      expect(all.every((b) => new TextEncoder().encode(b.callback_data).length <= 64)).toBe(true);
    }
  });
  it("reads a phone number and leaves ordinary messages alone", () => {
    expect(readPhone("+20 114 174 8048")).toBe("+201141748048");
    expect(readPhone("٠١١٤١٧٤٨٠٤٨")).toBe("01141748048");
    expect(readPhone("ممكن أغير الميعاد؟")).toBeNull();
    expect(readPhone("12")).toBeNull();
  });
});

describe("the conversation", () => {
  afterEach(() => vi.unstubAllGlobals());
  const make = (link: any, profile: any, booking: any = { id: "e1", level: "level_3", study_focus: null }) => {
    const sent: any[] = [];
    vi.stubGlobal("fetch", vi.fn(async (_u: string, i: any) => { sent.push(JSON.parse(i.body)); return new Response(JSON.stringify({ ok: true, result: {} })); }));
    const tables: Record<string, any> = { telegram_links: link, profiles: profile, enrollments: booking, teacher_students: { user_id: "u1", country: null, subject: "korean" } };
    const db = { from: (t: string) => {
      const q: any = {};
      for (const m of ["select", "eq", "gt", "is", "in", "order"]) q[m] = () => q;
      q.limit = async () => ({ data: tables[t] ? [tables[t]] : [], error: null });
      q.maybeSingle = async () => ({ data: tables[t], error: null });
      q.update = (v: any) => { Object.assign(tables[t], v); const r: any = Promise.resolve({ error: null }); r.eq = () => r; r.is = () => r; return r; };
      return q;
    } };
    return { db, sent, tables };
  };
  const link = () => ({ id: "l1", chat_id: 5, tg_user_id: 7, teacher_student_id: "t1", user_id: null, profile_step: null, profile_skipped: [] });
  const profile = () => ({ country: "", phone: null, level: null, course_level_key: null, timezone: null });

  it("goes from country to phone to what she studies for, then thanks her", async () => {
    const { db, sent, tables } = make(link(), profile());
    await startProfileAsk(db, "t", { studentId: "t1" });
    await handleProfileTap(db, "t", 5, 7, "pf:country:Egypt");
    expect(tables.profiles).toMatchObject({ country: "Egypt", timezone: "Africa/Cairo" });
    expect(await handleProfileText(db, "t", 5, 7, "هل الحصة الجمعة؟")).toBe(false);
    expect(await handleProfileText(db, "t", 5, 7, "+20 114 174 8048")).toBe(true);
    expect(await handleProfileText(db, "t", 5, 7, "سفر وعمل")).toBe(true);
    expect(tables.enrollments.study_focus).toBe("سفر وعمل");
    expect(sent).toHaveLength(4);
    expect(tables.telegram_links.profile_step).toBeNull();
  });
  it("stops at Skip all, and does not start again", async () => {
    const { db, sent } = make(link(), profile());
    await startProfileAsk(db, "t", { studentId: "t1" });
    expect(await handleProfileTap(db, "t", 5, 7, "pf:all:skip")).toContain("complete-profile");
    await startProfileAsk(db, "t", { studentId: "t1" });
    expect(sent).toHaveLength(1);
  });
  it("does not repeat a question that is still waiting", async () => {
    const { db, sent } = make({ ...link(), profile_step: "phone" }, profile());
    await startProfileAsk(db, "t", { studentId: "t1" });
    expect(sent).toHaveLength(0);
  });
});
