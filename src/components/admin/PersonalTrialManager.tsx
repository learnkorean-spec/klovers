/**
 * Personal Trial Lessons — availability + bookings for Reham's own 1:1
 * lessons (Hungarian, Arabic-for-foreigners, English).
 *
 * Separate from the Korean trial system (TrialClassesManager / trial_slots).
 * Since 21 Dec 2026 each slot belongs to one course and one audience
 * (course_language, audience); book-personal-trial repeats it weekly.
 *
 * personal_trial_slots / personal_trial_bookings have admin-only RLS in
 * both directions, so this reads/writes them directly as the signed-in
 * admin — no edge function needed here (that's only for the public side).
 */
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { CalendarPlus, Loader2, Mail, Phone, Plus, Trash2 } from "lucide-react";
import LoadError from "@/components/admin/LoadError";
import { confirmDialog } from "@/lib/confirmDialog";

interface SlotRow {
  id: string;
  slot_date: string;
  start_time: string;
  duration_min: number;
  timezone: string;
  capacity: number;
  is_active: boolean;
  course_language: string | null;
  audience: string | null;
}

interface BookingRow {
  id: string;
  slot_id: string;
  language: string;
  name: string;
  email: string | null;
  whatsapp: string | null;
  notes: string | null;
  status: string;
  created_at: string;
  attended: boolean | null;
  answer: "yes" | "no" | null;
  personal_trial_slots: { slot_date: string; start_time: string; timezone: string } | null;
}

const LANGUAGE_LABEL: Record<string, string> = {
  hungarian: "Hungarian",
  arabic: "Arabic",
  english: "English",
};

/** Who each trial time is for: speaker language, or region for the Arabic course. */
const AUDIENCES: Record<string, [string, string][]> = {
  hungarian: [["arabic_speakers", "Arabic speakers"], ["english_speakers", "English speakers"]],
  english: [["arabic_speakers", "Arabic speakers"], ["english_speakers", "English speakers"]],
  arabic: [["americas", "Americas"], ["europe_gulf", "Europe and Gulf"]],
};
const AUDIENCE_LABEL: Record<string, string> = Object.fromEntries(Object.values(AUDIENCES).flat());

function formatTime12h(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, "0")} ${ampm}`;
}

const PersonalTrialManager = () => {
  const { toast } = useToast();

  const [slots, setSlots] = useState<SlotRow[]>([]);
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");
  const [newDuration, setNewDuration] = useState("30");
  const [newCapacity, setNewCapacity] = useState("10");
  const [newCourse, setNewCourse] = useState("hungarian");
  const [newAudience, setNewAudience] = useState("arabic_speakers");
  const [showCourse, setShowCourse] = useState("all");

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const today = new Date().toISOString().slice(0, 10);
      const [slotsRes, bookingsRes] = await Promise.all([
        supabase
          .from("personal_trial_slots")
          .select("id, slot_date, start_time, duration_min, timezone, capacity, is_active, course_language, audience")
          .gte("slot_date", today)
          .order("slot_date", { ascending: true })
          .order("start_time", { ascending: true }),
        supabase
          .from("personal_trial_bookings")
          .select("id, slot_id, language, name, email, whatsapp, notes, status, created_at, attended, answer, personal_trial_slots(slot_date, start_time, timezone)")
          .order("created_at", { ascending: false })
          .limit(50),
      ]);
      if (slotsRes.error) throw slotsRes.error;
      if (bookingsRes.error) throw bookingsRes.error;
      // Paused rows of the old shared calendar belong to no course and are never shown to students.
      setSlots(((slotsRes.data ?? []) as unknown as SlotRow[]).filter((s) => s.course_language));
      setBookings((bookingsRes.data ?? []) as unknown as BookingRow[]);
    } catch (err) {
      setLoadError((err as { message?: string })?.message ?? "Try again in a moment.");
      toast({
        title: "Couldn't load personal trial lessons",
        description: err instanceof Error ? err.message : "Try again in a moment.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void load();
  }, [load]);

  const bookedCountFor = (slotId: string) =>
    bookings.filter((b) => b.slot_id === slotId && b.status === "confirmed").length;

  const addSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDate || !/^\d{1,2}:\d{2}$/.test(newTime)) {
      toast({ title: "Pick a date and a time like 17:00", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const { error } = await supabase.from("personal_trial_slots").insert({
        slot_date: newDate,
        start_time: newTime.length === 4 ? `0${newTime}` : newTime,
        duration_min: Number(newDuration) || 30,
        capacity: Number(newCapacity) || 10,
        // Without a course and an audience the slot shows on no page.
        course_language: newCourse,
        audience: newAudience,
        // Re teaches from Malaysia; the trial widget converts to each visitor's zone.
        timezone: "Asia/Kuala_Lumpur",
      } as never);
      if (error) throw error;
      toast({ title: "Slot added", description: `${newDate} at ${newTime}` });
      setNewDate("");
      setNewTime("");
      await load();
    } catch (err) {
      toast({
        title: "Couldn't add that slot",
        description: err instanceof Error ? err.message : undefined,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (slot: SlotRow) => {
    setBusyId(slot.id);
    try {
      const { error } = await supabase
        .from("personal_trial_slots")
        .update({ is_active: !slot.is_active })
        .eq("id", slot.id);
      if (error) throw error;
      await load();
    } catch (err) {
      toast({
        title: "Couldn't change that slot",
        description: err instanceof Error ? err.message : undefined,
        variant: "destructive",
      });
    } finally {
      setBusyId(null);
    }
  };

  const markAttended = async (b: BookingRow, attended: boolean) => {
    setBusyId(b.id);
    const { error } = await supabase.from("personal_trial_bookings").update({ attended } as never).eq("id", b.id);
    setBusyId(null);
    if (error) toast({ title: "Couldn't save that", description: error.message, variant: "destructive" });
    else setBookings((all) => all.map((x) => (x.id === b.id ? { ...x, attended } : x)));
  };

  const removeSlot = async (slot: SlotRow) => {
    if (!await confirmDialog("Remove this hour? Students will no longer be able to pick it.")) return;
    setBusyId(slot.id);
    try {
      const { error } = await supabase.from("personal_trial_slots").delete().eq("id", slot.id);
      if (error) throw error;
      toast({ title: "Slot removed" });
      await load();
    } catch (err) {
      toast({
        title: "Couldn't remove that slot",
        description: err instanceof Error ? err.message : undefined,
        variant: "destructive",
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <CalendarPlus className="h-4 w-4" />
            Free trials: Hungarian, Arabic, English
          </CardTitle>
          <CardDescription className="text-xs">
            Group trials of 30 minutes, up to 10 people. Each time belongs to one language and one group of
            learners, and repeats every week by itself. Pause a time to stop it.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={addSlot} className="rounded-lg border bg-muted/30 p-3">
            <div className="flex flex-wrap items-end gap-2">
              <div>
                <Label htmlFor="pts-course" className="mb-1 block text-[11px] text-muted-foreground">Language</Label>
                <select id="pts-course" className="h-9 rounded-md border bg-background px-2 text-sm" value={newCourse}
                  onChange={(e) => { setNewCourse(e.target.value); setNewAudience(AUDIENCES[e.target.value][0][0]); }}>
                  {Object.keys(AUDIENCES).map((c) => <option key={c} value={c}>{LANGUAGE_LABEL[c]}</option>)}
                </select>
              </div>
              <div>
                <Label htmlFor="pts-audience" className="mb-1 block text-[11px] text-muted-foreground">For</Label>
                <select id="pts-audience" className="h-9 rounded-md border bg-background px-2 text-sm" value={newAudience}
                  onChange={(e) => setNewAudience(e.target.value)}>
                  {AUDIENCES[newCourse].map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                </select>
              </div>
              <div>
                <Label htmlFor="pts-date" className="mb-1 block text-[11px] text-muted-foreground">
                  Date
                </Label>
                <Input id="pts-date" type="date" className="h-9 w-40" value={newDate} onChange={(e) => setNewDate(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="pts-time" className="mb-1 block text-[11px] text-muted-foreground">
                  Start time (Malaysia)
                </Label>
                <Input id="pts-time" className="h-9 w-28" placeholder="17:00" value={newTime} onChange={(e) => setNewTime(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="pts-duration" className="mb-1 block text-[11px] text-muted-foreground">
                  Duration (min)
                </Label>
                <Input id="pts-duration" type="number" className="h-9 w-24" value={newDuration} onChange={(e) => setNewDuration(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="pts-capacity" className="mb-1 block text-[11px] text-muted-foreground">
                  Capacity
                </Label>
                <Input id="pts-capacity" type="number" className="h-9 w-20" value={newCapacity} onChange={(e) => setNewCapacity(e.target.value)} />
              </div>
              <Button type="submit" size="sm" className="h-9" disabled={saving}>
                {saving ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Plus className="mr-1.5 h-4 w-4" />}
                Add slot
              </Button>
            </div>
          </form>

          {loading ? (
            <div className="flex items-center gap-2 py-8 text-sm text-muted-foreground" role="status">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading…
            </div>
          ) : loadError ? (
            <LoadError message={loadError} onRetry={() => void load()} />
          ) : slots.length === 0 ? (
            <div className="rounded-lg border border-dashed py-8 text-center">
              <p className="text-sm font-medium">No upcoming slots</p>
              <p className="mx-auto mt-1 max-w-md text-xs text-muted-foreground">
                Add a few dated time slots above — students will see them on /learn-hungarian,
                /learn-english and /learn-arabic as soon as they're added.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex flex-wrap gap-1">
                {["all", ...Object.keys(AUDIENCES)].map((c) => (
                  <Button key={c} type="button" size="sm" variant={showCourse === c ? "default" : "outline"} aria-pressed={showCourse === c} onClick={() => setShowCourse(c)}>
                    {c === "all" ? "All" : LANGUAGE_LABEL[c]}
                  </Button>
                ))}
              </div>
              {slots.filter((s) => showCourse === "all" || s.course_language === showCourse).map((slot) => {
                const booked = bookedCountFor(slot.id);
                const full = booked >= slot.capacity;
                const busy = busyId === slot.id;
                return (
                  <div
                    key={slot.id}
                    className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 ${
                      slot.is_active ? "bg-background" : "border-dashed bg-muted/40"
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge>{LANGUAGE_LABEL[slot.course_language ?? ""] ?? slot.course_language}</Badge>
                      {slot.audience && <Badge variant="outline">{AUDIENCE_LABEL[slot.audience] ?? slot.audience}</Badge>}
                      <span className="font-semibold tabular-nums">
                        {slot.slot_date} · {formatTime12h(slot.start_time)}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {slot.duration_min} min · {slot.timezone}
                      </span>
                      <Badge variant={full ? "destructive" : "secondary"}>
                        {booked}/{slot.capacity} booked
                      </Badge>
                      {!slot.is_active && <Badge variant="outline">paused</Badge>}
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="sm" disabled={busy} onClick={() => toggleActive(slot)}>
                        {slot.is_active ? "Pause" : "Resume"}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        // Deleting a slot deletes its bookings with it.
                        disabled={busy || booked > 0}
                        onClick={() => removeSlot(slot)}
                        aria-label="Remove slot"
                      >
                        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Recent bookings</CardTitle>
          <CardDescription className="text-xs">Most recent 50, across all three languages.</CardDescription>
        </CardHeader>
        <CardContent>
          {bookings.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted-foreground" role="status">No bookings yet.</p>
          ) : (
            <div className="space-y-2">
              {bookings.map((b) => {
                const slot = b.personal_trial_slots;
                const past = !!slot && slot.slot_date <= new Date().toISOString().slice(0, 10);
                return (
                  <div key={b.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2">
                    <div>
                      <span className="font-semibold">{b.name}</span>{" "}
                      <Badge variant="secondary" className="ml-1">
                        {LANGUAGE_LABEL[b.language] ?? b.language}
                      </Badge>
                      {b.status === "cancelled" && (
                        <Badge variant="outline" className="ml-1">
                          cancelled
                        </Badge>
                      )}
                      {b.answer && <Badge variant="outline" className="ml-1">{b.answer === "yes" ? "will come" : "said no"}</Badge>}
                      <div className="mt-0.5 text-xs text-muted-foreground">
                        {slot ? `${slot.slot_date} · ${formatTime12h(slot.start_time)}` : "(no time)"}
                      </div>
                      {past && b.status === "confirmed" && (
                        <div className="mt-1 flex flex-wrap items-center gap-1" role="group" aria-label={`Did ${b.name} come?`}>
                          <Button size="sm" className="h-8" variant={b.attended === true ? "default" : "outline"} aria-pressed={b.attended === true} disabled={busyId === b.id} onClick={() => void markAttended(b, true)}>Came</Button>
                          <Button size="sm" className="h-8" variant={b.attended === false ? "default" : "outline"} aria-pressed={b.attended === false} disabled={busyId === b.id} onClick={() => void markAttended(b, false)}>Did not come</Button>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      {b.email && (
                        <span className="flex items-center gap-1">
                          <Mail className="h-3 w-3" /> {b.email}
                        </span>
                      )}
                      {b.whatsapp && (
                        <a
                          href={`https://wa.me/${b.whatsapp.replace(/[^0-9]/g, "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 hover:text-foreground"
                        >
                          <Phone className="h-3 w-3" /> {b.whatsapp}
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PersonalTrialManager;
