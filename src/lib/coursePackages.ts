import { HUNGARIAN_EGP, HUNGARIAN_USD } from "@/components/HungarianPricing";
import { tierCountries, tierPrices, DURATION_CLASSES, type ClassType, type Duration, type TierKey } from "@/lib/stripePrices";

/** Courses sold on the /enroll/:course page (Re, 21 Dec 2026). */
export type PackageCourse = "hungarian" | "english" | "arabic";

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
  return tier ? { amount: tierPrices[tier][classType][months], currency: "USD" } : null;
}

export function packageLabel(p: PackagePrice, months: Duration): string {
  const money = p.currency === "EGP" ? `${p.amount.toLocaleString("en-US")} EGP` : `$${p.amount}`;
  return `${money} · ${months} ${months === 1 ? "month" : "months"} (${DURATION_CLASSES[months]} classes)`;
}

