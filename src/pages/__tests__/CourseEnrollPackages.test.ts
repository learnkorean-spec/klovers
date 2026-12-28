import { describe, expect, it } from "vitest";
import { packageLabel, packagePrice } from "@/lib/coursePackages";
import { huUsdPrice } from "../../../supabase/functions/_shared/huGroup";

describe("course enrol packages (21 Dec 2026)", () => {
  it("prices Hungarian in EGP for Egypt and by tier elsewhere", () => {
    expect(packagePrice("hungarian", "group", 1, "Egypt")).toEqual({ amount: 1750, currency: "EGP" });
    expect(packagePrice("hungarian", "private", 1, "Malaysia")?.amount).toBe(80);
  });
  it("prices English and Arabic by their own table, in EGP for Egypt", () => {
    expect(packagePrice("english", "group", 1, "Egypt")).toEqual({ amount: 600, currency: "EGP" });
    expect(packagePrice("arabic", "private", 1, "Egypt")).toEqual({ amount: 2350, currency: "EGP" });
    expect(packagePrice("english", "group", 1, "United States")).toEqual({ amount: 50, currency: "USD" });
    expect(packagePrice("arabic", "group", 1, "Nowhere")).toBeNull();
  });
  it("charges a group seat on the card what the page showed", () => {
    for (const course of ["english", "arabic", "hungarian"] as const) {
      for (const country of ["Morocco", "India", "Malaysia", "China", "Saudi Arabia"]) {
        expect(huUsdPrice({ country, price_label: null }, course)).toBe(packagePrice(course, "group", 1, country)?.amount);
      }
    }
  });
  it("writes a label the bot reads back as the full package price", () => {
    const label = packageLabel({ amount: 162, currency: "USD" }, 3);
    expect(label).toBe("$162 · 3 months (12 classes)");
    expect(huUsdPrice({ country: "Germany", price_label: label }, "english")).toBe(162);
    expect(huUsdPrice({ country: "Germany", price_label: "$50 · 1 month (4 classes)" }, "english")).toBe(50);
    expect(huUsdPrice({ country: "Malaysia", price_label: null }, "hungarian")).toBe(40);
  });
});
