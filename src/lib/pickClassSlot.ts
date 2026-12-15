export interface ClassSlot { id: string; level: string; day_of_week: number; start_time: string }

const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

/**
 * The one active class that matches what the student booked. Null when the
 * booking is incomplete or ambiguous, so the admin picks in the Matcher.
 */
export function pickClassSlot(
  booking: { level?: string | null; preferred_day?: string | null; preferred_days?: string[] | null; preferred_time?: string | null },
  slots: ClassSlot[],
): ClassSlot | null {
  const day = DAYS.indexOf((booking.preferred_day || booking.preferred_days?.[0] || "").trim().toLowerCase());
  if (!booking.level || day < 0) return null;
  // Classes store "l1", bookings store "level_1".
  const key = (level: string) => level.replace(/^l(\d)$/, "level_$1");
  let matches = slots.filter(s => key(s.level) === key(booking.level!) && s.day_of_week === day);
  const time = booking.preferred_time?.match(/^\d{1,2}:\d{2}/)?.[0].padStart(5, "0");
  if (time) matches = matches.filter(s => s.start_time.startsWith(time));
  return matches.length === 1 ? matches[0] : null;
}
