/** Days a group class nobody answered stays on the "confirm attendance" list. */
const OPEN_DAYS = 14;

/**
 * Does this unsettled group class still need the admin's decision?
 * Every group member gets an "absent" placeholder for each class ahead of
 * time, so an unsettled row alone means nothing: it counts when the student
 * answered it, or when the class is recent. Dates are YYYY-MM-DD, Cairo.
 */
export function needsAttendanceDecision(sessionDate: string | null, today: string, answered: boolean): boolean {
  if (!sessionDate || sessionDate > today) return false;
  if (answered) return true;
  const age = (Date.parse(`${today}T00:00:00Z`) - Date.parse(`${sessionDate}T00:00:00Z`)) / 86_400_000;
  return age <= OPEN_DAYS;
}
