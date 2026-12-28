import { wallToInstant } from "@/lib/courseClasses";

export interface ClassInput {
  key: string; kind: "private" | "group" | "trial"; title: string; detail: string;
  /** Wall time in `tz`. */
  date: string; time: string; tz: string; minutes: number; link: string | null;
}
export interface NextClass extends ClassInput { at: Date; ends: Date }

/** Classes that are not over yet and start within `hours`, soonest first. Classmates in one room are one class. */
export function nextClasses(rows: ClassInput[], now = new Date(), hours = 48): NextClass[] {
  const seen = new Map<string, NextClass>();
  for (const r of rows) {
    const at = wallToInstant(r.date, r.time, r.tz);
    if (Number.isNaN(at.getTime())) continue;
    const ends = new Date(at.getTime() + r.minutes * 60_000);
    if (ends <= now || at.getTime() > now.getTime() + hours * 3_600_000) continue;
    const id = r.kind === "private" && r.link ? `${at.getTime()}|${r.link}` : r.key;
    const first = seen.get(id);
    if (first) { if (!first.title.includes(r.title)) first.title += `, ${r.title}`; } else seen.set(id, { ...r, at, ends });
  }
  return [...seen.values()].sort((a, b) => a.at.getTime() - b.at.getTime());
}

/** Dates of a weekly class around now (yesterday to two days ahead), in its own calendar. */
export function weeklyDates(dayOfWeek: number, now = new Date()): string[] {
  return [-1, 0, 1, 2, 3].map((n) => new Date(now.getTime() + n * 86_400_000))
    .filter((d) => d.getUTCDay() === dayOfWeek).map((d) => d.toISOString().slice(0, 10));
}
