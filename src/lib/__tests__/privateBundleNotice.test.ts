import { describe, expect, it, vi } from "vitest";
import { bundleNoticeText, sendBundleNotice } from "../../../supabase/functions/_shared/privateBundleNotice";

const bundle = { total_classes: 8, total_price: 3000, currency: "EGP", paid_on: null, status: "active", voided_at: null };

function db(student: unknown, links: unknown[], bundles: unknown[]) {
  return {
    from: (table: string) => ({
      select: () => ({
        eq: () => table === "teacher_students"
          ? { maybeSingle: async () => ({ data: student }) }
          : Promise.resolve({ data: table === "telegram_links" ? links : bundles }),
      }),
    }),
  };
}

const run = async (student: unknown, links: unknown[], bundles: unknown[]) => {
  const send = vi.fn().mockResolvedValue(undefined);
  return { status: await sendBundleNotice(db(student, links, bundles), send, "s1"), send };
};

describe("private bundle notice", () => {
  const ready = { user_id: "u1" };
  const chat = [{ chat_id: 55 }];

  it("sends the first unpaid bundle to her private chat", async () => {
    const { status, send } = await run(ready, chat, [bundle]);
    expect(status).toBe("sent");
    expect(send).toHaveBeenCalledWith(55, bundleNoticeText(bundle));
  });

  it("stays quiet without an account, a private chat, or a bundle", async () => {
    expect((await run({ user_id: null }, chat, [bundle])).status).toBe("not_ready");
    expect((await run(ready, [{ chat_id: -5 }], [bundle])).status).toBe("not_ready");
    expect((await run(ready, chat, [])).status).toBe("no_bundle");
  });

  it("never chases a paid bundle or a renewal", async () => {
    expect((await run(ready, chat, [{ ...bundle, paid_on: "2026-12-22" }])).status).toBe("paid");
    expect((await run(ready, chat, [bundle, { ...bundle, status: "completed" }])).status).toBe("not_first");
  });

  it("asks only for what is left when part was paid before", () => {
    const text = bundleNoticeText({ total_classes: 16, total_price: 3200, credit_applied: 2188.5, currency: "EGP" });
    expect(text).toContain("المتبقي 1011.5 EGP");
    expect(bundleNoticeText(bundle)).not.toContain("المتبقي");
  });

  it("gives the Egyptian payment number only for EGP", () => {
    expect(bundleNoticeText(bundle)).not.toContain("101 000 3084");
    expect(bundleNoticeText(bundle)).toContain("01126762062");
    expect(bundleNoticeText({ ...bundle, currency: "USD" })).not.toContain("+20 101");
  });
});
