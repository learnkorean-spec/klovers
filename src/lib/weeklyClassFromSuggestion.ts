// A confirmed "private_weekly" pick becomes a weekly class, stored on the
// teacher's own clock like every class Re adds by hand.

export function weeklyClassFromSuggestion(startsAt: string, timeZone: string) {
  const at = new Date(startsAt);
  const date = at.toLocaleDateString("en-CA", { timeZone });
  const [y, m, d] = date.split("-").map(Number);
  return {
    weekday: new Date(Date.UTC(y, m - 1, d)).getUTCDay(),
    start_time: at.toLocaleTimeString("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }),
    effective_from: date,
  };
}
