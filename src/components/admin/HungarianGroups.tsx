import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";

type Slot = {
  id: string; name: string; day_of_week: number; start_time: string; timezone: string; duration_min: number;
  capacity: number; min_to_run: number; status: "forming" | "live" | "closed"; meeting_url: string | null;
  telegram_invite_url: string | null; start_date: string | null; is_active: boolean;
  kind?: "core" | "suggested"; expires_at?: string | null;
};
type Seat = {
  id: string; slot_id: string; name: string; contact: string; country: string | null; status: string;
  chat_id: number | null; price_label: string | null; pay_due_at: string | null; created_at: string;
};

export type SwapHint = {
  empty_slot: string; empty_day: number; empty_time: string;
  suggested_slot: string; suggested_day: number; suggested_time: string;
  suggested_taken: number; suggested_status: string;
};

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
 * Hungarian group classes (same flow as the Korean groups): see who reserved a
 * seat, confirm each payment, and press one button to make the group live. The
 * bot does the rest: it asks for payment at 3 seats, frees unpaid seats after
 * 48 hours, and sends the class link to every paid student when she goes live.
 */
export default function HungarianGroups() {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [hints, setHints] = useState<SwapHint[]>([]);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState<Record<string, { meeting: string; tg: string; start: string }>>({});

  const load = useCallback(async () => {
    const [{ data: s }, { data: q }, { data: h }] = await Promise.all([
      (supabase as any).from("hu_group_slots").select("*").eq("is_active", true).order("day_of_week"),
      (supabase as any).from("hu_group_seats").select("*").neq("status", "released").order("created_at"),
      (supabase as any).rpc("admin_hu_swap_hints"),
    ]);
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

  if (slots.length === 0) return <p className="text-sm text-muted-foreground">No Hungarian classes set up yet.</p>;

  // One hint per student class: the empty regular class that has waited longest.
  const shownHints = hints.filter((h, i) => hints.findIndex((x) => x.suggested_slot === h.suggested_slot) === i);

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
    <div className="grid gap-3 md:grid-cols-2">
      {slots.map((slot) => {
        const mine = seats.filter((q) => q.slot_id === slot.id);
        const paid = mine.filter((q) => q.status === "paid").length;
        const f = form[slot.id] ?? { meeting: slot.meeting_url ?? "", tg: slot.telegram_invite_url ?? "", start: slot.start_date ?? "" };
        const setF = (patch: Partial<typeof f>) => setForm((x) => ({ ...x, [slot.id]: { ...f, ...patch } }));
        return (
          <div key={slot.id} className="space-y-3 rounded-lg border bg-card p-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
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
                  onClick={() => { if (confirm(`Retire ${DAYS[slot.day_of_week]} ${slot.start_time.slice(0, 5)}? It disappears from the Buda page.`)) void call("admin_hu_retire_slot", { _slot: slot.id }, "Class retired"); }}>
                  Retire this class
                </Button>
              </div>
            ) : (
              <ul className="divide-y">
                {mine.map((q) => (
                  <li key={q.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                    <div>
                      <p className="font-medium">{q.name} <span className="font-normal text-muted-foreground">· {q.country || "?"}{q.price_label ? ` · ${q.price_label}` : ""}</span></p>
                      <p className="text-xs text-muted-foreground" dir="ltr">
                        {q.contact} · {q.chat_id ? "Telegram linked" : "No Telegram yet"}
                        {q.status === "payment_due" && q.pay_due_at ? ` · pay by ${new Date(q.pay_due_at).toLocaleString("en-GB", { timeZone: "Asia/Singapore", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} SG` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{STATUS_LABEL[q.status] ?? q.status}</Badge>
                      {(q.status === "reserved" || q.status === "payment_due") && (
                        <Button size="sm" disabled={busy} onClick={() => call("admin_hu_confirm_payment", { _seat: q.id }, `${q.name}: payment confirmed`)}>Payment received</Button>
                      )}
                      <Button size="sm" variant="ghost" disabled={busy} onClick={() => call("admin_hu_release_seat", { _seat: q.id }, `${q.name}: seat released`)}>Release</Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {slot.status === "forming" ? (
              <div className="space-y-2 rounded-md bg-muted/40 p-3">
                <p className="text-xs font-medium">Make it live ({paid} paid{paid < slot.min_to_run ? `, ${slot.min_to_run} needed to start` : ""})</p>
                <Input placeholder="Class link (Zoom or Meet)" dir="ltr" value={f.meeting} onChange={(e) => setF({ meeting: e.target.value })} />
                <Input placeholder="Telegram group invite link (optional)" dir="ltr" value={f.tg} onChange={(e) => setF({ tg: e.target.value })} />
                <Input type="date" value={f.start} onChange={(e) => setF({ start: e.target.value })} aria-label="First class date" />
                <Button size="sm" disabled={busy || paid < 1 || !f.meeting.trim()}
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
