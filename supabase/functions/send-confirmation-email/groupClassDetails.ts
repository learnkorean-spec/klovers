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
    if (p.template !== "payment_confirmed" || p.plan_type !== "group" || !p.enrollment_id) return;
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
