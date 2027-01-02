/**
 * Egypt's next clock change. Klovers classes are anchored to Cairo and private
 * lessons to Malaysia, so an hour that is free today can clash after it. The
 * date used to be written in the code (30 Oct 2026) and went stale the day it
 * passed; now it is read from the time zone data.
 */
const offsetHours = (at: Date): number => {
  const part = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Cairo", timeZoneName: "longOffset" })
    .formatToParts(at).find((p) => p.type === "timeZoneName")?.value ?? "";
  const m = /([+-])(\d{2}):?(\d{2})?/.exec(part);
  return m ? (m[1] === "-" ? -1 : 1) * (Number(m[2]) + Number(m[3] ?? 0) / 60) : 0;
};

export interface ClockChange {
  /** "30 Apr": the first day on the new time. */
  label: string;
  /** The first Sunday after it, YYYY-MM-DD: a whole week on the new time. */
  sunday: string;
}

/** Null when no change is coming in the next year. */
export function nextCairoClockChange(from: Date = new Date()): ClockChange | null {
  const noon = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate(), 12));
  const now = offsetHours(noon);
  for (let i = 1; i <= 370; i++) {
    const d = new Date(noon.getTime() + i * 86_400_000);
    if (offsetHours(d) === now) continue;
    const label = d.toLocaleDateString("en-GB", { timeZone: "UTC", day: "numeric", month: "short" });
    const sunday = new Date(d.getTime() + ((7 - d.getUTCDay()) % 7) * 86_400_000).toISOString().slice(0, 10);
    return { label, sunday };
  }
  return null;
}
