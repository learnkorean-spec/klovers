import type { CourseLanguage } from "@/lib/courses";

/** A weekly class as stored: weekday and clock time in `timezone`. */
export interface WeeklyClass {
  weekday: number;
  start_time: string;
  duration_minutes: number;
  timezone: string | null;
  effective_from?: string | null;
  effective_to?: string | null;
}

export type OtherCourse = Exclude<CourseLanguage, "korean">;

export interface CourseSeat {
  id: string;
  course: OtherCourse;
  level: number | string | null;
  track: string | null;
  day_of_week: number;
  start_time: string;
  timezone: string;
  duration_min: number;
  start_date: string | null;
  status: "reserved" | "payment_due" | "paid" | "active";
  pay_due_at: string | null;
  price_label: string | null;
  link_code: string | null;
  meeting_url: string | null;
}

/** What my_course() returns: does she study Korean, and which other language. */
export interface MyCourse {
  korean: boolean;
  other: OtherCourse | null;
  seats: CourseSeat[];
}

const TEACHER_TZ = "Asia/Kuala_Lumpur";

/** A date and clock time in `tz`, as an instant. */
export function wallToInstant(date: string, time: string, tz: string): Date {
  const guess = Date.parse(`${date}T${time.slice(0, 5)}:00Z`);
  const offset = (at: number) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
      timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit",
    }).formatToParts(new Date(at)).map((x) => [x.type, x.value]));
    return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - at;
  };
  return new Date(guess - offset(guess - offset(guess)));
}

/** The next classes from weekly rows, inside each row's own start and end dates. */
export function nextClasses(rows: WeeklyClass[], limit = 4, now = new Date()): Date[] {
  const out: Date[] = [];
  const start = Date.parse(`${now.toISOString().slice(0, 10)}T00:00:00Z`) - 86_400_000;
  for (let d = 0; d < 120; d++) {
    const day = new Date(start + d * 86_400_000);
    const date = day.toISOString().slice(0, 10);
    for (const r of rows) {
      if (r.weekday !== day.getUTCDay()) continue;
      if ((r.effective_from && date < r.effective_from) || (r.effective_to && date > r.effective_to)) continue;
      const at = wallToInstant(date, r.start_time, r.timezone || TEACHER_TZ);
      if (at.getTime() + r.duration_minutes * 60_000 > now.getTime()) out.push(at);
    }
  }
  return out.sort((a, b) => a.getTime() - b.getTime()).slice(0, limit);
}
