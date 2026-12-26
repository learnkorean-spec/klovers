import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { tierPrices } from "@/lib/stripePrices";

// The dollar checkout asked Stripe for price ids of another account and every
// payment failed with "No such price" (24 Dec 2026). It sends the amount itself
// now, so the amount must be the one the page shows.
const read = (f: string) => readFileSync(resolve(process.cwd(), f), "utf8");
const edge = read("supabase/functions/create-checkout/index.ts");
const hook = read("supabase/functions/stripe-webhook/index.ts");
const shown = (["local", "regional", "global"] as const).flatMap((t) =>
  (["group", "private"] as const).flatMap((c) => ([1, 3, 6] as const).map((d) => tierPrices[t][c][d])));

describe("dollar card checkout", () => {
  it("never asks Stripe for a stored price id", () => {
    expect(edge).not.toMatch(/price:\s*priceEntry\.priceId/);
  });
  it("charges the dollar amounts the site shows", () => {
    const charged = [...edge.matchAll(/priceId: "[^"]+", amount: (\d+)/g)].map((m) => Number(m[1]));
    expect(charged).toEqual(shown);
  });
  it("sends the plan the webhook reads back", () => {
    for (const key of ["tier: effectiveTier", "class_type: classType", "duration: String(duration)"]) expect(edge).toContain(key);
    const known = [...hook.matchAll(/"price_[^"]+": \{ tier: "\w+", classType: "\w+", duration: \d, amount: (\d+)/g)].map((m) => Number(m[1]));
    expect(known).toEqual(shown);
  });
  it("opens no payment page while payments cannot be recorded", () => {
    const guard = edge.indexOf('if (!Deno.env.get("STRIPE_WEBHOOK_SECRET"))');
    expect(guard).toBeGreaterThan(0);
    expect(guard).toBeLessThan(edge.indexOf("checkout.sessions.create"));
  });
});
