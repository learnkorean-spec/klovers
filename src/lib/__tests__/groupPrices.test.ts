import { describe, expect, it } from "vitest";
import { huUsdPrice } from "../../../supabase/functions/_shared/huGroup";
import { packagePrice } from "@/lib/coursePackages";
import { getPriceFor, tierCountries } from "@/lib/stripePrices";

describe("prices after the 28 Dec 2026 fairness check", () => {
  it("the bot and the card charge a group seat what the page shows, in every country", () => {
    for (const course of ["english", "arabic", "hungarian"] as const) {
      for (const country of Object.values(tierCountries).flat().filter((c) => c !== "Egypt")) {
        expect(huUsdPrice({ country, price_label: null }, course), `${course} ${country}`).toBe(packagePrice(course, "group", 1, country)?.amount);
      }
    }
  });
  it("leaves Korean in Egypt alone", () => {
    expect([1, 3, 6].map((m) => getPriceFor("Egypt", "", "group", m as 1)?.amount)).toEqual([1200, 3300, 6100]);
    expect([1, 3, 6].map((m) => getPriceFor("Egypt", "", "private", m as 1)?.amount)).toEqual([2350, 6600, 11750]);
  });
  it("charges Korean in China in dollars, at the middle price", () => {
    expect(getPriceFor("China", "", "group", 1)).toEqual({ amount: 40, currency: "USD" });
    expect(getPriceFor("India", "", "group", 1)).toEqual({ amount: 25, currency: "USD" });
  });
});
