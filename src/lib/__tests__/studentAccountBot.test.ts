import { describe, it, expect, vi } from "vitest";
import {
  askForEmailIfNoAccount, handleLogin, handleStudentAccountEmail,
} from "../../../supabase/functions/telegram-webhook/studentAccount";

/** Tiny chainable fake of the supabase calls the module makes. */
function fakeDb(opts: {
  links?: Array<{ teacher_student_id: string | null; user_id: string | null; tg_user_id: number | null }>;
  student?: { id: string; full_name: string; user_id: string | null } | null;
  profilesByEmail?: Array<{ user_id: string }>;
  profileEmail?: string | null;
  createError?: { message: string } | null;
}) {
  const updates: Array<{ table: string; values: unknown }> = [];
  const createUser = vi.fn(async () =>
    opts.createError ? { data: null, error: opts.createError } : { data: { user: { id: "u-new" } }, error: null });
  const generateLink = vi.fn(async () => ({ data: { properties: { action_link: "https://login.test/x" } }, error: null }));
  const db = {
    auth: { admin: { createUser, generateLink } },
    from(table: string) {
      const q: Record<string, unknown> = {};
      const chain = () => q;
      q.select = chain; q.eq = chain; q.is = chain; q.not = chain;
      q.ilike = chain;
      q.limit = () => Promise.resolve({ data: table === "telegram_links" ? opts.links ?? [] : opts.profilesByEmail ?? [] });
      q.maybeSingle = () => Promise.resolve({
        data: table === "teacher_students" ? opts.student ?? null : table === "profiles" ? { email: opts.profileEmail ?? null } : null,
      });
      q.update = (values: unknown) => { updates.push({ table, values }); return q; };
      q.then = (res: (v: unknown) => unknown) => Promise.resolve({ error: null }).then(res);
      return q;
    },
  };
  return { db, updates, createUser, generateLink };
}

const linkedRow = { teacher_student_id: "ts1", user_id: null, tg_user_id: 77 };
const student = { id: "ts1", full_name: "Mervat", user_id: null };

describe("student account from the Telegram bot", () => {
  it("ignores text that is not an email", async () => {
    const { db } = fakeDb({ links: [linkedRow], student });
    const send = vi.fn();
    expect(await handleStudentAccountEmail(db, "t", "admin", send, 1, { id: 77 }, "hello")).toBe(false);
    expect(send).not.toHaveBeenCalled();
  });

  it("does nothing for a chat that is not linked to a private student", async () => {
    const { db, createUser } = fakeDb({ links: [], student });
    expect(await handleStudentAccountEmail(db, "t", "admin", vi.fn(), 1, { id: 77 }, "a@b.co")).toBe(false);
    expect(createUser).not.toHaveBeenCalled();
  });

  it("does nothing when the student already has an account", async () => {
    const { db, createUser } = fakeDb({ links: [linkedRow], student: { ...student, user_id: "u1" } });
    expect(await handleStudentAccountEmail(db, "t", "admin", vi.fn(), 1, { id: 77 }, "a@b.co")).toBe(false);
    expect(createUser).not.toHaveBeenCalled();
  });

  it("never links or sends a sign-in link for an email that already has an account", async () => {
    const { db, createUser, generateLink } = fakeDb({
      links: [linkedRow], student, profilesByEmail: [{ user_id: "someone-else" }],
    });
    const send = vi.fn();
    expect(await handleStudentAccountEmail(db, "t", "admin", send, 1, { id: 77 }, "taken@x.co")).toBe(true);
    expect(createUser).not.toHaveBeenCalled();
    expect(generateLink).not.toHaveBeenCalled();
    expect(send).toHaveBeenCalledTimes(2);
    expect(send.mock.calls[1][1]).toBe("admin");
    expect(send.mock.calls.map(c => c[2]).join("\n")).not.toContain("https://login.test");
  });

  it("makes the account, ties it to the row, sends the sign-in link and tells Re", async () => {
    const { db, updates, createUser, generateLink } = fakeDb({ links: [linkedRow], student });
    const send = vi.fn();
    expect(await handleStudentAccountEmail(db, "t", "admin", send, 1, { id: 77, username: "mer" }, " Mervat@Mail.com ")).toBe(true);
    expect(createUser).toHaveBeenCalledOnce();
    expect(createUser.mock.calls[0][0]).toMatchObject({ email: "mervat@mail.com", email_confirm: true, user_metadata: { name: "Mervat" } });
    expect(updates.some(u => u.table === "teacher_students" && (u.values as { user_id?: string }).user_id === "u-new")).toBe(true);
    expect(generateLink).toHaveBeenCalledOnce();
    expect(send.mock.calls[0][1]).toBe(1);
    expect(send.mock.calls[0][2]).toContain("https://login.test/x");
    expect(send.mock.calls[1][1]).toBe("admin");
  });

  it("tells Re when the account could not be made and sends no link", async () => {
    const { db, generateLink } = fakeDb({ links: [linkedRow], student, createError: { message: "boom" } });
    const send = vi.fn();
    expect(await handleStudentAccountEmail(db, "t", "admin", send, 1, { id: 77 }, "a@b.co")).toBe(true);
    expect(generateLink).not.toHaveBeenCalled();
    expect(send.mock.calls[1][1]).toBe("admin");
  });

  it("ignores a chat whose linked Telegram user is someone else", async () => {
    const { db, createUser } = fakeDb({ links: [{ ...linkedRow, tg_user_id: 99 }], student });
    expect(await handleStudentAccountEmail(db, "t", "admin", vi.fn(), 1, { id: 77 }, "a@b.co")).toBe(false);
    expect(createUser).not.toHaveBeenCalled();
  });

  it("/login sends a fresh link only to a linked chat that has an account", async () => {
    const { db, generateLink } = fakeDb({
      links: [{ teacher_student_id: "ts1", user_id: null, tg_user_id: 77 }],
      student: { ...student, user_id: "u1" }, profileEmail: "mervat@mail.com",
    });
    const send = vi.fn();
    expect(await handleLogin(db, "t", send, 1, { id: 77 }, "/login")).toBe(true);
    expect(generateLink).toHaveBeenCalledOnce();
    expect(send.mock.calls[0][2]).toContain("https://login.test/x");

    const none = fakeDb({ links: [], student });
    const send2 = vi.fn();
    expect(await handleLogin(none.db, "t", send2, 1, { id: 77 }, "/login")).toBe(true);
    expect(none.generateLink).not.toHaveBeenCalled();

    expect(await handleLogin(db, "t", vi.fn(), 1, { id: 77 }, "hello")).toBe(false);
  });

  it("asks for the email only while the student has no account", async () => {
    const send = vi.fn();
    await askForEmailIfNoAccount(fakeDb({ student }).db, "t", send, 1, "ts1");
    expect(send).toHaveBeenCalledOnce();
    const send2 = vi.fn();
    await askForEmailIfNoAccount(fakeDb({ student: { ...student, user_id: "u1" } }).db, "t", send2, 1, "ts1");
    expect(send2).not.toHaveBeenCalled();
  });
});
