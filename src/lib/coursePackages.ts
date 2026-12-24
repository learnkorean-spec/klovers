import { tierCountries, tierPrices, DURATION_CLASSES, type ClassType, type Duration, type TierKey } from "@/lib/stripePrices";

/** Hungarian monthly prices. Egypt pays in EGP (Re, 17 Dec 2026), every other country in USD. */
export const HUNGARIAN_EGP: Record<ClassType, number> = { group: 1750, private: 3250 };

export const HUNGARIAN_USD: Record<TierKey, Record<ClassType, number>> = {
  local: { group: 32, private: 60 },
  regional: { group: 40, private: 80 },
  global: { group: 60, private: 120 },
};

/** Courses sold on the /enroll/:course page (Re, 21 Dec 2026). */
export type PackageCourse = "hungarian" | "english" | "arabic";

type PriceRow = Record<ClassType, Record<Duration, number>>;

/**
 * English and Arabic prices (Re, 24 Dec 2026, after comparing the market:
 * project doc klovers-language-prices-research-2026-12-24). Egypt pays in EGP.
 * A price group not listed here keeps the canonical table (stripePrices.ts),
 * which Korean uses and which must not change with these.
 */
export const COURSE_EGP: Record<"english" | "arabic", PriceRow> = {
  english: { group: { 1: 900, 3: 2450, 6: 4550 }, private: { 1: 2000, 3: 5600, 6: 10000 } },
  arabic: { group: { 1: 1200, 3: 3300, 6: 6100 }, private: { 1: 2350, 3: 6600, 6: 11750 } },
};

export const COURSE_GLOBAL_USD: Record<"english" | "arabic", PriceRow> = {
  english: { group: { 1: 50, 3: 140, 6: 250 }, private: { 1: 90, 3: 250, 6: 435 } },
  arabic: { group: { 1: 60, 3: 170, 6: 300 }, private: { 1: 100, 3: 275, 6: 480 } },
};

const TIERS: TierKey[] = ["local", "regional", "global"];

/** Hungarian is sold by the month only; English and Arabic use the 1, 3 and 6 month table. */
export const durationsFor = (course: PackageCourse): Duration[] => (course === "hungarian" ? [1] : [1, 3, 6]);

export type PackagePrice = { amount: number; currency: "EGP" | "USD" };

export function packagePrice(course: PackageCourse, classType: ClassType, months: Duration, country: string): PackagePrice | null {
  const tier = TIERS.find((t) => tierCountries[t].includes(country));
  if (course === "hungarian") {
    if (country === "Egypt") return { amount: HUNGARIAN_EGP[classType] * months, currency: "EGP" };
    return tier ? { amount: HUNGARIAN_USD[tier][classType] * months, currency: "USD" } : null;
  }
  if (country === "Egypt") return { amount: COURSE_EGP[course][classType][months], currency: "EGP" };
  if (tier === "global") return { amount: COURSE_GLOBAL_USD[course][classType][months], currency: "USD" };
  return tier ? { amount: tierPrices[tier][classType][months], currency: "USD" } : null;
}

export function packageLabel(p: PackagePrice, months: Duration): string {
  const money = p.currency === "EGP" ? `${p.amount.toLocaleString("en-US")} EGP` : `$${p.amount}`;
  return `${money} · ${months} ${months === 1 ? "month" : "months"} (${DURATION_CLASSES[months]} classes)`;
}

