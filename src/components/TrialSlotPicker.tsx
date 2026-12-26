import { de, deT } from "@/i18n/deRuntime";
import SuggestTime from "@/components/SuggestTime";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { convertDateTimeToTimezone } from "@/lib/admin-utils";
import { useLanguage } from "@/contexts/LanguageContext";
import { logEngagementEvent } from "@/lib/leadTracking";
import { withTimeout } from "@/lib/withTimeout";
import { toast } from "@/hooks/use-toast";
import KloverIcon from "@/components/KloverIcon";

/**
 * Fallback: next UTC occurrence of dayOfWeek — mirrors the edge function
 * logic exactly so client and server always agree on the date.
 */
function nextDateForDayUTC(dayOfWeek: number): string {
  const today = new Date();
  const todayDay = today.getUTCDay();
  let diff = dayOfWeek - todayDay;
  if (diff <= 0) diff += 7; // always at least 1 day ahead
  const next = new Date(today);
  next.setUTCDate(today.getUTCDate() + diff);
  return next.toISOString().split("T")[0];
}

interface TrialSlot {
  day_of_week: number;
  start_time: string;
  booked_count: number;
  capacity: number | null;
  duration_min: number | null;
  timezone: string | null;
  /** Actual upcoming session date returned by the RPC (anchored to existing bookings). */
  next_trial_date: string | null;
}

interface TrialSlotPickerProps {
  onSelect: (dayOfWeek: number, startTime: string, trialDate: string) => void;
  onBack: () => void;
  classLanguage?: "arabic" | "english";
  /**
   * True while the parent's booking request is in flight. The parent
   * (TrialBookingPage) also has its own synchronous ref guard against
   * duplicate submits, but this makes the same state visible: the button
   * is disabled and relabelled instead of silently swallowing extra taps,
   * so a student on a slow connection sees their tap registered rather
   * than tapping again and risking a confusing "already booked" error.
   */
  submitting?: boolean;
}

// Only used when the backend row somehow omits capacity (shouldn't happen in prod).
const DEFAULT_CAPACITY = 6;

/** Longest wait for the times before the visitor gets a "try again" button. */
const LOAD_TIMEOUT_MS = 15_000;

/**
 * 27 Sep 2026 (brand guard): this step of the booking flow was English only,
 * on a site whose main script is Arabic. Every string now follows the page
 * language: Arabic in Modern Standard Arabic, neutral in gender (verbal nouns
 * on buttons). Generic icons are gone (text arrows, KloverIcon), and the
 * waitlist confirmation uses palette colours instead of Tailwind green.
 */
const TrialSlotPicker = ({ onSelect, onBack, classLanguage, submitting = false }: TrialSlotPickerProps) => {
  const { language } = useLanguage();
  const isAr = language === "ar";
  const isId = language === "id";
  const tr = (en: string, ar: string, id?: string) => (isAr ? ar : isId ? id ?? de(en) : de(en));
  const backLabel = isAr ? "→ رجوع" : de("← Back");
  const [slots, setSlots] = useState<TrialSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [selectedKey, setSelectedKey] = useState<string>("");
  const [waitlistEmail, setWaitlistEmail] = useState("");
  const [waitlistSubmitting, setWaitlistSubmitting] = useState(false);
  const [waitlistDone, setWaitlistDone] = useState(false);

  useEffect(() => {
    let cancelled = false; // a slow answer must not replace a newer one
    setSelectedKey(""); // reset selection when language changes
    const fetchSlots = async () => {
      setLoading(true);
      setError(null);
      try {
        const { data, error: rpcError } = await withTimeout(
          Promise.resolve(supabase.rpc("get_trial_availability" as any, {
            p_language: classLanguage ?? null,
          })),
          LOAD_TIMEOUT_MS,
          "trial times",
        );
        if (cancelled) return;
        if (rpcError) throw rpcError;
        const rows = (data || []) as any[];
        const normalised: TrialSlot[] = rows.map((s) => ({
          day_of_week: s.day_of_week,
          start_time: s.start_time,
          booked_count: Number(s.booked_count ?? 0),
          capacity: s.capacity ?? null,
          duration_min: s.duration_min ?? null,
          timezone: s.timezone ?? null,
          // RPC now returns the actual session date anchored to existing bookings.
          next_trial_date: s.next_trial_date ?? null,
        }));
        setSlots(normalised);
        // Did the visitor get any time to choose from? Zero here means a lost
        // booking that has nothing to do with the form.
        void logEngagementEvent({
          source_type: "free_trial_funnel",
          cta_label: "times_loaded",
          metadata: {
            open_times: normalised.filter((s) => s.booked_count < (s.capacity ?? DEFAULT_CAPACITY)).length,
            class_language: classLanguage ?? null,
          },
        });
      } catch (err: any) {
        if (cancelled) return;
        console.error("Failed to fetch trial slots:", err);
        setError("load");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchSlots();
    return () => {
      cancelled = true;
    };
  }, [classLanguage, attempt]);

  // RPC already filters full slots server-side; keep defensive client filter too.
  // Re, 22 Dec 2026: the session most people already booked is listed first
  // and chosen by default, so new students join it and the group starts sooner.
  // Ties keep the server's date order (Array.prototype.sort is stable).
  const availableSlots = slots
    .filter((s) => {
      const cap = s.capacity ?? DEFAULT_CAPACITY;
      return s.booked_count < cap;
    })
    .sort((a, b) => b.booked_count - a.booked_count);

  // Choose the most booked session for the student, so the easy path is to join it.
  useEffect(() => {
    const top = availableSlots[0];
    if (!selectedKey && top && top.booked_count > 0) setSelectedKey(keyFor(top));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slots]);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Button variant="ghost" size="sm" onClick={onBack}>
            {backLabel}
          </Button>
        </div>
        <Skeleton className="h-12 w-full rounded-xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8 space-y-3">
        <p className="text-sm text-destructive">
          {tr("Could not load the available times. Please try again.", "تعذّر تحميل المواعيد المتاحة. يمكن المحاولة مرة أخرى.", "Gagal memuat jadwal yang tersedia. Coba lagi.")}
        </p>
        <Button size="sm" className="me-2" onClick={() => setAttempt((n) => n + 1)}>
          {tr("Try again", "إعادة المحاولة", "Coba lagi")}
        </Button>
        <Button variant="outline" size="sm" onClick={onBack}>
          {tr("Go back", "الرجوع", "Kembali")}
        </Button>
      </div>
    );
  }

  if (availableSlots.length === 0) {
    const handleWaitlist = async () => {
      const trimmed = waitlistEmail.trim().toLowerCase();
      if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return;
      setWaitlistSubmitting(true);
      // Through submit-lead: visitors may not write to `leads` themselves, so
      // the old direct write was always refused while the page said "you're on
      // the list" (24 Dec 2026).
      const { error: waitlistError } = await supabase.functions.invoke("submit-lead", {
        body: { email: trimmed, name: trimmed.split("@")[0], source: "trial_waitlist", goal: "Trial - notify when slot opens" },
      });
      if (waitlistError) {
        console.error("trial waitlist:", waitlistError.message);
        toast({ title: tr("That did not save. Please try again.", "تعذّر الحفظ. يُرجى المحاولة مرة أخرى.", "Gagal menyimpan. Mohon coba lagi."), variant: "destructive" });
        setWaitlistSubmitting(false);
        return;
      }
      setWaitlistSubmitting(false);
      setWaitlistDone(true);
    };

    return (
      <div className="text-center py-8 space-y-4">
        <SuggestTime source="free_trial" />
        <KloverIcon name="calendar-blossom" className="h-14 w-14 mx-auto" />
        <p className="text-sm font-semibold text-foreground">
          {tr("All sessions are currently full", "جميع الحصص مكتملة حاليًا", "Semua kelas sedang penuh")}
        </p>
        {waitlistDone ? (
          <div className="flex items-center justify-center gap-2 text-sm font-semibold text-charcoal bg-klovers-green border-2 border-charcoal rounded-xl px-4 py-3">
            {tr("You're on the list. An email will arrive when a seat opens.", "تم التسجيل في قائمة الانتظار، وستصل رسالة عند فتح مقعد.", "Kamu sudah masuk daftar tunggu. Email akan dikirim saat kursi tersedia.")}
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">
              {tr("Leave an email and a message will arrive when a seat opens.", "يكفي البريد الإلكتروني، وستصل رسالة عند فتح مقعد.", "Tulis emailmu dan pesan akan dikirim saat kursi tersedia.")}
            </p>
            <div className="flex gap-2">
              <Input
                type="email"
                placeholder="name@email.com"
                dir="ltr"
                value={waitlistEmail}
                onChange={(e) => setWaitlistEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleWaitlist()}
                className="flex-1 h-9 text-sm"
              />
              <Button
                size="sm"
                className="h-9"
                disabled={waitlistSubmitting || !waitlistEmail.trim()}
                onClick={handleWaitlist}
              >
                {tr("Notify me", "إشعار عند فتح مقعد", "Beri tahu saya")}
              </Button>
            </div>
          </div>
        )}
        {/* Not a trial — a paid private (1:1) class, booked from the teacher's
            full availability rather than the four fixed group slots. Shown
            here because "all trials full" is exactly when a student most
            needs another path forward, not just a waitlist. */}
        <div className="border-t border-border pt-4">
          <p className="text-xs text-muted-foreground mb-2">
            {tr("Don't want to wait? Book a private class instead, pick any time that works for you.", "لتفادي الانتظار، يمكن حجز حصة خاصة بدلًا من ذلك، واختيار أي وقت مناسب من كل الأوقات المتاحة.", "Tidak mau menunggu? Pesan kelas privat saja, pilih waktu yang cocok untukmu.")}
          </p>
          <Button variant="outline" size="sm" asChild className="w-full">
            <Link to="/enroll-now?classType=private">
              {tr("Book a private class", "حجز حصة خاصة", "Pesan kelas privat")}
            </Link>
          </Button>
        </div>

        <Button variant="outline" size="sm" onClick={onBack}>
          {tr("Go back", "الرجوع", "Kembali")}
        </Button>
      </div>
    );
  }

  // Always read from browser — bypasses stale localStorage values.
  const userTz = Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Kuala_Lumpur";

  const sessionDateFor = (s: TrialSlot): string =>
    s.next_trial_date ?? nextDateForDayUTC(s.day_of_week);

  const labelFor = (s: TrialSlot) => {
    const srcTz = s.timezone || "Asia/Kuala_Lumpur";
    const sessionDate = sessionDateFor(s);
    // Use convertDateTimeToTimezone for specific-dated slots (accurate DST handling)
    const { dateStr: localDateStr, timeFormatted, weekday } = convertDateTimeToTimezone(sessionDate, s.start_time, srcTz, userTz);
    const [ly, lm, ld] = localDateStr.split("-").map(Number);
    const localDate = new Date(ly, lm - 1, ld);
    if (isAr) {
      const dayAr = localDate.toLocaleDateString("ar-EG", { weekday: "long" });
      const dateAr = localDate.toLocaleDateString("ar-EG", { month: "long", day: "numeric" });
      // timeFormatted may be "8:00 PM" or "20:00"; read both.
      const tm = /(\d{1,2}):(\d{2})\s*(AM|PM)?/i.exec(timeFormatted);
      let hour = tm ? Number(tm[1]) : 0;
      const isPm = tm?.[3] ? /PM/i.test(tm[3]) : hour >= 12;
      if (!tm?.[3]) hour = hour % 12 || 12;
      const timeAr = tm
        ? `${hour}:${tm[2]} ${isPm ? "م" : "ص"}`.replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)])
        : timeFormatted;
      // No seat count in the list (6 Oct 2026): capacity is internal, and "25 left"
      // made a small-group class look like a lecture hall.
      return `${dayAr}، ${dateAr}، الساعة ${timeAr}`;
    }
    const dateLabel = localDate.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    return `${weekday}, ${dateLabel} at ${timeFormatted}`;
  };

  /**
   * The date is part of the identity of a session.
   *
   * This used to be `day_of_week|start_time`, but get_trial_availability
   * returns one row per dated trial_slots row - so two upcoming occurrences
   * of the same weekday and time collapsed into one key. React saw duplicate
   * keys, the Select saw duplicate option values, and `find` always matched
   * the first. A student who chose the later of two identical-looking
   * sessions was booked into the earlier one, and only found out from the
   * date in her confirmation email.
   */
  const keyFor = (s: TrialSlot) => `${sessionDateFor(s)}|${s.day_of_week}|${s.start_time}`;

  const selectedSlot = availableSlots.find((s) => keyFor(s) === selectedKey);

  // Raised by the visitor's own choice only, never by the default selection.
  const handleTimeChosen = (key: string) => {
    setSelectedKey(key);
    void logEngagementEvent({ source_type: "free_trial_funnel", cta_label: "time_chosen" });
  };

  const commit = () => {
    if (!selectedKey || !selectedSlot) return;
    // Read the day and time off the slot itself rather than re-parsing them
    // out of the key - one source, so they cannot drift from the date.
    onSelect(selectedSlot.day_of_week, selectedSlot.start_time, sessionDateFor(selectedSlot));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={onBack}>
          {backLabel}
        </Button>
        <p className="text-sm text-muted-foreground">{tr("Pick your trial day", "اختيار يوم الحصة التجريبية", "Pilih hari kelas percobaanmu")}</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="trial-day">{tr("Trial day", "يوم الحصة", "Hari kelas percobaan")}</Label>
        <Select value={selectedKey} onValueChange={handleTimeChosen} disabled={submitting}>
          <SelectTrigger id="trial-day" className="w-full">
            <SelectValue placeholder={tr("Choose a trial session", "اختيار موعد الحصة", "Pilih jadwal kelas percobaan")} />
          </SelectTrigger>
          <SelectContent>
            {availableSlots.map((s) => (
              <SelectItem key={keyFor(s)} value={keyFor(s)}>
                {labelFor(s)}
                {s.booked_count > 0 && tr(deT` · ${s.booked_count} already joined`, ` · انضم ${s.booked_count}`, ` · ${s.booked_count} sudah bergabung`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <p className="text-xs text-muted-foreground text-center">
        {tr("All times shown in your local time zone", "جميع الأوقات معروضة بالتوقيت المحلي", "Semua waktu ditampilkan sesuai zona waktu lokalmu")} (<span dir="ltr">{userTz.replace(/_/g, " ")}</span>)
      </p>

      <SuggestTime source="free_trial" />

      {/* Alternative path for a student who wants a time outside the four
          fixed group slots — a paid private class instead of a free trial. */}
      <p className="text-xs text-muted-foreground text-center">
        {tr("Prefer a different time? ", "هل يناسبك وقت آخر؟ ", "Mau waktu lain? ")}
        <Link to="/enroll-now?classType=private" className="underline underline-offset-2 hover:text-foreground">
          {tr("Book a private class", "حجز حصة خاصة", "Pesan kelas privat")}
        </Link>
      </p>

      <Button
        type="button"
        size="lg"
        className="w-full text-base font-bold h-13 mt-2"
        disabled={!selectedKey || submitting}
        onClick={commit}
      >
        {submitting
          ? tr("Booking…", "جارٍ الحجز…", "Sedang memesan…")
          : selectedKey
          ? tr("Book this trial", "حجز هذه الحصة", "Pesan kelas percobaan ini")
          : tr("Select a trial day", "اختيار يوم الحصة أولًا", "Pilih hari kelas percobaan dulu")}
      </Button>
    </div>
  );
};

export default TrialSlotPicker;
