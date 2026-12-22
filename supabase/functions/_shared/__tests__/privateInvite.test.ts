import { describe, expect, it } from "vitest";
import { sendBookingInvite } from "../privateInvite";

/** A tiny stand-in for the query builder: every filter is ignored, rows are given per table. */
function db(rows: Record<string, unknown[]>) {
  return {
    from(table: string) {
      const q: Record<string, unknown> = {
        then: (done: (v: unknown) => unknown) => done({ data: rows[table] ?? [] }),
      };
      for (const m of ["select", "eq", "in", "is", "limit", "update"]) q[m] = () => q;
      return q;
    },
  };
}

const student = { id: "s1", full_name: "Mervat", subject: "korean", user_id: "u1", booking_invite_sent_at: null };
const join = { chatId: -100, chatTitle: "Mervat Korean", userId: 5 };
const links = [{ teacher_student_id: "s1" }];

async function run(rows: Record<string, unknown[]>, at = join) {
  const sent: string[] = [];
  const result = await sendBookingInvite(db(rows), async (_c, text) => { sent.push(text); return true; }, at);
  return { result, sent };
}

describe("sendBookingInvite", () => {
  it("sends the booking steps when the student joins her own group", async () => {
    const { result, sent } = await run({ telegram_links: links, teacher_students: [student] });
    expect(result).toBe("sent");
    expect(sent[0]).toContain("https://kloversegy.com/enroll-now");
    expect(sent[0]).toContain("/login");
  });

  it("says nothing in another group, to a stranger, or to one who already booked", async () => {
    const base = { telegram_links: links, teacher_students: [student] };
    expect((await run(base, { ...join, chatTitle: "Sunday group" })).result).toBe("not_student");
    expect((await run({ teacher_students: [student] })).result).toBe("not_student");
    expect((await run({ ...base, enrollments: [{ id: "e1" }] })).result).toBe("has_booking");
    expect((await run({ ...base, student_bundles: [{ id: "b1" }] })).result).toBe("has_booking");
  });
});
