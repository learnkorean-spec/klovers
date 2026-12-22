import { afterEach, describe, expect, it, vi } from "vitest";
import { handlePhoneContact } from "../../../supabase/functions/_shared/studentPhone";

function db() {
  const update = vi.fn((_v: Record<string, unknown>) => ({ eq: async () => ({ error: null }) }));
  return {
    update,
    client: {
      from: (table: string) => ({
        update,
        select: () => ({
          eq: () => table === "telegram_links"
            ? Promise.resolve({ data: [{ teacher_student_id: "s1", user_id: null, tg_user_id: 7 }] })
            : { maybeSingle: async () => ({ data: { user_id: "u1", full_name: "Sara" } }) },
        }),
      }),
    },
  };
}

describe("shared phone number", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("saves only the sender's own number", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, json: async () => ({ ok: true, result: {} }) })));
    const other = db();
    expect(await handlePhoneContact(other.client, "t", "1", 7, 7, { user_id: 8, phone_number: "2010" })).toBe(false);
    expect(other.update).not.toHaveBeenCalled();

    const own = db();
    expect(await handlePhoneContact(own.client, "t", "1", 7, 7, { user_id: 7, phone_number: "201012345678" })).toBe(true);
    expect(own.update).toHaveBeenCalledWith({ phone: "+201012345678" });
  });
});
