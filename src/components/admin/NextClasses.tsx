import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Video } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TIMEZONE } from "@/constants/scheduling";
import { useMyStudents, useUpcomingScheduledSessions } from "@/hooks/admin/useMyStudents";
import { supabase } from "@/integrations/supabase/client";
import { nextClasses, weeklyDates, type ClassInput } from "@/lib/nextClasses";
import { getAdminTimezone } from "@/lib/viewerTimezone";

const cap = (s: string | null | undefined) => (s ? s[0].toUpperCase() + s.slice(1).replace("_", " ") : "");

async function loadGroupsAndTrials(): Promise<ClassInput[]> {
  const from = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
  const to = new Date(Date.now() + 3 * 86_400_000).toISOString().slice(0, 10);
  const [sessions, groups, packages, trials, booked, slots] = await Promise.all([
    supabase.from("pkg_group_sessions").select("id, group_id, session_date").gte("session_date", from).lte("session_date", to),
    supabase.from("pkg_groups").select("id, name, package_id, meeting_url").eq("is_active", true),
    supabase.from("schedule_packages").select("id, start_time, duration_min, timezone"),
    supabase.from("trial_slots").select("id, trial_date, start_time, duration_min, timezone, class_language, meeting_url")
      .eq("is_active", true).eq("lifecycle", "active").gte("trial_date", from).lte("trial_date", to),
    supabase.from("trial_bookings").select("trial_date, start_time").neq("status", "cancelled").gte("trial_date", from).lte("trial_date", to),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any).from("hu_group_slots").select("*").eq("is_active", true).eq("status", "live"),
  ]);
  for (const r of [sessions, groups, packages, trials, booked, slots]) if (r.error) throw r.error;

  const group = new Map((groups.data ?? []).map((g) => [g.id, g]));
  const pack = new Map((packages.data ?? []).map((p) => [p.id, p]));
  const out: ClassInput[] = [];
  for (const s of sessions.data ?? []) {
    const g = group.get(s.group_id);
    const p = g && pack.get(g.package_id as string);
    if (!g || !p?.start_time) continue;
    out.push({
      key: `g-${s.id}`, kind: "group", title: g.name, detail: "Korean group", date: s.session_date, time: p.start_time,
      tz: p.timezone || "Africa/Cairo", minutes: p.duration_min ?? 60, link: g.meeting_url,
    });
  }
  for (const t of trials.data ?? []) {
    if (!t.trial_date || !t.start_time) continue;
    const n = (booked.data ?? []).filter((b) => b.trial_date === t.trial_date && String(b.start_time).slice(0, 5) === String(t.start_time).slice(0, 5)).length;
    // A trial nobody booked is not a class she has to teach.
    if (n === 0) continue;
    out.push({
      key: `t-${t.id}`, kind: "trial", title: `Free trial (${cap(t.class_language) || "any language"})`, detail: `${n} booked`,
      date: t.trial_date, time: t.start_time, tz: t.timezone || "Africa/Cairo", minutes: t.duration_min ?? 30, link: t.meeting_url,
    });
  }
  type LiveSlot = {
    id: string; day_of_week: number; start_time: string; timezone: string; duration_min: number; start_date: string | null;
    meeting_url: string | null; course_language: string | null; track: string | null; level: string | null;
  };
  for (const s of (slots.data ?? []) as LiveSlot[]) {
    for (const date of weeklyDates(s.day_of_week)) {
      if (s.start_date && date < s.start_date) continue;
      out.push({
        key: `h-${s.id}-${date}`, kind: "group", title: [cap(s.course_language), cap(s.track), cap(s.level)].filter(Boolean).join(" "), detail: "Group",
        date, time: s.start_time, tz: s.timezone, minutes: s.duration_min, link: s.meeting_url,
      });
    }
  }
  return out;
}

const KIND = { private: "Private", group: "Group", trial: "Trial" } as const;

/** What she teaches in the next two days, all kinds together, in her own time, with the room one tap away. */
export default function NextClasses() {
  const tz = getAdminTimezone();
  const { data: students = [], isLoading: a } = useMyStudents();
  const { data: upcoming = [], isLoading: b } = useUpcomingScheduledSessions();
  const rest = useQuery({ queryKey: ["admin", "next-classes"], queryFn: loadGroupsAndTrials, staleTime: 60_000 });

  const list = useMemo(() => {
    const student = new Map(students.map((s) => [s.id, s]));
    const zone = new Map(students.flatMap((s) => s.classes.map((c) => [c.id, c] as const)));
    const priv: ClassInput[] = upcoming.flatMap((s) => {
      const st = student.get(s.student_id);
      if (!st) return [];
      const c = zone.get(s.class_id ?? "");
      return [{
        key: `p-${s.id}`, kind: "private" as const, title: st.full_name.trim().split(/\s+/)[0], detail: st.subject || "Private class",
        date: s.session_date, time: s.start_time, tz: c?.timezone || TIMEZONE, minutes: c?.duration_minutes ?? 60, link: st.meeting_url ?? null,
      }];
    });
    return nextClasses([...priv, ...(rest.data ?? [])]);
  }, [students, upcoming, rest.data]);

  if (a || b || rest.isLoading) return <Skeleton className="h-28 rounded-lg" />;
  if (rest.error) return <p role="alert" className="text-sm text-destructive">Could not load the group and trial classes. Open the week to see them.</p>;
  if (list.length === 0) {
    return <p className="text-sm text-muted-foreground">No classes in the next two days. <Link to="/admin/week" className="font-semibold text-foreground underline underline-offset-2">See the week</Link></p>;
  }

  const day = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: tz });
  const today = day(new Date());
  const tomorrow = day(new Date(Date.now() + 86_400_000));
  const clock = (d: Date) => d.toLocaleTimeString("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit" });

  return (
    <Card>
      <CardContent className="divide-y p-0">
        {list.map((c) => {
          const live = c.at <= new Date();
          const on = day(c.at);
          return (
            <div key={c.key} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3">
              <div className="w-24 shrink-0">
                <p className="text-lg font-bold leading-tight tabular-nums">{clock(c.at)}</p>
                <p className="text-xs text-muted-foreground">
                  {live ? "Now" : on === today ? "Today" : on === tomorrow ? "Tomorrow" : c.at.toLocaleDateString("en-GB", { timeZone: tz, weekday: "long" })}
                </p>
              </div>
              <div className="min-w-0 flex-1 basis-40">
                <p dir="auto" className="font-semibold">{c.title}</p>
                <p className="text-sm text-muted-foreground">{c.detail} · until {clock(c.ends)}</p>
              </div>
              <Badge variant="outline">{KIND[c.kind]}</Badge>
              {c.link ? (
                <Button asChild size="sm" variant={c === list[0] ? "default" : "outline"}>
                  <a href={c.link} target="_blank" rel="noopener noreferrer"><Video className="mr-1 h-4 w-4" /> Open the room</a>
                </Button>
              ) : <span className="text-sm font-semibold text-destructive">No room link yet</span>}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
