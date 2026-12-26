/**
 * The visitor's country, for the sign-up form, from their IP address.
 *
 * `/api/geo` (api/geo.js) answers with the two-letter code Vercel read from the
 * request. It is turned into an English country name here, because that is how
 * profiles.country is already written ("Egypt", "United States"). Any failure
 * (local dev has no /api, a blocker, a slow network) simply returns null: the
 * country is a nice-to-have and must never hold up or break a sign-up.
 *
 * This is an estimate. A VPN shows the VPN's country; the admin can correct it.
 */
export function countryNameFromCode(code: string | null | undefined): string | null {
  if (!code || !/^[A-Za-z]{2}$/.test(code)) return null;
  const upper = code.toUpperCase();
  // Vercel reports these for traffic it cannot place.
  if (upper === "XX" || upper === "T1") return null;
  try {
    const name = new Intl.DisplayNames(["en"], { type: "region" }).of(upper);
    return name && name !== upper ? name : null;
  } catch {
    return null;
  }
}

export async function fetchSignupCountry(timeoutMs = 2000): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch("/api/geo", { signal: controller.signal, cache: "no-store" });
    if (!res.ok) return null;
    const body = (await res.json()) as { code?: string | null };
    return countryNameFromCode(body?.code);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
