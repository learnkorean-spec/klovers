import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { wallToInstant } from "@/lib/courseClasses";

type Slot = {
  id: string; name: string; day_of_week: number; start_time: string; timezone: string; duration_min: number;
  capacity: number; min_to_run: number; status: "forming" | "live" | "closed"; meeting_url: string | null;
  telegram_invite_url: string | null; start_date: string | null; is_active: boolean;
  kind?: "core" | "suggested"; expires_at?: string | null;
  course_language?: string | null; level?: string | null; track?: string | null;
};
type Seat = {
  id: string; slot_id: string; name: string; contact: string; country: string | null; status: string;
  chat_id: number | null; price_label: string | null; pay_due_at: string | null; created_at: string;
  renewals?: number; renewal_asked_at?: string | null;
};

export type SwapHint = {
  empty_slot: string; empty_day: number; empty_time: string;
  suggested_slot: string; suggested_day: number; suggested_time: string;
  suggested_taken: number; suggested_status: string;
};

const COURSE_LABEL: Record<string, string> = { hungarian: "Hungarian", english: "English", arabic: "Arabic" };
const courseLabel = (s: Slot) => [
  COURSE_LABEL[s.course_language ?? "hungarian"] ?? s.course_language,
  s.track && s.track[0].toUpperCase() + s.track.slice(1),
  s.level && s.level.replace("level_", "Level "),
].filter(Boolean).join(" · ");

/** Dates of the classes a seat has had: weekly from the start date (or from when she joined), already over. */
export function pastClassDates(
  slot: Pick<Slot, "day_of_week" | "start_time" | "timezone" | "duration_min" | "start_date" | "status">, joined: string, now = new Date(),
): string[] {
  if (slot.status !== "live" || !slot.start_date) return [];
  const from = [slot.start_date, joined.slice(0, 10)].sort()[1];
  const out: string[] = [];
  for (let d = new Date(`${from}T00:00:00Z`); d.getTime() <= now.getTime() + 86_400_000; d.setUTCDate(d.getUTCDate() + 1)) {
    if (d.getUTCDay() !== slot.day_of_week) continue;
    const date = d.toISOString().slice(0, 10);
    const end = wallToInstant(date, slot.start_time, slot.timezone).getTime() + slot.duration_min * 60_000;
    if (end < now.getTime()) out.push(date);
  }
  return out;
}

/** Classes in the package on the seat: "(12 classes)" in its label, or one month of 4. */
export const packageClasses = (label: string | null) => Number(/\((\d+) classes\)/.exec(label ?? "")?.[1] ?? 4);

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const STATUS_LABEL: Record<string, string> = {
  reserved: "Reserved", payment_due: "Asked to pay", paid: "Paid", active: "In the group", released: "Released",
};

/** Re's rule: an empty regular class (4 weeks) gives way to a filled student class. */
export function swapHintText(h: SwapHint): string {
  const empty = `${DAYS[h.empty_day]} ${h.empty_time}`;
  const student = `${DAYS[h.suggested_day]} ${h.suggested_time}`;
  const filled = h.suggested_status === "live" ? "is live" : `filled (${h.suggested_taken} seats)`;
  return `${empty} has had nobody for 4 weeks while ${student} (student time) ${filled}. Make ${DAYS[h.suggested_day]} a regular class and retire ${DAYS[h.empty_day]}?`;
}

/**
 * Group classes of Hungarian, English and Arabic (same flow as the Korean
 * groups): who reserved a seat, payments, going live, and attendance. The bot
 * asks for payment at 3 seats and sends the class link. A class counts for a
 * student only after Re confirms here that they came (Re, 24 Dec 2026).
 */
export default function HungarianGroups() {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [marks, setMarks] = useState<{ seat_id: string; class_date: string; status: "present" | "absent" }[]>([]);
  const [show, setShow] = useState("all");
  const [opened, setOpened] = useState<string[]>([]);
  const [hints, setHints] = useState<SwapHint[]>([]);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState<Record<string, { meeting: string; tg: string; start: string }>>({});

  const load = useCallback(async () => {
    const [{ data: s }, { data: q }, { data: h }, { data: a, error: aError }] = await Promise.all([
      (supabase as any).from("hu_group_slots").select("*").eq("is_active", true).order("day_of_week"),
      (supabase as any).from("hu_group_seats").select("*").neq("status", "released").order("created_at"),
      (supabase as any).rpc("admin_hu_swap_hints"),
      (supabase as any).from("hu_group_attendance").select("seat_id, class_date, status"),
    ]);
    if (aError) console.error("[HungarianGroups] attendance:", aError.message);
    setMarks(a ?? []);
    setSlots((s ?? []) as Slot[]);
    setSeats((q ?? []) as Seat[]);
    setHints((h ?? []) as SwapHint[]);
  }, []);
  useEffect(() => { void load(); }, [load]);

  const call = async (fn: string, args: Record<string, unknown>, okTitle: string) => {
    setBusy(true);
    const { error } = await (supabase as any).rpc(fn, args);
    setBusy(false);
    if (error) {
      toast({ title: "Couldn't do that", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: okTitle });
    void load();
  };

  const mark = async (seatIds: string[], date: string, status: "present" | "absent") => {
    setBusy(true);
    const { error } = await (supabase as any).from("hu_group_attendance")
      .upsert(seatIds.map((seat_id) => ({ seat_id, class_date: date, status })), { onConflict: "seat_id,class_date" });
    setBusy(false);
    if (error) toast({ title: "Couldn't save that", description: error.message, variant: "destructive" });
    void load();
  };

  if (slots.length === 0) return <p role="status" className="text-sm text-muted-foreground">No group classes set up yet.</p>;

  // One hint per student class: the empty regular class that has waited longest.
  const shownHints = hints.filter((h, i) => hints.findIndex((x) => x.suggested_slot === h.suggested_slot) === i);

  const shownSlots = slots.filter((s) => show === "all" || (s.course_language ?? "hungarian") === show);
  const empty = shownSlots.filter((s) => s.status === "forming" && !opened.includes(s.id) && !seats.some((q) => q.slot_id === s.id));

  return (
    <div className="space-y-3">
    {shownHints.map((h) => (
      <div key={`${h.empty_slot}-${h.suggested_slot}`} role="alert"
        className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-400 bg-amber-50 p-3 text-sm text-amber-950 dark:bg-amber-950/30 dark:text-amber-100">
        <p className="min-w-0 flex-1">{swapHintText(h)}</p>
        <Button size="sm" disabled={busy}
          onClick={() => call("admin_hu_promote_suggested", { _empty: h.empty_slot, _suggested: h.suggested_slot },
            `${DAYS[h.suggested_day]} ${h.suggested_time} is now a regular class; ${DAYS[h.empty_day]} ${h.empty_time} retired`)}>
          Make it regular and retire {DAYS[h.empty_day]}
        </Button>
      </div>
    ))}
    <div className="flex flex-wrap gap-1">
      {["all", ...Object.keys(COURSE_LABEL)].map((c) => (
        <Button key={c} type="button" size="sm" variant={show === c ? "default" : "outline"} aria-pressed={show === c} onClick={() => setShow(c)}>
          {c === "all" ? "All" : COURSE_LABEL[c]}
        </Button>
      ))}
    </div>
    {/* Classes with nobody in them are one line each: a card per empty class
        buried the ones that have students. */}
    {empty.length > 0 && (
      <div className="rounded-lg border bg-card">
        <p className="border-b px-4 py-2 text-sm font-semibold">Open for booking, nobody yet ({empty.length})</p>
        <ul className="grid sm:grid-cols-2">
          {empty.map((slot) => (
            <li key={slot.id} className="flex items-center justify-between gap-2 px-4 py-1.5 text-sm">
              <span className="min-w-0">
                <span className="font-medium">{DAYS[slot.day_of_week].slice(0, 3)} {slot.start_time.slice(0, 5)}</span>{" "}
                <span className="text-muted-foreground">{courseLabel(slot)}</span>
              </span>
              <Button type="button" size="sm" variant="ghost" aria-label={`Open ${courseLabel(slot)}, ${DAYS[slot.day_of_week]} ${slot.start_time.slice(0, 5)}`}
                onClick={() => setOpened((o) => [...o, slot.id])}>Open</Button>
            </li>
          ))}
        </ul>
      </div>
    )}
    <div className="grid gap-3 md:grid-cols-2">
      {shownSlots.filter((s) => !empty.includes(s)).map((slot) => {
        const mine = seats.filter((q) => q.slot_id === slot.id);
        const paid = mine.filter((q) => q.status === "paid").length;
        const f = form[slot.id] ?? { meeting: slot.meeting_url ?? "", tg: slot.telegram_invite_url ?? "", start: slot.start_date ?? "" };
        const setF = (patch: Partial<typeof f>) => setForm((x) => ({ ...x, [slot.id]: { ...f, ...patch } }));
        return (
          <div key={slot.id} className="space-y-3 rounded-lg border bg-card p-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-muted-foreground">{courseLabel(slot)}</p>
                <p className="font-semibold">{DAYS[slot.day_of_week]} {slot.start_time.slice(0, 5)} Cairo</p>
                <p className="text-xs text-muted-foreground">{slot.duration_min} min · {mine.length} of {slot.capacity} seats · starts at {slot.min_to_run}</p>
              </div>
              <div className="flex items-center gap-1">
                {slot.kind === "suggested" && <Badge variant="outline">Student's time</Badge>}
                <Badge variant={slot.status === "live" ? "default" : "secondary"}>{slot.status === "live" ? "Live" : "Forming"}</Badge>
              </div>
            </div>
            {slot.kind === "suggested" && slot.status === "forming" && slot.expires_at && (
              <p className="text-xs text-muted-foreground">
                Closes {new Date(slot.expires_at).toLocaleString("en-GB", { timeZone: "Asia/Singapore", day: "numeric", month: "short" })} if fewer than {slot.min_to_run} join. The bot then offers them a regular class or private.
              </p>
            )}

            {mine.length === 0 ? (
              <div className="flex items-center justify-between gap-2">
                <p className="text-muted-foreground">Nobody yet.</p>
                <Button size="sm" variant="ghost" disabled={busy}
                  onClick={() => { if (confirm(`Retire ${DAYS[slot.day_of_week]} ${slot.start_time.slice(0, 5)}? Students no longer see it.`)) void call("admin_hu_retire_slot", { _slot: slot.id }, "Class retired"); }}>
                  Retire this class
                </Button>
              </div>
            ) : (
              <>
              {[...new Set(mine.flatMap((q) => pastClassDates(slot, q.created_at)
                .filter((d) => !marks.some((m) => m.seat_id === q.id && m.class_date === d))))].sort().map((d) => (
                <Button key={d} type="button" size="sm" disabled={busy}
                  onClick={() => void mark(mine.filter((q) => pastClassDates(slot, q.created_at).includes(d)
                    && !marks.some((m) => m.seat_id === q.id && m.class_date === d)).map((q) => q.id), d, "present")}>
                  {d.slice(8)}/{d.slice(5, 7)}: everyone left came
                </Button>
              ))}
              <ul className="divide-y">
                {mine.map((q) => {
                  const dates = pastClassDates(slot, q.created_at);
                  const markOf = (d: string) => marks.find((m) => m.seat_id === q.id && m.class_date === d)?.status;
                  const took = dates.filter((d) => markOf(d) === "present").length;
                  const waiting = dates.filter((d) => !markOf(d)).length;
                  const total = packageClasses(q.price_label) * (1 + (q.renewals ?? 0));
                  const paidUp = q.status === "paid" || q.status === "active";
                  return (
                  <li key={q.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                    <div>
                      <p className="font-medium">{q.name} <span className="font-normal text-muted-foreground">· {q.country || "?"}{q.price_label ? ` · ${q.price_label}` : ""}</span></p>
                      <p className="text-xs text-muted-foreground" dir="ltr">
                        {q.contact} · {q.chat_id ? "Telegram linked" : "No Telegram yet"}
                      </p>
                      {slot.status === "live" && (
                        <p className={`text-xs ${paidUp && total - took <= 0 ? "font-semibold text-destructive" : ""}`}>
                          {paidUp
                            ? `Paid ${q.price_label ?? ""}${q.renewals ? ` × ${q.renewals + 1}` : ""} = ${total} classes · took ${took} · ${Math.max(0, total - took)} paid classes left`
                            : `Not paid yet · took ${took}`}
                          {waiting > 0 && <span className="font-semibold"> · {waiting} to confirm</span>}
                        </p>
                      )}
                      {dates.slice(-6).map((d) => (
                        <div key={d} className="mt-1 flex items-center gap-1 text-xs" role="group" aria-label={`${q.name}: class on ${d}`}>
                          <span className="w-12">{d.slice(8)}/{d.slice(5, 7)}</span>
                          {(["present", "absent"] as const).map((st) => (
                            <Button key={st} type="button" size="sm" disabled={busy} aria-pressed={markOf(d) === st}
                              variant={markOf(d) === st ? "default" : "outline"} onClick={() => void mark([q.id], d, st)}>
                              {st === "present" ? "Came" : "Absent"}
                            </Button>
                          ))}
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{STATUS_LABEL[q.status] ?? q.status}</Badge>
                      {(q.status === "reserved" || q.status === "payment_due") && (
                        <Button size="sm" disabled={busy} onClick={() => call("admin_hu_confirm_payment", { _seat: q.id }, `${q.name}: payment confirmed`)}>Payment received</Button>
                      )}
                      {q.status === "active" && (q.renewal_asked_at || took >= total) && (
                        <Button size="sm" disabled={busy} onClick={() => { if (confirm(`${q.name} paid for one more package?`)) void call("admin_hu_renewal_paid", { _seat: q.id }, `${q.name}: one more package added`); }}>Renewal received</Button>
                      )}
                      <Button size="sm" variant="ghost" disabled={busy} onClick={() => call("admin_hu_release_seat", { _seat: q.id }, `${q.name}: seat released`)}>Release</Button>
                    </div>
                  </li>
                  );
                })}
              </ul>
              </>
            )}

            {slot.status === "forming" ? (
              <div className="space-y-2 rounded-md bg-muted/40 p-3">
                <p className="text-xs font-medium">Make it live ({paid} paid, {mine.length - paid} not paid yet{mine.length < slot.min_to_run ? `, ${slot.min_to_run} needed to start` : ""})</p>
                <Input placeholder="Class link (Zoom or Meet)" dir="ltr" value={f.meeting} onChange={(e) => setF({ meeting: e.target.value })} />
                <Input placeholder="Telegram group invite link (optional)" dir="ltr" value={f.tg} onChange={(e) => setF({ tg: e.target.value })} />
                <Input type="date" value={f.start} onChange={(e) => setF({ start: e.target.value })} aria-label="First class date" />
                <Button size="sm" disabled={busy || mine.length < 1 || !f.meeting.trim()}
                  onClick={() => call("admin_hu_go_live", { _slot: slot.id, _meeting_url: f.meeting, _telegram_invite_url: f.tg, _start_date: f.start || null }, "Group is live. The bot is sending the class link.")}>
                  Go live and send the class link
                </Button>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">Live. New paid students get the class link from the bot automatically.</p>
            )}
          </div>
        );
      })}
    </div>
    </div>
  );
}
