/**
 * The country price table moved out of PricingSection.tsx into stripePrices.ts
 * so the public pricing page and the admin bundle picker read one table.
 *
 * A move like that is only safe if it is provably a move. The literals below
 * are copied verbatim from PricingSection.tsx as it stood before the change
 * (git show d9f0a0b:src/components/PricingSection.tsx). If a price ever drifts,
 * these tests fail with the country and duration that changed.
 *
 * Deliberately duplicated data. This is the one place where a second copy earns
 * its keep: it is the control sample.
 */
import { describe, it, expect } from "vitest";
import {
  buildCountryLocalPrices,
  currencyChoicesFor,
  getBundleOptions,
  getCurrencyForCountry,
  tierCountries,
  COMMON_CURRENCIES,
  PRICED_COUNTRIES,
} from "@/lib/stripePrices";

// Rates refreshed 28 Dec 2026 at Re's request, in both places.
// --- verbatim from the pre-move PricingSection.tsx ---------------------------
const DURATION_ROWS = [
  { duration: "1 Month", classes: "4 classes" },
  { duration: "3 Months", classes: "12 classes" },
  { duration: "6 Months", classes: "24 classes" },
];

function mkLocal(currency: string, g: [number, number, number], p: [number, number, number]) {
  return {
    group: DURATION_ROWS.map((d, i) => ({ ...d, local: g[i], currency })),
    private: DURATION_ROWS.map((d, i) => ({ ...d, local: p[i], currency })),
  };
}

const ORIGINAL = {
  "Egypt":   mkLocal("EGP", [1200,  3300,   6100],  [2350,  6600,  11750]),
  "Morocco": mkLocal("MAD", [257, 720, 1340], [515, 1440, 2570]),
  "Tunisia": mkLocal("TND", [78, 218, 405], [156, 437, 780]),
  "Algeria": mkLocal("DZD", [3500, 9810, 18200], [7010, 19600, 35000]),
  "Libya":   mkLocal("LYD", [163, 457, 849], [326, 914, 1630]),
  "Jordan":  mkLocal("JOD", [17.7, 49.6, 92.2], [35.4, 99.3, 177]),
  "Iraq":    mkLocal("IQD", [37800, 106000, 197000], [75700, 212000, 378000]),

  "Malaysia":    mkLocal("MYR", [166, 457, 832], [333, 915, 1580]),
  "Indonesia":   mkLocal("IDR", [461000, 1291000, 2397000], [922000, 2581000, 4610000]),
  "Thailand":    mkLocal("THB", [1360, 3740, 6800], [2720, 7480, 12900]),
  "Vietnam":     mkLocal("VND", [648000, 1814000, 3370000], [1296000, 3629000, 6480000]),
  "Philippines": mkLocal("PHP", [1600, 4490, 8340], [3210, 8980, 16000]),
  "India":       mkLocal("INR", [2330, 6510, 12100], [4650, 13000, 23300]),
  "Pakistan":    mkLocal("PKR", [6920, 19400, 36000], [13800, 38700, 69200]),
  "Brazil":      mkLocal("BRL", [226, 621, 1130], [452, 1240, 2150]),
  "Mexico":      mkLocal("MXN", [794, 2180, 3970], [1590, 4370, 7550]),
  "Colombia":    mkLocal("COP", [136000, 374000, 681000], [272000, 749000, 1293000]),
  "Turkey":      mkLocal("TRY", [2070, 5680, 10300], [4130, 11400, 19600]),

  "UAE":            mkLocal("AED", [220,     624,    1100],   [440,    1210,    2130]),
  "Saudi Arabia":   mkLocal("SAR", [225,     638,    1125],   [450,    1238,    2175]),
  "Qatar":          mkLocal("QAR", [218,     619,    1092],   [436,    1200,    2110]),
  "Bahrain":        mkLocal("BHD", [22.6,   63.9,   112.8],  [45.1,   124.6,   218.5]),
  "Oman":           mkLocal("OMR", [23.1,   65.5,   115.5],  [46.2,   127,     223]),
  "Kuwait":         mkLocal("KWD", [18.7, 52.9, 93.4], [37.3, 103, 180]),
  "United Kingdom": mkLocal("GBP", [47, 133, 235], [94, 258, 454]),
  "Germany":        mkLocal("EUR", [56, 159, 280], [112, 308, 542]),
  "France":         mkLocal("EUR", [56, 159, 280], [112, 308, 542]),
  "Canada":         mkLocal("CAD", [86, 244, 430], [172, 473, 832]),
  "Australia":      mkLocal("AUD", [92, 261, 461], [184, 507, 891]),
  "Japan":          mkLocal("JPY", [9710, 27500, 48600], [19400, 53400, 93900]),
  "South Korea":    mkLocal("KRW", [80000, 227000, 400000], [160000, 440000, 774000]),
  "China":          mkLocal("CNY", [267, 735, 1340], [535, 1470, 2540]),
};

const ORIGINAL_TIER_COUNTRIES = {
  local: ["Egypt", "Morocco", "Tunisia", "Algeria", "Libya", "Jordan", "Lebanon", "Iraq", "Syria", "Sudan", "Yemen", "Indonesia", "Vietnam", "Philippines", "India", "Pakistan"],
  regional: ["Malaysia", "China", "Thailand", "Brazil", "Mexico", "Colombia", "Argentina", "Turkey"],
  global: ["UAE", "Saudi Arabia", "Qatar", "Bahrain", "Oman", "Kuwait", "United States", "United Kingdom", "Germany", "France", "Hungary", "Canada", "Australia", "Japan", "South Korea"],
};
// ----------------------------------------------------------------------------

describe("the country price table survived the move intact", () => {
  it("matches the pre-move literals exactly, country for country", () => {
    expect(buildCountryLocalPrices()).toEqual(ORIGINAL);
  });

  it("covers the same countries, no more and no fewer", () => {
    expect(Object.keys(buildCountryLocalPrices()).sort()).toEqual(Object.keys(ORIGINAL).sort());
  });

  it("keeps the tier-to-country map PricingSection used", () => {
    expect(tierCountries).toEqual(ORIGINAL_TIER_COUNTRIES);
  });
});

describe("getCurrencyForCountry", () => {
  it("returns the local currency where one exists", () => {
    expect(getCurrencyForCountry("Egypt")).toBe("EGP");
    expect(getCurrencyForCountry("Saudi Arabia")).toBe("SAR");
    expect(getCurrencyForCountry("Malaysia")).toBe("MYR");
  });

  it("returns null for a country priced only in USD, and for nothing at all", () => {
    // Deliberately omitted upstream as unstable currencies.
    expect(getCurrencyForCountry("Lebanon")).toBeNull();
    expect(getCurrencyForCountry("United States")).toBeNull();
    expect(getCurrencyForCountry(null)).toBeNull();
    expect(getCurrencyForCountry("Atlantis")).toBeNull();
  });
});

describe("getBundleOptions", () => {
  it("offers six bundles — three durations across group and private", () => {
    const opts = getBundleOptions("Egypt");
    expect(opts).toHaveLength(6);
    expect(opts.filter(o => o.classType === "group")).toHaveLength(3);
    expect(opts.filter(o => o.classType === "private")).toHaveLength(3);
  });

  it("prices Egypt in EGP, matching the live egp_prices rows", () => {
    const opts = getBundleOptions("Egypt");
    const find = (t: string, m: number) => opts.find(o => o.classType === t && o.months === m)!;
    expect(find("group", 1)).toMatchObject({ price: 1200, currency: "EGP", classes: 4 });
    expect(find("group", 3)).toMatchObject({ price: 3300, currency: "EGP", classes: 12 });
    expect(find("group", 6)).toMatchObject({ price: 6100, currency: "EGP", classes: 24 });
    expect(find("private", 1)).toMatchObject({ price: 2350, currency: "EGP", classes: 4 });
    expect(find("private", 3)).toMatchObject({ price: 6600, currency: "EGP", classes: 12 });
    expect(find("private", 6)).toMatchObject({ price: 11750, currency: "EGP", classes: 24 });
  });

  it("prices the same six in SAR for Saudi Arabia — no conversion, its own numbers", () => {
    const opts = getBundleOptions("Saudi Arabia");
    expect(opts.every(o => o.currency === "SAR")).toBe(true);
    expect(opts.find(o => o.classType === "private" && o.months === 3)!.price).toBe(1238);
  });

  it("falls back to the USD tier price where a country has no local row", () => {
    const opts = getBundleOptions("United States");
    expect(opts).toHaveLength(6);
    expect(opts.every(o => o.currency === "USD")).toBe(true);
    expect(opts.every(o => o.isLocal === false)).toBe(true);
    // Global tier, private 3 months.
    expect(opts.find(o => o.classType === "private" && o.months === 3)!.price).toBe(330);
  });

  it("marks local rows as local", () => {
    expect(getBundleOptions("Egypt").every(o => o.isLocal)).toBe(true);
  });

  it("returns nothing for an unknown or absent country, so the picker offers Custom only", () => {
    expect(getBundleOptions("Atlantis")).toEqual([]);
    expect(getBundleOptions(null)).toEqual([]);
    expect(getBundleOptions("")).toEqual([]);
  });

  it("gives every option a stable, unique key", () => {
    const keys = getBundleOptions("Egypt").map(o => o.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys).toContain("Egypt|private|3");
  });

  it("always uses 4 classes a month, the rule the live enrollments follow", () => {
    for (const country of ["Egypt", "Malaysia", "Japan"]) {
      for (const o of getBundleOptions(country)) {
        expect(o.classes).toBe(o.months * 4);
      }
    }
  });
});

describe("PRICED_COUNTRIES", () => {
  it("lists every country from every tier, sorted", () => {
    const expected = Object.values(ORIGINAL_TIER_COUNTRIES).flat().sort((a, b) => a.localeCompare(b));
    expect(PRICED_COUNTRIES).toEqual(expected);
  });
});

describe("currencyChoicesFor", () => {
  it("always offers the currencies Klovers actually takes", () => {
    for (const c of COMMON_CURRENCIES) {
      expect(currencyChoicesFor("Egypt")).toContain(c);
    }
    expect(COMMON_CURRENCIES).toEqual(["EGP", "USD", "SAR", "AED", "MYR", "EUR"]);
  });

  it("does not duplicate a common currency that is also the country's", () => {
    const out = currencyChoicesFor("Egypt");
    expect(out.filter(c => c === "EGP")).toHaveLength(1);
    expect(new Set(out).size).toBe(out.length);
  });

  it("adds the country's own currency when it is outside the common list", () => {
    // The catalogue can price a Japanese bundle in JPY; a picker that could not
    // show JPY would drop the value rather than prevent a typo.
    expect(currencyChoicesFor("Japan")).toContain("JPY");
    expect(currencyChoicesFor("Morocco")).toContain("MAD");
    expect(currencyChoicesFor("Indonesia")).toContain("IDR");
  });

  it("keeps whatever is already selected, so an existing bundle never loses its currency", () => {
    expect(currencyChoicesFor("Egypt", "KWD")).toContain("KWD");
    expect(currencyChoicesFor(null, "BHD")).toContain("BHD");
  });

  it("ignores a malformed current value rather than offering it", () => {
    expect(currencyChoicesFor("Egypt", "egp")).not.toContain("egp");
    expect(currencyChoicesFor("Egypt", "")).toEqual([...COMMON_CURRENCIES]);
    expect(currencyChoicesFor("Egypt", null)).toEqual([...COMMON_CURRENCIES]);
  });

  it("falls back to the common list for a country with no local currency", () => {
    // United States is priced in USD, which is already common.
    expect(currencyChoicesFor("United States")).toEqual([...COMMON_CURRENCIES]);
    expect(currencyChoicesFor("Atlantis")).toEqual([...COMMON_CURRENCIES]);
  });

  it("offers a currency for every country the catalogue can price", () => {
    // Guards the picker against a country whose bundle currency it cannot show.
    for (const country of PRICED_COUNTRIES) {
      const options = getBundleOptions(country);
      const choices = currencyChoicesFor(country);
      for (const o of options) {
        expect(choices).toContain(o.currency);
      }
    }
  });
});
