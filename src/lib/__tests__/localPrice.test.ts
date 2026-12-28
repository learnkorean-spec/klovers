import { describe, expect, it } from "vitest";
import { localPriceText, USD_ONLY, USD_RATES } from "@/lib/localPrice";
import { packagePrice } from "@/lib/coursePackages";
import { PRICED_COUNTRIES, getCurrencyForCountry } from "@/lib/stripePrices";

describe("course prices in the visitor's currency", () => {
  it("covers every country a visitor can choose", () => {
    expect([...Object.keys(USD_RATES), ...USD_ONLY, "Egypt"].sort()).toEqual([...PRICED_COUNTRIES].sort());
  });
  it("uses the same currency as the Korean price table", () => {
    for (const [c, r] of Object.entries(USD_RATES)) {
      const known = getCurrencyForCountry(c);
      if (known) expect(r.currency).toBe(known);
    }
  });
  it("shows riyal and yuan, and leaves Egypt and the US alone", () => {
    const p = (c: string) => packagePrice("english", "group", 1, c)!;
    expect(localPriceText(p("Saudi Arabia"), "Saudi Arabia", false)).toBe("188 SAR");
    expect(localPriceText(p("Saudi Arabia"), "Saudi Arabia", true)).toBe("188 ريال سعودي");
    expect(localPriceText(p("China"), "China", false)).toBe("334 CNY");
    expect(localPriceText(p("Kuwait"), "Kuwait", true, true)).toBe("١٥٫٦ دينار كويتي");
    expect(localPriceText(p("Egypt"), "Egypt", false)).toBeNull();
    expect(localPriceText(p("United States"), "United States", false)).toBeNull();
  });
});
