// Everything a paid group student needs, in the one payment confirmation (Re,
// 29 Dec 2026: "all must be in the confirmation email"). Her seat is read here
// rather than passed in, because the payment is stamped before she is seated;
// by the time this runs the whole confirmation is saved. No seat yet, or any
// problem reading it: the letter goes out as before, without class details.
import { localToUTCISO } from "./templates/common.ts";
import type { EmailPayload } from "./templates/common.ts";
import { trialBotLink } from "../_shared/telegram.ts";

// deno-lint-ignore no-explicit-any
export async function addGroupClassDetails(supabase: any, p: EmailPayload): Promise<void> {
  try {
    if (p.template !== "payment_confirmed" || !p.enrollment_id) return;
    if (p.plan_type === "private") return await addPrivateClassDetails(supabase, p);
    if (p.plan_type !== "group") return;
    const { data: seat } = await supabase.from("pkg_group_members")
      .select("user_id, group_id").eq("enrollment_id", p.enrollment_id).eq("member_status", "active")
      .limit(1).maybeSingle();
    if (!seat) return;
    const { data: group } = await supabase.from("pkg_groups")
      .select("name, meeting_url, package_id, is_active").eq("id", seat.group_id).maybeSingle();
    if (!group?.is_active) return;
    const { data: pkg } = await supabase.from("schedule_packages")
      .select("day_of_week, start_time, timezone").eq("id", group.package_id).maybeSingle();
    if (!pkg) return;

    const tz = pkg.timezone || "Africa/Cairo";
    const time = String(pkg.start_time).slice(0, 5);
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(new Date());
    const { data: sessions } = await supabase.from("pkg_group_sessions")
      .select("session_date").eq("group_id", seat.group_id).gte("session_date", today)
      .order("session_date").limit(2);
    const next = (sessions ?? [])
      .map((s: { session_date: string }) => localToUTCISO(s.session_date, time, tz))
      .find((iso: string) => new Date(iso).getTime() > Date.now());

    let { data: link } = await supabase.from("telegram_links")
      .select("link_code, chat_id").eq("user_id", seat.user_id).maybeSingle();
    if (!link) {
      ({ data: link } = await supabase.from("telegram_links")
        .insert({ user_id: seat.user_id }).select("link_code, chat_id").maybeSingle());
    }

    const { data: books } = await supabase.from("book_assignments")
      .select("book_id").eq("user_id", seat.user_id).limit(1);

    p.has_book = (books?.length ?? 0) > 0;
    p.group_name = group.name;
    p.slot_day = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][pkg.day_of_week];
    p.slot_time = time;
    p.slot_timezone = tz;
    p.class_link_url = (group.meeting_url ?? "").trim() || undefined;
    p.first_class_date = next;
    p.telegram_url = link?.link_code && !link.chat_id ? trialBotLink(link.link_code) : undefined;
  } catch (e) {
    console.error("group class details not added:", e instanceof Error ? e.message : String(e));
  }
}

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/**
 * The same single letter for a private student (Re, 31 Dec 2026): her weekly
 * times in her own time zone, the class link, the bot and the book. A new
 * student may not have times yet, then only what exists is shown.
 */
// deno-lint-ignore no-explicit-any
async function addPrivateClassDetails(supabase: any, p: EmailPayload): Promise<void> {
  const { data: e } = await supabase.from("enrollments")
    .select("user_id, timezone").eq("id", p.enrollment_id).maybeSingle();
  if (!e) return;
  const [{ data: student }, { data: found }, { data: books }] = await Promise.all([
    supabase.from("teacher_students").select("id, meeting_url").eq("user_id", e.user_id).eq("status", "active").limit(1).maybeSingle(),
    supabase.from("telegram_links").select("link_code, chat_id").eq("user_id", e.user_id).limit(1).maybeSingle(),
    supabase.from("book_assignments").select("book_id").eq("user_id", e.user_id).limit(1),
  ]);
  p.has_book = (books?.length ?? 0) > 0;
  p.telegram_url = found?.link_code && !found.chat_id ? trialBotLink(found.link_code) : undefined;
  if (!student) return;
  p.class_link_url = (student.meeting_url ?? "").trim() || undefined;

  const { data: classes } = await supabase.from("teacher_student_classes")
    .select("weekday, start_time, timezone").eq("student_id", student.id).is("effective_to", null).order("weekday");
  const tz = e.timezone || "Africa/Cairo";
  p.slot_timezone = tz;
  p.private_times = (classes ?? []).map((c: { weekday: number; start_time: string; timezone: string }) =>
    weeklyTimeIn(c, tz));
}

/** A weekly class read on another clock: the next date it falls on decides the day. */
export function weeklyTimeIn(
  c: { weekday: number; start_time: string; timezone: string }, tz: string, now = new Date(),
): { day: string; time: string } {
  for (let i = 0; i < 7; i++) {
    const date = new Intl.DateTimeFormat("en-CA", { timeZone: c.timezone }).format(new Date(now.getTime() + i * 86_400_000));
    if (new Date(`${date}T12:00:00Z`).getUTCDay() !== c.weekday) continue;
    const at = new Date(localToUTCISO(date, c.start_time.slice(0, 5), c.timezone));
    return {
      day: new Intl.DateTimeFormat("en-US", { timeZone: tz, weekday: "long" }).format(at),
      time: new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit" }).format(at),
    };
  }
  return { day: DAYS[c.weekday], time: c.start_time.slice(0, 5) };
}
