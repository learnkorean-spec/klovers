import { describe, expect, it } from "vitest";
import { packageLabel, packagePrice } from "@/lib/coursePackages";
import { huUsdPrice } from "../../../supabase/functions/_shared/huGroup";

describe("course enrol packages (21 Dec 2026)", () => {
  it("prices Hungarian in EGP for Egypt and by tier elsewhere", () => {
    expect(packagePrice("hungarian", "group", 1, "Egypt")).toEqual({ amount: 1750, currency: "EGP" });
    expect(packagePrice("hungarian", "private", 1, "Malaysia")?.amount).toBe(80);
  });
  it("prices English and Arabic from the canonical table", () => {
    expect(packagePrice("english", "group", 1, "United States")).toEqual({ amount: 60, currency: "USD" });
    expect(packagePrice("arabic", "group", 3, "Germany")?.currency).toBe("USD");
    expect(packagePrice("arabic", "group", 1, "Nowhere")).toBeNull();
  });
  it("writes a label the bot reads back as the full package price", () => {
    const label = packageLabel({ amount: 162, currency: "USD" }, 3);
    expect(label).toBe("$162 · 3 months (12 classes)");
    expect(huUsdPrice({ country: "Germany", price_label: label }, "english")).toBe(162);
    expect(huUsdPrice({ country: "Germany", price_label: "$60 · 1 month (4 classes)" }, "english")).toBe(60);
    expect(huUsdPrice({ country: "Malaysia", price_label: null }, "hungarian")).toBe(40);
  });
});
