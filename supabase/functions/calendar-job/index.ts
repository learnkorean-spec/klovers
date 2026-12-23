// Called by Re's Google Apps Script (scripts/calendar-apps-script.gs). Given a
// one-time code made moments earlier by runConfirmed, returns the weekly classes
// to put on her calendar. No login: the code is the permission, it works once
// and expires after 10 minutes.
import { createClient } from "npm:@supabase/supabase-js@2.57.2";
import { groupClass } from "../_shared/bookingFollowups.ts";
import { afterFirst, suggestionJob } from "../_shared/suggestionCalendar.ts";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const { nonce } = await req.json().catch(() => ({}));
  if (typeof nonce !== "string" || !UUID.test(nonce)) return json({ error: "bad request" }, 400);
  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  const { data: claimed } = await supabase.from("calendar_jobs")
    .update({ used_at: new Date().toISOString() })
    .eq("nonce", nonce).is("used_at", null)
    .gt("created_at", new Date(Date.now() - 10 * 60_000).toISOString())
    .select("enrollment_id, student_id, suggestion_id, pkg_group_id");
  const job = claimed?.[0];
  if (!job) return json({ error: "not found" }, 404);

  if (job.suggestion_id) {
    const { data: row } = await supabase.from("time_suggestions").select("*").eq("id", job.suggestion_id).maybeSingle();
    return row ? json(suggestionJob(row)) : json({ error: "not found" }, 404);
  }

  // A started group class without a room (bookingFollowups.groupRooms).
  if (job.pkg_group_id) {
    const { data: g, error } = await supabase.from("pkg_groups")
      .select("id, name, meeting_url, start_date, schedule_packages(day_of_week, start_time, duration_min)").eq("id", job.pkg_group_id).maybeSingle();
    if (error || !g?.start_date) return json({ error: "not found" }, 404);
    const p = g.schedule_packages as unknown as { day_of_week: number; start_time: string; duration_min: number | null };
    return json({
      title: `Klovers group: ${g.name}`, meeting_url: g.meeting_url,
      classes: [groupClass(g.id, g.start_date, p.day_of_week, p.start_time, p.duration_min ?? 60)],
    });
  }

  const { data: student } = await supabase.from("teacher_students")
    .select("full_name, subject, meeting_url").eq("id", job.student_id).maybeSingle();
  const { data: classes } = await supabase.from("teacher_student_classes")
    .select("id, weekday, start_time, duration_minutes, effective_from, effective_to")
    .eq("note", `enrollment:${job.enrollment_id}`);
  if (!student) return json({ error: "not found" }, 404);
  // Booked from a suggested time: that first class is on the calendar already,
  // so the weekly event starts the week after it.
  const { data: booking } = await supabase.from("enrollments").select("admin_notes").eq("id", job.enrollment_id).maybeSingle();
  const from = booking?.admin_notes?.match(/\[suggestion ([0-9a-f-]{36})\]/)?.[1];
  if (from) {
    const { data: first } = await supabase.from("time_suggestions").select("starts_at, calendar_added_at").eq("id", from).maybeSingle();
    if (first?.calendar_added_at) for (const c of classes ?? []) c.effective_from = afterFirst(c, first.starts_at);
  }
  return json({
    title: `${student.full_name} private ${student.subject}`,
    meeting_url: student.meeting_url,
    classes: classes ?? [],
  });
});
