// A confirmed time suggestion goes onto Re's Google Calendar with a Meet link
// by itself (Re, 23 Dec 2026). Uses the same Apps Script and one-time code as
// paid private classes: a single class is a weekly series that ends on its day.
import { isGroupSource, lengthFor, type Suggestion } from "./timeSuggestionNotice.ts";

const ZONE = "Asia/Kuala_Lumpur";

/** Groups and weekly picks have their own calendar flow. */
export const goesOnCalendar = (s: { status: string; source: string }) =>
  s.status === "confirmed" && !isGroupSource(s.source) && s.source !== "private_weekly";

/** The one class of a suggestion, in the shape the Apps Script reads. */
export function suggestionJob(s: Suggestion & { id: string; meeting_url?: string | null }) {
  const start = new Date(s.starts_at);
  const date = new Intl.DateTimeFormat("en-CA", { timeZone: ZONE }).format(start);
  const time = new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(start);
  const first = (s.name || "").trim().split(/\s+/)[0];
  const trial = s.source === "free_trial" || s.source.startsWith("personal_trial_");
  return {
    title: `Klovers ${trial ? "free trial" : "class"}: ${first}`,
    meeting_url: s.meeting_url ?? null,
    classes: [{
      id: s.id,
      weekday: new Date(`${date}T00:00:00Z`).getUTCDay(),
      start_time: time,
      duration_minutes: lengthFor(s),
      effective_from: date,
      effective_to: date,
    }],
  };
}

/** The weekly event's start: a week later when its first class is the suggested one. */
export function afterFirst(c: { weekday: number; effective_from: string }, suggestedAt: string): string {
  const date = new Intl.DateTimeFormat("en-CA", { timeZone: ZONE }).format(new Date(suggestedAt));
  const first = new Date(`${c.effective_from}T00:00:00Z`);
  first.setUTCDate(first.getUTCDate() + ((c.weekday - first.getUTCDay() + 7) % 7));
  if (first.toISOString().slice(0, 10) !== date) return c.effective_from;
  first.setUTCDate(first.getUTCDate() + 7);
  return first.toISOString().slice(0, 10);
}

// deno-lint-ignore no-explicit-any
type Db = any;

/** Her own fixed link for a student, the language's trial link for a trial. Null: the script makes one. */
async function fixedLink(db: Db, s: { user_id: string | null; contact: string; source: string }): Promise<string | null> {
  const email = s.contact.trim().toLowerCase();
  const filters = [
    ...(s.user_id ? [`user_id.eq.${s.user_id}`] : []),
    ...(/^[a-z0-9._+-]+@[a-z0-9.-]+$/.test(email) ? [`email.eq.${email}`] : []),
  ];
  if (filters.length) {
    const { data } = await db.from("teacher_students").select("meeting_url")
      .or(filters.join(",")).not("meeting_url", "is", null).limit(1);
    if (data?.[0]?.meeting_url) return data[0].meeting_url;
  }
  if (s.source === "free_trial" || s.source === "personal_trial_korean") {
    const { data } = await db.from("app_settings").select("value").eq("key", "zoom_meeting_url").maybeSingle();
    return data?.value ? String(data.value) : null;
  }
  if (s.source.startsWith("personal_trial_")) {
    const { data } = await db.from("personal_trial_slots").select("meeting_url")
      .eq("course_language", s.source.replace("personal_trial_", "")).not("meeting_url", "is", null)
      .order("slot_date", { ascending: false }).limit(1);
    return data?.[0]?.meeting_url ?? null;
  }
  return null;
}

/** Adds the event and saves the Meet link on the suggestion. Returns an error text, or null. */
export async function addSuggestionToCalendar(
  db: Db,
  row: { id: string; user_id: string | null; contact: string; source: string; meeting_url?: string | null; calendar_added_at?: string | null },
): Promise<string | null> {
  try {
    const { data: setting } = await db.from("app_settings").select("value").eq("key", "calendar_script_url").maybeSingle();
    if (!setting?.value) return "no calendar script url";
    const link = row.meeting_url ?? await fixedLink(db, row);
    if (link) await db.from("time_suggestions").update({ meeting_url: link }).eq("id", row.id);
    const { data: job, error } = await db.from("calendar_jobs").insert({ suggestion_id: row.id }).select("nonce").single();
    if (error) throw error;
    const res = await fetch(String(setting.value), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nonce: job.nonce }),
      signal: AbortSignal.timeout(30_000),
    });
    const body = await res.json();
    if (body.error) throw new Error(body.error);
    row.meeting_url = body.meeting_url ?? link;
    row.calendar_added_at = new Date().toISOString();
    await db.from("time_suggestions")
      .update({ meeting_url: row.meeting_url, calendar_added_at: row.calendar_added_at })
      .eq("id", row.id);
    return null;
  } catch (e) {
    return String((e as Error)?.message ?? e);
  }
}
