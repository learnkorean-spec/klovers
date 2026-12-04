import { describe, it, expect, vi } from "vitest";

vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));

import { buildCountryBreakdown, normaliseCountry, NO_COUNTRY } from "../useCountryBreakdown";

const since = "2026-11-27T00:00:00Z";

describe("normaliseCountry", () => {
  it("puts blanks and placeholders in one bucket", () => {
    expect(normaliseCountry("")).toBe(NO_COUNTRY);
    expect(normaliseCountry(null)).toBe(NO_COUNTRY);
    expect(normaliseCountry("Unknown")).toBe(NO_COUNTRY);
    expect(normaliseCountry("other")).toBe(NO_COUNTRY);
  });
  it("treats casing and spaces as the same country", () => {
    expect(normaliseCountry(" egypt ")).toBe("Egypt");
  });
});

describe("buildCountryBreakdown", () => {
  const profiles = [
    { user_id: "a", email: "a@x.com", country: "Egypt", created_at: "2026-12-01T00:00:00Z" },
    { user_id: "b", email: "b@x.com", country: "egypt", created_at: "2026-10-01T00:00:00Z" },
    { user_id: "c", email: "c@x.com", country: null, created_at: "2026-12-02T00:00:00Z" },
  ];
  it("counts each person once per stage and keeps no-country last", () => {
    const r = buildCountryBreakdown(
      profiles,
      [{ user_id: "a", email: null }, { user_id: "a", email: null }, { user_id: null, email: "C@x.com" }],
      [{ user_id: "a", payment_status: "PAID" }, { user_id: "a", payment_status: "PAID" }, { user_id: "b", payment_status: "PENDING_PAYMENT" }],
      since,
    );
    expect(r.rows.map(x => x.country)).toEqual(["Egypt", NO_COUNTRY]);
    expect(r.rows[0]).toMatchObject({ signups: 2, last7: 1, trials: 1, enrolled: 2, paid: 1 });
    expect(r.rows[1]).toMatchObject({ signups: 1, last7: 1, trials: 1 });
    expect(r.totalSignups).toBe(3);
    expect(r.withCountry).toBe(2);
  });
});
