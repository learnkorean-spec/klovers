const DAY_SLUGS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

/**
 * Direct invitation link for one group class, e.g.
 * https://kloversegy.com/join/hangul-friday. Handled by JoinSlotPage, which
 * looks the class up live, so the link keeps working when a time changes.
 * Returns null when the level or day is unknown (nothing to link to).
 */
export function joinLinkFor(level: string | null | undefined, dayOfWeek: number | null | undefined, origin = "https://kloversegy.com"): string | null {
  if (!level || dayOfWeek == null || dayOfWeek < 0 || dayOfWeek > 6) return null;
  return `${origin}/join/${level.toLowerCase()}-${DAY_SLUGS[dayOfWeek]}`;
}
