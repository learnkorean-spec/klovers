import { sendPersonalTrialLetters } from "../_shared/personalTrialLetters.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// A client built without a generated Database type. `ReturnType<typeof
// createClient>` resolves every table and RPC to `never` under current
// supabase-js typings, which failed `deno check` on every line that read a
// column. Type-only: nothing about what runs has changed.
// deno-lint-ignore no-explicit-any
type Db = any;

// Booking for Reham's own personal 1:1 lessons (Hungarian, Arabic-for-
// foreigners, English) — intentionally separate and much lighter than
// book-trial, which is built for the Korean group-class system (multiple
// teachers, weekly cohorts, capacity alerts, calendar invites). Here there is
// one teacher and a short list of open slots; the WhatsApp-fallback CTA on
// the landing page itself covers "nothing matches."
//
// All public access goes through this function with the service-role key.
// personal_trial_slots / personal_trial_bookings have admin-only RLS in both
// directions, so there is nothing to lock down further here.

declare const EdgeRuntime: { waitUntil(p: Promise<unknown>): void };

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const RATE_LIMIT_MAX = 8;
// Looking at the times only reads. Many visitors share one address (mobile
// networks), and at 8 an hour the ninth was told there were no times at all.
const LIST_RATE_LIMIT_MAX = 60;
const LANGUAGES = new Set(["hungarian", "arabic", "english"]);

async function checkRateLimit(
  supabase: Db,
  identifier: string,
  action: string,
  max = RATE_LIMIT_MAX,
): Promise<boolean> {
  const windowStart = new Date();
  windowStart.setMinutes(0, 0, 0);
  const { data, error } = await supabase.rpc("upsert_trial_rate_limit", {
    p_identifier: identifier,
    p_action: action,
    p_window_start: windowStart.toISOString(),
    p_max_attempts: max,
  });
  if (error) {
    console.warn("[book-personal-trial] rate limit check error:", error.message);
    return false; // fail open, same as book-trial
  }
  return data === true;
}

function formatTime12h(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, "0")} ${ampm}`;
}

// Every personal trial page shows exactly this many days to choose from.
const MIN_OPEN_DAYS = 2;
const TEACHER_TZ = "Asia/Kuala_Lumpur";
// A trial day is only opened when both times are clear of Re's real
// schedule: her group classes (pkg_group_sessions) and her weekly private
// classes (teacher_student_classes), with this much gap on each side.
const CLASH_BUFFER_MINUTES = 15;
// How far ahead to look for a free day before giving up.
const TOP_UP_HORIZON_DAYS = 21;
// A slot starting sooner than this is no longer offered.
const MIN_LEAD_MINUTES = 120;

type OpenSlot = {
  id: string;
  date: string;
  start_time: string;
  start_time_12h: string;
  duration_min: number;
  timezone: string;
  audience: string | null;
  /** Confirmed bookings so far; the most booked time is listed first (Re, 22 Dec 2026). */
  booked: number;
};

function teacherNow(): { date: string; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TEACHER_TZ,
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hour12: false,
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  const hour = Number(get("hour")) % 24;
  return { date: `${get("year")}-${get("month")}-${get("day")}`, minutes: hour * 60 + Number(get("minute")) };
}

function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** The instant a slot starts: its wall-clock date/time read in its own zone. */
function slotInstant(date: string, time: string, tz: string): number {
  const [h, m] = time.split(":");
  const asUTC = new Date(`${date}T${(h ?? "00").padStart(2, "0")}:${(m ?? "00").padStart(2, "0")}:00Z`);
  const seen = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
    hour12: false,
  }).format(asUTC).replace(", ", "T").replace("T24:", "T00:");
  return asUTC.getTime() - (new Date(`${seen}Z`).getTime() - asUTC.getTime());
}

async function listOpenSlots(supabase: Db, language: string): Promise<OpenSlot[]> {
  const now = teacherNow();

  const { data: slots, error: slotsError } = await supabase
    .from("personal_trial_slots")
    .select("id, slot_date, start_time, duration_min, timezone, capacity, audience, personal_trial_bookings(status)")
    .eq("is_active", true)
    .eq("course_language", language)
    .gte("slot_date", addDays(now.date, -1))
    .order("slot_date", { ascending: true })
    .order("start_time", { ascending: true })
    .limit(120);
  if (slotsError) throw slotsError;

  const bookedCounts: Record<string, number> = {};
  for (const s of slots ?? []) {
    bookedCounts[s.id] = (s.personal_trial_bookings ?? [])
      .filter((b: { status: string }) => b.status === "confirmed").length;
  }

  return (slots ?? [])
    .filter((s: { id: string; capacity: number }) => (bookedCounts[s.id] ?? 0) < s.capacity)
    // A time later today that is too close (or already gone) is not a real option.
    .filter((s: { slot_date: string; start_time: string; timezone: string }) =>
      slotInstant(s.slot_date, s.start_time, s.timezone) >= Date.now() + MIN_LEAD_MINUTES * 60_000)
    .map((s: { id: string; slot_date: string; start_time: string; duration_min: number; timezone: string; audience: string | null }) => ({
      id: s.id,
      audience: s.audience,
      booked: bookedCounts[s.id] ?? 0,
      date: s.slot_date,
      start_time: s.start_time,
      start_time_12h: formatTime12h(s.start_time),
      duration_min: s.duration_min,
      timezone: s.timezone,
    }));
}

type Busy = { start: number; end: number };

/**
 * Re's teaching times from `fromDate` to `toDate`, as real instants.
 * Group sessions are dated rows; private classes repeat weekly (weekday
 * 0 = Sunday, in the class's own zone) between effective_from and effective_to.
 */
async function loadBusy(supabase: Db, fromDate: string, toDate: string): Promise<Busy[]> {
  const busy: Busy[] = [];

  const [{ data: sessions, error: sErr }, { data: classes, error: cErr }] = await Promise.all([
    supabase
      .from("pkg_group_sessions")
      .select("session_date, pkg_groups(is_active, schedule_packages(start_time, duration_min, timezone))")
      .gte("session_date", addDays(fromDate, -1))
      .lte("session_date", addDays(toDate, 1)),
    supabase
      .from("teacher_student_classes")
      .select("weekday, start_time, duration_minutes, timezone, effective_from, effective_to"),
  ]);
  if (sErr) throw sErr;
  if (cErr) throw cErr;
  for (const row of sessions ?? []) {
    const g = row.pkg_groups;
    if (!g || g.is_active === false) continue;
    const p = g.schedule_packages;
    if (!p) continue;
    const start = slotInstant(row.session_date, p.start_time, p.timezone || "Africa/Cairo");
    busy.push({ start, end: start + (p.duration_min || 60) * 60_000 });
  }

  for (let d = addDays(fromDate, -1); d <= addDays(toDate, 1); d = addDays(d, 1)) {
    const weekday = new Date(`${d}T00:00:00Z`).getUTCDay();
    for (const c of classes ?? []) {
      if (c.weekday !== weekday) continue;
      if (c.effective_from && d < c.effective_from) continue;
      if (c.effective_to && d > c.effective_to) continue;
      const start = slotInstant(d, c.start_time, c.timezone || TEACHER_TZ);
      busy.push({ start, end: start + (c.duration_minutes || 60) * 60_000 });
    }
  }
  return busy;
}

function clashes(start: number, durationMin: number, busy: Busy[]): boolean {
  const gap = CLASH_BUFFER_MINUTES * 60_000;
  const end = start + durationMin * 60_000;
  return busy.some((b) => start < b.end + gap && end + gap > b.start);
}

/** Open slots that do not clash with Re's classes (her schedule may have changed since they were made). */
async function listClearSlots(supabase: Db, language: string): Promise<OpenSlot[]> {
  const today = teacherNow().date;
  const [slots, busy] = await Promise.all([
    listOpenSlots(supabase, language),
    loadBusy(supabase, addDays(today, -1), addDays(today, TOP_UP_HORIZON_DAYS + 1)),
  ]);
  return slots.filter((s) => !clashes(slotInstant(s.date, s.start_time, s.timezone), s.duration_min || 30, busy));
}

/**
 * Weekly roll-forward (Re, 21 Dec 2026): every trial time of this course
 * repeats each week. For each slot in the last two weeks, make sure the
 * same weekday and time exists for the next TOP_UP_HORIZON_DAYS. A date
 * that already has a row for that time (active, switched off or full) is
 * left alone, so a time Re closed in the admin is never reopened.
 */
async function rollForward(supabase: Db, language: string): Promise<void> {
  const now = teacherNow();
  const horizon = addDays(now.date, TOP_UP_HORIZON_DAYS);
  const { data: rows, error } = await supabase
    .from("personal_trial_slots")
    .select("slot_date, start_time, duration_min, timezone, capacity, audience, is_active, meeting_url")
    .eq("course_language", language)
    .gte("slot_date", addDays(now.date, -14))
    .lte("slot_date", horizon);
  if (error) throw error;
  type Row = { slot_date: string; start_time: string; duration_min: number; timezone: string; capacity: number; audience: string | null; is_active: boolean; meeting_url: string | null };
  const all = (rows ?? []) as Row[];
  const key = (d: string, r: Row) => `${d}|${r.start_time.slice(0, 5)}|${r.audience ?? ""}`;
  const taken = new Set(all.map((r) => key(r.slot_date, r)));
  const inserts: Record<string, unknown>[] = [];
  for (const r of all) {
    if (!r.is_active) continue;
    for (let d = addDays(r.slot_date, 7); d <= horizon; d = addDays(d, 7)) {
      if (d <= now.date) continue;
      const k = key(d, r);
      if (taken.has(k)) continue;
      taken.add(k);
      inserts.push({
        slot_date: d, start_time: r.start_time, duration_min: r.duration_min, timezone: r.timezone,
        capacity: r.capacity, audience: r.audience, course_language: language, is_active: true,
        meeting_url: r.meeting_url,
      });
    }
  }
  if (inserts.length === 0) return;
  // One at a time: two visitors opening the page together both try to add the
  // same weeks, and one duplicate used to throw away the whole batch.
  for (const row of inserts) {
    const { error: insertError } = await supabase.from("personal_trial_slots").insert(row);
    if (insertError && insertError.code !== "23505") {
      console.warn("[book-personal-trial] roll-forward insert failed:", insertError.message);
    }
  }
}

/** The times a visitor sees: open, clear of Re's classes, two days per audience. */
async function visibleSlots(supabase: Db, language: string): Promise<OpenSlot[]> {
  const openSlots = await listClearSlots(supabase, language);

  // Re's rule: each audience gets 2 days to choose from (its next 2 open dates).
  const shownSlots: OpenSlot[] = [];
  const byAudience = new Map<string, OpenSlot[]>();
  for (const s of openSlots) {
    const a = s.audience ?? "";
    if (!byAudience.has(a)) byAudience.set(a, []);
    byAudience.get(a)!.push(s);
  }
  for (const list of byAudience.values()) {
    const days = [...new Set(list.map((s) => s.date))].slice(0, MIN_OPEN_DAYS);
    // Re, 22 Dec 2026: the time most people already booked goes first, so
    // new students join it and the group starts sooner. Ties keep date order.
    shownSlots.push(...list.filter((s) => days.includes(s.date)).sort((a, b) => b.booked - a.booked));
  }
  return shownSlots;
}

// Kept in this instance only. A time that fills up inside the minute is still
// refused by book_personal_trial_slot, so a stale list can never overbook.
const LIST_CACHE_MS = 60_000;
const ROLL_EVERY_MS = 30 * 60_000;
const listCache = new Map<string, { at: number; slots: Promise<OpenSlot[]> }>();
const rolledAt = new Map<string, number>();

function cachedList(language: string): Promise<OpenSlot[]> | null {
  const hit = listCache.get(language);
  return hit && Date.now() - hit.at < LIST_CACHE_MS ? hit.slots : null;
}

function startList(supabase: Db, language: string): Promise<OpenSlot[]> {
  const slots = (async () => {
    const found = await visibleSlots(supabase, language);
    if (found.length === 0) {
      // Nothing to offer: add the coming weeks first, then look again.
      await rollForward(supabase, language);
      return await visibleSlots(supabase, language);
    }
    if (Date.now() - (rolledAt.get(language) ?? 0) > ROLL_EVERY_MS) {
      rolledAt.set(language, Date.now());
      // The coming weeks are added after the visitor has her answer.
      EdgeRuntime.waitUntil(rollForward(supabase, language).catch((e) => {
        rolledAt.delete(language);
        console.warn("[book-personal-trial] roll-forward failed:", e);
      }));
    }
    return found;
  })();
  const entry = { at: Date.now(), slots };
  listCache.set(language, entry);
  slots.catch(() => { if (listCache.get(language) === entry) listCache.delete(language); });
  return slots;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("cf-connecting-ip") ||
    "unknown";

  try {
    const body = await req.json();
    const action = body?.action;

    // ── List upcoming open slots ───────────────────────────────────────────
    if (action === "list") {
      // Shared by everyone who looks within the same minute, so only the
      // first of them waits for the database.
      const language = body?.language;
      const cached = LANGUAGES.has(language) ? cachedList(language) : null;
      const listing = cached ?? (LANGUAGES.has(language) ? startList(supabase, language) : Promise.resolve([]));
      // Awaited after the limit check; without this a failure there would be unhandled.
      listing.catch(() => {});
      if (!cached && await checkRateLimit(supabase, ip, "personal_trial_list", LIST_RATE_LIMIT_MAX)) {
        return new Response(JSON.stringify({ error: "Too many requests. Please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (!LANGUAGES.has(language)) {
        return new Response(JSON.stringify({ error: "Invalid language." }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const shownSlots = await listing;
      return new Response(JSON.stringify({ slots: shownSlots }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ── Book a slot ─────────────────────────────────────────────────────────
    if (action === "book") {
      if (await checkRateLimit(supabase, ip, "personal_trial_book")) {
        return new Response(JSON.stringify({ error: "Too many submissions. Please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { slot_id, language, name, email, whatsapp, notes, session_id, source_page } = body;

      if (!slot_id || typeof slot_id !== "string") {
        return new Response(JSON.stringify({ error: "Invalid slot_id." }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (!LANGUAGES.has(language)) {
        return new Response(JSON.stringify({ error: "Invalid language." }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const trimmedName = (name || "").trim();
      if (!trimmedName) {
        return new Response(JSON.stringify({ error: "Name is required." }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
      const trimmedEmail = (email || "").trim();
      const trimmedWhatsapp = (whatsapp || "").trim();
      if (!trimmedEmail && !trimmedWhatsapp) {
        return new Response(JSON.stringify({ error: "An email or WhatsApp number is required." }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (trimmedEmail && !emailRegex.test(trimmedEmail)) {
        return new Response(JSON.stringify({ error: "Invalid email address." }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { data: bookingId, error: bookError } = await supabase.rpc("book_personal_trial_slot", {
        p_slot_id: slot_id,
        p_language: language,
        p_name: trimmedName,
        p_email: trimmedEmail || null,
        p_whatsapp: trimmedWhatsapp || null,
        p_notes: (notes || "").trim() || null,
      });

      // Booked or refused, the list changed.
      listCache.delete(language);

      // Attribution is best effort: a failure here must never lose the booking.

      if (!bookError && bookingId) {

        const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

        const { error: srcError } = await supabase.from("personal_trial_bookings").update({

          session_id: typeof session_id === "string" && uuid.test(session_id) ? session_id : null,

          source_page: typeof source_page === "string" ? source_page.slice(0, 200) : null,

        }).eq("id", bookingId);

        if (srcError) console.warn("[book-personal-trial] source update failed:", srcError.message);

      }


      if (bookError) {
        if (bookError.message?.includes("slot_full") || bookError.message?.includes("slot_unavailable")) {
          return new Response(
            JSON.stringify({
              error: "Sorry — that time was just taken. Please pick another slot or message us on WhatsApp.",
              error_code: "slot_taken",
            }),
            { status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" } },
          );
        }
        console.error("[book-personal-trial] booking error:", bookError.message);
        return new Response(JSON.stringify({ error: "Could not complete the booking." }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { data: slotRow } = await supabase
        .from("personal_trial_slots")
        .select("slot_date, start_time, timezone, meeting_url")
        .eq("id", slot_id)
        .maybeSingle();
      // Best-effort admin visibility — same pattern as book-trial's error
      // alerts: informational, never blocks the response.
      try {
        await supabase.from("admin_notifications").insert({
          message: `New personal trial booking (${language}): ${trimmedName} — ${slotRow?.slot_date ?? ""} ${slotRow?.start_time ?? ""} ${slotRow?.timezone ?? ""}${trimmedEmail ? ` — ${trimmedEmail}` : ""}${trimmedWhatsapp ? ` — WhatsApp: ${trimmedWhatsapp}` : ""}${slotRow?.meeting_url ? ` — room: ${slotRow.meeting_url}` : ""}`,
          type: "personal_trial_booking",
        });
      } catch (e) {
        console.warn("[book-personal-trial] admin_notifications insert failed:", e);
      }

      // The student's own letter with the time and the room. The cron run of
      // send-personal-trial-letters sends it if this attempt fails.
      if (trimmedEmail && bookingId) {
        EdgeRuntime.waitUntil(
          sendPersonalTrialLetters(supabase, { bookingId: bookingId as string })
            .catch((e) => console.error("[book-personal-trial] letter failed:", e)),
        );
      }

      return new Response(JSON.stringify({ success: true, booking_id: bookingId, meeting_url: slotRow?.meeting_url ?? null }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Unknown action." }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("[book-personal-trial] error:", err);
    return new Response(JSON.stringify({ error: "An unexpected error occurred." }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
