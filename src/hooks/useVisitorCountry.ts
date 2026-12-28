import { useEffect, useState } from "react";
import { visitorCountry } from "@/lib/localPrice";
import { fetchSignupCountry } from "@/lib/signupCountry";

/** /api/geo names a few countries differently from the price table. */
const PRICE_NAME: Record<string, string> = { "United Arab Emirates": "UAE", "Türkiye": "Turkey" };

let asked: Promise<string> | null = null;
/** The visitor's country from the IP address, asked once per page load. "" when unknown. */
export const ipCountry = (): Promise<string> =>
  (asked ??= fetchSignupCountry().then((c) => (c ? PRICE_NAME[c] ?? c : "")));

/**
 * The country to price in: the time zone when it names one country, otherwise
 * the IP address (28 Dec 2026: Windows in Malaysia reports Asia/Singapore, so
 * the time zone alone showed no ringgit there). "" until known.
 */
export function useVisitorCountry(): string {
  const [country, setCountry] = useState(visitorCountry);
  useEffect(() => {
    if (country) return;
    let live = true;
    void ipCountry().then((c) => { if (live && c) setCountry(c); });
    return () => { live = false; };
  }, [country]);
  return country;
}
