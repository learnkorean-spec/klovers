// Tells the student that Re confirmed or declined the time they suggested
// (time_suggestions). Called by the admin panel (TimeSuggestionPanel) right
// after admin_resolve_time_suggestion, admin JWT only. Re, 20 Dec 2026.
//
//   email     when the contact is an email: send-confirmation-email with the
//             admin_message template (same path, sender and email_logs as
//             every other Klovers letter).
//   Telegram  when the bot already has a chat with this person
//             (time_suggestion_chat_id): the same text from the bot.
//   unknown   to the bot: Re is asked on Telegram which student it is.
//   neither   (a WhatsApp number with no Telegram): nothing is sent and the
//             panel keeps "Tell the student" as the way to reach them.
//
// student_notified_at is written only after a send that worked, and a call for
// a suggestion that already has it sends nothing, so a double press is safe.

import { authorizationError, authorizeRequest } from "../_shared/authorize.ts";
import { addSuggestionToCalendar, goesOnCalendar } from "../_shared/suggestionCalendar.ts";
import { askWhichStudent } from "../_shared/suggestionStudent.ts";
import { bookingLine, bookSuggestion, hasPlan } from "../_shared/suggestionBooking.ts";
import { getTelegramConfig, sendText } from "../_shared/telegram.ts";
import { isGroupSource, buildNotice, noticeText, type Suggestion } from "../_shared/timeSuggestionNotice.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

/** The server itself may run this too, e.g. to book a package Re gave later. */
const bearerIsService = (req: Request) => req.headers.get("authorization") === `Bearer ${SERVICE_ROLE_KEY}`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  const auth = await authorizeRequest(req, bearerIsService(req) ? "service" : "admin");
  if (!auth.ok) return authorizationError(auth, cors);
  const db = auth.serviceClient;

  let id = "";
  try { id = String((await req.json())?.id ?? ""); } catch { /* no body */ }
  if (!/^[0-9a-f-]{36}$/i.test(id)) return json({ error: "id required" }, 400);

  const { data: row, error } = await db.from("time_suggestions").select("*").eq("id", id).maybeSingle();
  if (error || !row) return json({ error: "suggestion not found" }, 404);
  if (row.status !== "confirmed" && row.status !== "declined") return json({ error: "not resolved yet" }, 409);
  // Calendar first, so the message below carries the Meet link.
  let calendarError: string | null = null;
  if (goesOnCalendar(row) && !row.calendar_added_at) {
    calendarError = await addSuggestionToCalendar(db, row);
    if (calendarError) console.error("time-suggestion-notify calendar", id, calendarError);
  }
  const calendar = { meeting_url: row.meeting_url ?? null, calendar_added_at: row.calendar_added_at ?? null, calendarError };

  // Her package was chosen before she suggested the time: book it now.
  let booking: { booked: boolean; link: string | null } | null = null;
  if (hasPlan(row)) {
    try {
      booking = await bookSuggestion(db, row, { url: SUPABASE_URL, serviceKey: SERVICE_ROLE_KEY });
      row.booking = bookingLine(booking);
    } catch (e) {
      console.error("time-suggestion-notify booking", id, e);
      booking = { booked: false, link: null };
    }
  }

  if (row.student_notified_at) {
    return json({ ok: true, already: true, via: (row.student_notified_via ?? "").split(",").filter(Boolean), booking, ...calendar });
  }

  let seatCode: string | null = null;
  if (isGroupSource(row.source) && row.status === "confirmed" && row.hu_seat_id) {
    const { data: seat } = await db.from("hu_group_seats").select("link_code").eq("id", row.hu_seat_id).maybeSingle();
    seatCode = seat?.link_code ?? null;
  }
  const notice = buildNotice(row as Suggestion, seatCode);
  const via: string[] = [];
  const errors: string[] = [];

  // Email
  const contact = String(row.contact ?? "").trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) {
    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/send-confirmation-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${SERVICE_ROLE_KEY}` },
        body: JSON.stringify({
          email: contact,
          name: row.name || contact,
          language: "ar",
          template: "admin_message",
          subject: notice.subject,
          body: notice.ar,
          body_after: notice.en,
          ...(notice.link ? { cta_url: notice.link, cta_label: notice.linkLabel } : {}),
        }),
      });
      const out = await res.json().catch(() => null);
      if (res.ok && !out?.error) via.push("email");
      else errors.push(`email: ${out?.error ?? `HTTP ${res.status}`}`);
    } catch (e) {
      errors.push(`email: ${String(e)}`);
    }
  }

  // Telegram
  const { data: chatId, error: chatErr } = await db.rpc("time_suggestion_chat_id", { _id: id });
  if (chatErr) errors.push(`telegram lookup: ${chatErr.message}`);
  if (chatId) {
    try {
      const cfg = await getTelegramConfig(db);
      const sent = await sendText(cfg.bot_token, chatId, noticeText(notice));
      if (sent.ok) via.push("telegram");
      else errors.push(`telegram: ${sent.description}`);
    } catch (e) {
      errors.push(`telegram: ${String(e)}`);
    }
  } else if (!isGroupSource(row.source)) {
    // Unknown to the bot: Re picks the student from a list on Telegram.
    try {
      const failed = await askWhichStudent(db, await getTelegramConfig(db), row, via.includes("email"));
      if (failed) errors.push(`ask which student: ${failed}`);
    } catch (e) {
      errors.push(`ask which student: ${String(e)}`);
    }
  }

  if (via.length) {
    await db.from("time_suggestions")
      .update({ student_notified_at: new Date().toISOString(), student_notified_via: via.join(",") })
      .eq("id", id);
  }
  if (errors.length) console.error("time-suggestion-notify", id, errors);
  return json({ ok: via.length > 0, via, errors, text: noticeText(notice), booking, ...calendar });
});
