import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { TIMEZONE } from "@/constants/scheduling";
import { weeklyClassFromSuggestion } from "@/lib/weeklyClassFromSuggestion";
import { LEVEL_SELECT_OPTIONS, normalizeLevel } from "@/constants/levels";
import { isGroupSource, buildNotice, noticeText } from "../../../supabase/functions/_shared/timeSuggestionNotice";

type Row = {
  id: string; user_id: string | null; name: string; contact: string; source: string;
  starts_at: string; duration_min: number; timezone: string; country: string;
  note: string | null; status: "pending" | "confirmed" | "declined"; created_at: string;
  hu_seat_id?: string | null;
  student_notified_at?: string | null; student_notified_via?: string | null;
  meeting_url?: string | null; calendar_added_at?: string | null;
  plan?: { duration: number; level: string } | null;
};

const SOURCE_LABELS: Record<string, string> = {
  personal_trial_hungarian: "Free trial: Hungarian",
  personal_trial_arabic: "Free trial: Arabic",
  personal_trial_english: "Free trial: English",
  personal_trial_korean: "Free trial: Korean",
  free_trial: "Free trial: Korean group",
  enroll: "Enrolment",
  my_schedule: "My schedule (student)",
  change_class: "Change class (student)",
  resubmit_schedule: "Resubmit schedule",
  private_student: "Private student",
  private_weekly: "Private student: weekly class",
  hu_group: "Hungarian group: new class",
};
const sourceLabel = (s: string) => SOURCE_LABELS[s]
  ?? (isGroupSource(s) ? `New group: ${s.replace("hu_group_", "").replace(/_/g, " ")}` : s);

/** Personal trials are 30 minutes and Hungarian group classes 45 (Re, 22 Dec 2026); others keep the stored length. */
const lengthFor = (r: Pick<Row, "source" | "duration_min">) =>
  r.source.startsWith("personal_trial_") ? 30 : isGroupSource(r.source) ? 45 : r.duration_min;

const fmt = (iso: string, tz: string, withDate = true) =>
  new Date(iso).toLocaleString("en-GB", {
    timeZone: tz, ...(withDate ? { weekday: "short", day: "numeric", month: "short" } : {}),
    hour: "2-digit", minute: "2-digit", hour12: false,
  });

const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");

/**
 * A student suggested a class time from the free hours. Shows everything needed
 * to decide: who, from where, the time in every zone that matters, whether it is
 * still free, and other waiting requests for the same language at about the same
 * time so they can be confirmed together as one group (same idea as the Klovers
 * group matcher, without needing a new database function).
 */
export const TimeSuggestionPanel = ({ id, onDone }: { id: string | null; onDone: () => void }) => {
  const [row, setRow] = useState<Row | null>(null);
  const [others, setOthers] = useState<Row[]>([]);
  const [stillFree, setStillFree] = useState<boolean | null>(null);
  const [linked, setLinked] = useState<string | null>(null);
  const [seatCode, setSeatCode] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // For a request that came without its package.
  const [months, setMonths] = useState("1");
  const [level, setLevel] = useState("");

  useEffect(() => {
    if (!id) return;
    let live = true;
    void (async () => {
      const { data, error } = await (supabase as any).from("time_suggestions").select("*").eq("id", id).maybeSingle();
      if (error) console.error("time suggestion:", error.message);
      if (!live || !data) return;
      setRow(data as Row);
      const r = data as Row;

      // Other waiting requests of the same kind, within an hour of this one.
      const t = new Date(r.starts_at).getTime();
      const { data: near, error: nearErr } = await (supabase as any).from("time_suggestions").select("*")
        .eq("status", "pending").eq("source", r.source).neq("id", r.id)
        .gte("starts_at", new Date(t - 3_600_000).toISOString())
        .lte("starts_at", new Date(t + 3_600_000).toISOString()); if (nearErr) console.error("[TimeSuggestionPanel] near:", nearErr);
      if (live) setOthers((near ?? []) as Row[]);

      // Still free in Re's calendar and on the site?
      const { data: free, error: freeErr } = await (supabase as any).rpc("get_free_times"); if (freeErr) console.error("[TimeSuggestionPanel] free:", freeErr);
      if (live && Array.isArray(free)) {
        setStillFree(free.some((f: string) => new Date(f).getTime() === t));
      }

      // Is this person already a student of hers?
      if (r.contact.includes("@")) {
        const { data: st, error: stErr } = await (supabase as any).from("teacher_students").select("full_name, subject")
          .ilike("email", r.contact.trim()).limit(1); if (stErr) console.error("[TimeSuggestionPanel] st:", stErr);
        if (live && st?.[0]) setLinked(`${st[0].full_name}${st[0].subject ? ` (${st[0].subject})` : ""}`);
      }
    })();
    return () => { live = false; };
  }, [id]);

  // Hungarian group: after confirming, the student's seat link for the bot.
  useEffect(() => {
    if (!row || !isGroupSource(row.source) || row.status !== "confirmed") return;
    void (async () => {
      let seatId = row.hu_seat_id;
      if (!seatId) {
        const { data, error: dataErr } = await (supabase as any).from("time_suggestions").select("hu_seat_id").eq("id", row.id).maybeSingle(); if (dataErr) console.error("[TimeSuggestionPanel] data:", dataErr);
        seatId = data?.hu_seat_id;
      }
      if (!seatId) return;
      const { data: seat, error: seatErr } = await (supabase as any).from("hu_group_seats").select("link_code").eq("id", seatId).maybeSingle(); if (seatErr) console.error("[TimeSuggestionPanel] seat:", seatErr);
      if (seat?.link_code) setSeatCode(seat.link_code);
    })();
  }, [row?.id, row?.status, row?.source, row?.hu_seat_id]);

  const group = useMemo(() => (row ? [row, ...others] : []), [row, others]);

  /**
   * Re, 20 Dec 2026: the student hears about Confirm / Decline on their own,
   * by email (contact is an email) and/or Telegram (the bot already has a chat
   * with them). Nothing reaches a WhatsApp-only contact; "Tell the student"
   * stays for that. The edge function never sends the same suggestion twice.
   */
  const notify = async (one: string): Promise<string[] | null> => {
    let data: any = null;
    try {
      const res = await (supabase as any).functions.invoke("time-suggestion-notify", { body: { id: one } });
      if (res.error) { console.error("time-suggestion-notify:", res.error.message); return null; }
      data = res.data;
    } catch (e) { console.error("time-suggestion-notify:", e); return null; }
    const via: string[] = data?.via ?? [];
    if (one === row?.id && data?.calendar_added_at) {
      setRow((r) => (r ? { ...r, meeting_url: data.meeting_url, calendar_added_at: data.calendar_added_at } : r));
    }
    if (data?.calendarError) {
      toast({ title: "Not added to Google Calendar", description: "Use the Add to Google Calendar button.", variant: "destructive" });
    }
    if (data?.booking) {
      toast(data.booking.booked
        ? { title: "Package booked", description: "The bot sends the payment details to the student." }
        : data.booking.link
          ? { title: "Package filled in", description: "The student gets a link with everything chosen." }
          : { title: "Package not booked", description: "Try again, or book it by hand.", variant: "destructive" });
    }
    if (one === row?.id && via.length) {
      setRow((r) => (r ? { ...r, student_notified_at: new Date().toISOString(), student_notified_via: via.join(",") } : r));
    }
    return via;
  };

  /** A confirmed weekly pick is added to the student's weekly classes. */
  const addWeeklyClass = async (r: Row) => {
    const fail = (description: string) =>
      toast({ title: "Confirmed, but not added to weekly classes", description, variant: "destructive" });
    const { data: st, error: stErr } = await (supabase as any).from("teacher_students").select("id")
      .eq("user_id", r.user_id).limit(2);
    if (stErr || st?.length !== 1) return fail(stErr?.message ?? "No single student record for this account. Add it in My students.");
    const slot = weeklyClassFromSuggestion(r.starts_at, TIMEZONE);
    const { data: same, error: sameErr } = await (supabase as any).from("teacher_student_classes").select("id")
      .eq("student_id", st[0].id).eq("weekday", slot.weekday).eq("start_time", slot.start_time).is("effective_to", null);
    if (sameErr) return fail(sameErr.message);
    if (same?.length) return;
    const { error } = await (supabase as any).from("teacher_student_classes")
      .insert({ student_id: st[0].id, ...slot, duration_minutes: r.duration_min, timezone: TIMEZONE });
    if (error) return fail(error.message);
    toast({ title: "Added to weekly classes" });
  };

  /** Re adds the package; a time already confirmed is booked right away. */
  const savePlan = async () => {
    if (!row || !level) return;
    setBusy(true);
    const plan = { class_type: "private", duration: Number(months), level: normalizeLevel(level), country: row.country };
    const { error } = await (supabase as any).rpc("admin_set_suggestion_plan", { _id: row.id, _plan: plan });
    if (error) toast({ title: "Package not saved", description: error.message, variant: "destructive" });
    else {
      setRow((r) => (r ? { ...r, plan } : r));
      if (row.status === "confirmed") await notify(row.id);
    }
    setBusy(false);
  };

  const resolve = async (ids: string[], confirm: boolean) => {
    setBusy(true);
    let last = "";
    let told = 0, notTold = 0;
    for (const one of ids) {
      const { data, error } = await (supabase as any).rpc("admin_resolve_time_suggestion", { _id: one, _confirm: confirm });
      if (error) {
        setBusy(false);
        toast({ title: "Couldn't update the request", description: error.message, variant: "destructive" });
        return;
      }
      last = data;
      if (one === row?.id) setRow((r) => (r ? { ...r, status: data } : r));
      if (data === "confirmed" && one === row?.id && row.source === "private_weekly") await addWeeklyClass(row);
      if (data === "confirmed" || data === "declined") {
        const via = await notify(one);
        if (via?.length) told += 1; else notTold += 1;
      }
    }
    setBusy(false);
    if (told || notTold) {
      toast(notTold
        ? { title: told ? `${told} told, ${notTold} not reached` : "Student not reached automatically", description: "No email or Telegram worked for them. Use \"Tell the student\"." , variant: "destructive" }
        : { title: told > 1 ? `All ${told} students told` : "Student told", description: "Sent by email and/or Telegram." });
    }
    if (ids.length > 1) setOthers([]);
    if (last) onDone();
  };

  if (!row) return null;
  const len = lengthFor(row);
  const start = new Date(row.starts_at);
  const isGroup = isGroupSource(row.source);
  // Same words the student was sent automatically (Arabic, then English).
  const notice = buildNotice(row, seatCode);
  const reply = noticeText(notice);
  const isEmail = row.contact.includes("@");
  const contactHref = isEmail
    ? `mailto:${row.contact}?subject=${encodeURIComponent(notice.subject)}&body=${encodeURIComponent(reply)}`
    : `https://wa.me/${row.contact.replace(/\D/g, "")}?text=${encodeURIComponent(reply)}`;
  const calendarHref = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`Klovers class: ${row.name}`)}&dates=${stamp(start)}/${stamp(new Date(start.getTime() + len * 60_000))}`;

  const toldVia = (row.student_notified_via ?? "").split(",").filter(Boolean)
    .map((v) => (v === "telegram" ? "Telegram" : v)).join(" and ");
  const toldLine = row.status === "pending" ? null : row.student_notified_at ? (
    <p className="text-primary">Student told automatically by {toldVia} ({fmt(row.student_notified_at, "Asia/Singapore")} SG).</p>
  ) : (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-destructive">Not told automatically yet (no email, or no Telegram linked).</span>
      <Button size="sm" variant="ghost" disabled={busy} onClick={async () => {
        setBusy(true);
        const via = await notify(row.id);
        setBusy(false);
        toast(via?.length ? { title: "Student told" } : { title: "Still not reached", description: "Use \"Tell the student\".", variant: "destructive" });
      }}>Try again</Button>
    </div>
  );

  const line = "flex justify-between gap-3 border-b border-border/40 py-1 last:border-0";
  return (
    <div className="mt-2 space-y-3 rounded-md border bg-muted/30 p-3 text-xs">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold">{row.name}</span>
        <Badge variant="secondary">{sourceLabel(row.source)}</Badge>
        {row.user_id ? <Badge variant="outline">Signed in on the site</Badge> : <Badge variant="outline">Guest</Badge>}
        {linked && <Badge variant="outline">Already your student: {linked}</Badge>}
      </div>

      <div>
        <div className={line}><span className="text-muted-foreground">Contact</span><span dir="ltr">{row.contact}</span></div>
        <div className={line}><span className="text-muted-foreground">Country</span><span>{row.country || "Not given"} · {row.timezone.replace(/_/g, " ")}</span></div>
        <div className={line}><span className="text-muted-foreground">Their time</span><strong>{fmt(row.starts_at, row.timezone)}</strong></div>
        <div className={line}><span className="text-muted-foreground">Cairo</span><span>{fmt(row.starts_at, "Africa/Cairo")}</span></div>
        <div className={line}><span className="text-muted-foreground">You (Singapore)</span><strong>{fmt(row.starts_at, "Asia/Singapore")}</strong></div>
        <div className={line}><span className="text-muted-foreground">Length</span><span>{len} minutes</span></div>
        <div className={line}><span className="text-muted-foreground">Sent</span><span>{fmt(row.created_at, "Asia/Singapore")}</span></div>
        {row.plan && <div className={line}><span className="text-muted-foreground">Package chosen</span><span>Private, {row.plan.duration} month{row.plan.duration > 1 ? "s" : ""}, {row.plan.level}</span></div>}
        {row.note && <div className={line}><span className="text-muted-foreground">Their note</span><span className="text-end">{row.note}</span></div>}
      </div>

      {row.source === "enroll" && row.status !== "declined" && !row.plan && (
        <div className="space-y-2 rounded border bg-background p-2">
          <p className="font-medium">No package came with this request. For a private student, choose it here and it is booked for them.</p>
          <div className="flex flex-wrap items-center gap-2">
            <select aria-label="Months" className="h-9 rounded-md border bg-background px-2" value={months} onChange={(e) => setMonths(e.target.value)}>
              <option value="1">1 month (4 classes)</option><option value="3">3 months (12)</option><option value="6">6 months (24)</option>
            </select>
            <select aria-label="Level" className="h-9 rounded-md border bg-background px-2" value={level} onChange={(e) => setLevel(e.target.value)}>
              <option value="">Level</option>
              {LEVEL_SELECT_OPTIONS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
            </select>
            <Button size="sm" disabled={busy || !level} onClick={() => void savePlan()}>{row.status === "confirmed" ? "Book this package" : "Save package"}</Button>
          </div>
        </div>
      )}

      {row.status === "pending" && stillFree === false && (
        <p className="rounded bg-destructive/10 p-2 font-medium text-destructive">
          This time is no longer free: it now clashes with your calendar, a class or a trial on the site. Confirming it would double book you.
        </p>
      )}
      {row.status === "pending" && stillFree === true && (
        <p className="text-primary">Still free in your calendar and on the site.</p>
      )}

      {row.status === "pending" && row.source !== "private_weekly" && others.length > 0 && (
        <div className="space-y-2 rounded border border-primary/40 bg-background p-2">
          <p className="font-medium">
            {others.length} more waiting for {sourceLabel(row.source)} within an hour of this time. They can start as one group.
          </p>
          <ul className="space-y-1">
            {others.map((o) => (
              <li key={o.id} className="flex justify-between gap-3">
                <span>{o.name} <span dir="ltr" className="text-muted-foreground">{o.contact}</span></span>
                <span>{fmt(o.starts_at, "Asia/Singapore")} SG</span>
              </li>
            ))}
          </ul>
          <Button size="sm" disabled={busy || stillFree === false} onClick={() => resolve(group.map((g) => g.id), true)}>
            Confirm all {group.length} together
          </Button>
        </div>
      )}

      {isGroup && row.status === "pending" && (
        <p className="rounded bg-primary/10 p-2">
          Confirming creates a new weekly Hungarian group at this time (Cairo day and hour), with this student in seat 1. It is shown on the Buda page for 14 days; if 3 students have not joined by then, it closes and they are offered a regular class or private.
        </p>
      )}
      {isGroup && row.status === "confirmed" && (
        <p className="text-muted-foreground">New group created. Manage it under Hungarian groups on the Today page.</p>
      )}

      {row.status === "pending" ? (
        <div className="flex flex-wrap gap-2">
          <Button size="sm" disabled={busy} onClick={() => resolve([row.id], true)}>Confirm time</Button>
          <Button size="sm" variant="outline" disabled={busy} onClick={() => resolve([row.id], false)}>Decline</Button>
        </div>
      ) : row.status === "confirmed" ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium text-primary">Confirmed</span>
          {row.calendar_added_at ? (
            <>
              <span>In your Google Calendar</span>
              {row.meeting_url && <Button size="sm" variant="outline" asChild><a href={row.meeting_url} target="_blank" rel="noreferrer">Google Meet</a></Button>}
            </>
          ) : (
            <Button size="sm" variant="outline" asChild><a href={isGroup || row.source === "private_weekly" ? `${calendarHref}&recur=${encodeURIComponent("RRULE:FREQ=WEEKLY")}` : calendarHref} target="_blank" rel="noreferrer">Add to Google Calendar</a></Button>
          )}
          <Button size="sm" variant="outline" asChild><a href={contactHref} target="_blank" rel="noreferrer">Tell the student</a></Button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium">Declined</span>
          <Button size="sm" variant="outline" asChild><a href={contactHref} target="_blank" rel="noreferrer">Tell the student</a></Button>
        </div>
      )}
      {toldLine}
    </div>
  );
};
