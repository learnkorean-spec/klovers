import { describe, expect, it } from "vitest";
import { koreanPrice, localPriceText, shopLocalText, USD_ONLY, USD_RATES } from "@/lib/localPrice";
import { packagePrice } from "@/lib/coursePackages";
import { PRICED_COUNTRIES, buildCountryLocalPrices, getCurrencyForCountry, getTierForCountry, tierPrices } from "@/lib/stripePrices";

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

describe("Korean and shop prices in the visitor's currency", () => {
  it("shows what the card really charges where checkout uses local currency", () => {
    expect(koreanPrice("Saudi Arabia", "group", 1)).toEqual({ shown: { amount: 225, currency: "SAR" }, charged: null });
    expect(koreanPrice("Egypt", "group", 1)).toEqual({ shown: { amount: 1200, currency: "EGP" }, charged: null });
  });
  it("converts, and keeps the USD charged, everywhere else", () => {
    expect(koreanPrice("Malaysia", "group", 1)).toEqual({ shown: { amount: 166, currency: "MYR" }, charged: { amount: 40, currency: "USD" } });
    expect(koreanPrice("Syria", "group", 1)).toEqual({ shown: { amount: 25, currency: "USD" }, charged: null });
  });
  it("never shows USD to a country that has a currency row", () => {
    for (const c of Object.keys(USD_RATES)) expect(koreanPrice(c, "private", 6)!.shown.currency).toBe(USD_RATES[c].currency);
  });
  it("adds a local line to shop prices outside Egypt", () => {
    expect(shopLocalText(700, "usd", false, false, "Saudi Arabia")).toBe("About 26.3 SAR");
    expect(shopLocalText(14900, "egp", true, false, "Saudi Arabia")).toBe("حوالي ١٠٫٤ ريال سعودي");
    expect(shopLocalText(700, "usd", false, false, "Egypt")).toBeNull();
    expect(shopLocalText(0, "usd", false, false, "China")).toBeNull();
  });
});

it("keeps the fixed Korean prices within 2% of the USD price", () => {
  for (const [c, r] of Object.entries(USD_RATES)) for (const t of ["group", "private"] as const) for (const [i, m] of ([1, 3, 6] as const).entries()) {
    const row = buildCountryLocalPrices()[c]; if (!row) continue;
    const usd = tierPrices[getTierForCountry(c)!][t][m];
    expect(Math.abs(row[t][i].local / (usd * r.rate) - 1), `${c} ${t} ${m}`).toBeLessThan(0.02);
  }
});
