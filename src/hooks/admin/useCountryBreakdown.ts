/**
 * Signups, trials and enrolments grouped by country, for /admin/activity.
 *
 * Read-only and computed in the browser from three paged reads, the same
 * way useWeekReview works, so this screen cannot disagree with the others
 * about who counts as "a signup". A profile with no country, or a country
 * that is a placeholder ("Unknown", "Other"), is counted under one honest
 * bucket, NO_COUNTRY, rather than hidden: the size of that bucket is the
 * first thing worth seeing.
 *
 * Joined on profiles.user_id. A trial booking without a user_id falls back
 * to its email, because guests book before they sign up.
 */
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { fetchAllPages } from "@/lib/fetchAllPages";

export const NO_COUNTRY = "No country";

export interface CountryRow {
  country: string;
  signups: number;
  last7: number;
  trials: number;
  enrolled: number;
  paid: number;
}

export interface CountryBreakdown {
  rows: CountryRow[];
  totalSignups: number;
  withCountry: number;
}

/** Cities people typed in the country box. */
const EGYPT_CITIES = new Set(["cairo", "giza", "alexandria", "ismailia", "suez", "port said", "mansoura", "tanta", "zagazig", "assiut", "luxor", "aswan"]);

/** "  egypt " and "Egypt" are one country; placeholders are no country. */
export function normaliseCountry(raw: string | null | undefined): string {
  const t = (raw ?? "").trim();
  if (!t) return NO_COUNTRY;
  const lower = t.toLowerCase();
  if (lower === "unknown" || lower === "other" || lower === "n/a") return NO_COUNTRY;
  if (EGYPT_CITIES.has(lower)) return "Egypt";
  return t.charAt(0).toUpperCase() + t.slice(1);
}

interface ProfileRow { user_id: string | null; email: string | null; country: string | null; created_at: string }
interface BookingRow { user_id: string | null; email: string | null }
interface EnrollmentRow { user_id: string | null; payment_status: string | null }

export function buildCountryBreakdown(
  profiles: ProfileRow[],
  bookings: BookingRow[],
  enrollments: EnrollmentRow[],
  sinceIso: string,
): CountryBreakdown {
  const byUser = new Map<string, string>();
  const byEmail = new Map<string, string>();
  const map = new Map<string, CountryRow>();
  const row = (country: string): CountryRow => {
    const key = country.toLowerCase();
    let r = map.get(key);
    if (!r) {
      r = { country, signups: 0, last7: 0, trials: 0, enrolled: 0, paid: 0 };
      map.set(key, r);
    }
    return r;
  };

  for (const p of profiles) {
    const c = normaliseCountry(p.country);
    if (p.user_id) byUser.set(p.user_id, c);
    if (p.email) byEmail.set(p.email.toLowerCase(), c);
    const r = row(c);
    r.signups += 1;
    if (p.created_at >= sinceIso) r.last7 += 1;
  }

  // One person counts once per stage, however many bookings or packages.
  const trialSeen = new Set<string>();
  for (const b of bookings) {
    const c = (b.user_id && byUser.get(b.user_id)) || (b.email && byEmail.get(b.email.toLowerCase()));
    if (!c) continue;
    const who = b.user_id ?? (b.email ?? "").toLowerCase();
    if (trialSeen.has(who)) continue;
    trialSeen.add(who);
    row(c).trials += 1;
  }

  const enrolledSeen = new Set<string>();
  const paidSeen = new Set<string>();
  for (const e of enrollments) {
    if (!e.user_id) continue;
    const c = byUser.get(e.user_id);
    if (!c) continue;
    if (!enrolledSeen.has(e.user_id)) { enrolledSeen.add(e.user_id); row(c).enrolled += 1; }
    if (e.payment_status === "PAID" && !paidSeen.has(e.user_id)) { paidSeen.add(e.user_id); row(c).paid += 1; }
  }

  const rows = [...map.values()].sort((a, b) => {
    // The "no country" bucket is a to-do, not a market: it goes last.
    if (a.country === NO_COUNTRY) return 1;
    if (b.country === NO_COUNTRY) return -1;
    return b.signups - a.signups || a.country.localeCompare(b.country);
  });
  const totalSignups = rows.reduce((n, r) => n + r.signups, 0);
  const noCountry = rows.find(r => r.country === NO_COUNTRY)?.signups ?? 0;
  return { rows, totalSignups, withCountry: totalSignups - noCountry };
}

export function useCountryBreakdown(days = 7) {
  return useQuery({
    queryKey: ["admin", "country-breakdown", days],
    queryFn: async (): Promise<CountryBreakdown> => {
      const since = new Date(Date.now() - days * 86400000).toISOString();
      const [profilesRes, bookingsRes, enrollmentsRes] = await Promise.all([
        fetchAllPages<ProfileRow>((f, t) => supabase
          .from("profiles")
          .select("id, user_id, email, country, created_at")
          .order("id")
          .range(f, t) as never),
        fetchAllPages<BookingRow>((f, t) => supabase
          .from("trial_bookings")
          .select("id, user_id, email")
          .neq("status", "cancelled")
          .order("id")
          .range(f, t) as never),
        fetchAllPages<EnrollmentRow>((f, t) => supabase
          .from("enrollments")
          .select("id, user_id, payment_status")
          .is("deleted_at", null)
          .order("id")
          .range(f, t) as never),
      ]);
      for (const r of [profilesRes, bookingsRes, enrollmentsRes]) {
        if (r.error) throw new Error(r.error.message);
      }
      return buildCountryBreakdown(profilesRes.data, bookingsRes.data, enrollmentsRes.data, since);
    },
    staleTime: 60_000,
  });
}
