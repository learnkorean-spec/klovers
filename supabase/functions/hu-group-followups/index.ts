// Hungarian group classes: the bot's 15-minute job (pg_cron -> trigger_hu_group_followups).
// Service role only. Each sweep writes a marker only after a send that worked,
// so a re-run in the same window sends nothing twice.
//
//   1. Ask to pay     a forming class has min_to_run seats: every 'reserved'
//                     seat becomes 'payment_due' and gets the payment
//                     message on Telegram. Seats with no Telegram are listed for Re.
//   (Re, 23 Dec 2026) Nobody loses the seat after 48 hours any more: a student may
//                     attend 2 classes first, then fn_check_unpaid_group asks Re.
//   4. Go-live links  the class is live: each seat gets the class link once, paid or not.
//   5. Paid note      Re confirmed a payment (or Stripe did) before the class is
//                     live: the student is told once. Marker: pay_due_at is
//                     cleared and pay_requested_at filled (a paid seat has no
//                     further use for either).
//   6. Renewal        the paid classes are used up (only classes Re confirmed
//                     count): one Telegram message, never an email. Off until
//                     app_settings course_group_renewal = 'on'.
//   0. Expire         a student-suggested class still short of min_to_run after
//                     14 days (expires_at) closes; seats are freed and each
//                     student is offered a regular class or private.

import { createClient } from "npm:@supabase/supabase-js@2.57.2";
import { getTelegramConfig, sendText, tg } from "../_shared/telegram.ts";
import { huGroupTitle, huInviteText } from "../_shared/huGroupInvite.ts";
import { packageClasses, renewalText, reminderDue, reminderText, liveText, paidText, paymentText, startedUnpaidText, suggestedClosedText, type HuSeat, type HuSlot } from "../_shared/huGroup.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const HOUR = 3_600_000;

function isAuthorizedServiceCall(req: Request): boolean {
  const header = req.headers.get("authorization")?.trim();
  const token = header?.startsWith("Bearer ") ? header.slice(7).trim() : null;
  return !!token && token === SERVICE_ROLE_KEY;
}

Deno.serve(async (req) => {
  if (!isAuthorizedServiceCall(req)) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { "Content-Type": "application/json" } });
  }
  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);
  let cfg;
  try { cfg = await getTelegramConfig(supabase); } catch (e) {
    console.error(e);
    return new Response(JSON.stringify({ error: "config error" }), { status: 500 });
  }
  const out = { expired: 0, asked: 0, links: 0, invites: 0, paid_notes: 0, renewals: 0, no_telegram: 0, reminders: 0, errors: [] as string[] };
  const now = Date.now();

  const { data: renewalFlag, error: flagError } = await supabase.from("app_settings").select("value").eq("key", "course_group_renewal").maybeSingle();
  if (flagError) out.errors.push(flagError.message);
  const renewalOn = renewalFlag?.value === "on";

  const { data: slots } = await supabase.from("hu_group_slots").select("*").eq("is_active", true);
  for (const slot of (slots ?? []) as HuSlot[]) {
    const { data: seatRows } = await supabase.from("hu_group_seats").select("*")
      .eq("slot_id", slot.id).in("status", ["reserved", "payment_due", "paid", "active"]);
    const seats = (seatRows ?? []) as (HuSeat & { pay_requested_at: string | null; pay_reminded_at: string | null; links_sent_at: string | null; payment_msg_sent_at: string | null; invite_sent_at: string | null; renewals: number; renewal_asked_at: string | null })[];

    // 0. A student-suggested class that did not fill in time closes.
    if (slot.kind === "suggested" && slot.status === "forming" && slot.expires_at
        && new Date(slot.expires_at).getTime() <= now && seats.length < slot.min_to_run) {
      const { error } = await supabase.from("hu_group_slots").update({ is_active: false, status: "closed" })
        .eq("id", slot.id).eq("status", "forming");
      if (error) { out.errors.push(error.message); continue; }
      await supabase.from("hu_group_seats").update({ status: "released", updated_at: new Date().toISOString() })
        .eq("slot_id", slot.id).in("status", ["reserved", "payment_due"]);
      for (const seat of seats) if (seat.chat_id) await sendText(cfg.bot_token, seat.chat_id, suggestedClosedText(seat, slot));
      const names = seats.map((s) => `${s.name} (${s.contact})`).join("\n");
      await sendText(cfg.bot_token, cfg.admin_chat_id,
        `⌛ ${slot.name}: ما اكتملش (${seats.length} من ${slot.min_to_run}) في 14 يوم فاتقفل. عرضت عليهم موعد أساسي أو برايفت.` +
        (names ? `\n${names}` : ""));
      out.expired++;
      continue;
    }

    // 1. Ask to pay once the class has enough seats. A seat saved in a class
    // that is already live is asked straight away (it used to wait forever).
    if ((slot.status === "forming" && seats.length >= slot.min_to_run) || slot.status === "live") {
      const missing: string[] = [];
      let newlyAsked = 0;
      for (const seat of seats.filter((s) => s.status === "reserved")) {
        const due = new Date(now + 48 * HOUR).toISOString();
        const { error } = await supabase.from("hu_group_seats").update({
          status: "payment_due", pay_requested_at: new Date(now).toISOString(), pay_due_at: due, updated_at: new Date(now).toISOString(),
        }).eq("id", seat.id).eq("status", "reserved");
        if (error) { out.errors.push(error.message); continue; }
        seat.status = "payment_due"; seat.pay_due_at = due; newlyAsked++;
      }
      for (const seat of seats.filter((s) => s.status === "payment_due" && !s.payment_msg_sent_at)) {
        if (!seat.chat_id) { missing.push(`${seat.name} (${seat.contact})`); continue; }
        const r = await sendText(cfg.bot_token, seat.chat_id, paymentText(seat, slot));
        if (r.ok) {
          await supabase.from("hu_group_seats").update({ payment_msg_sent_at: new Date().toISOString() }).eq("id", seat.id);
          out.asked++;
        } else out.errors.push(`pay msg ${seat.id}: ${r.description}`);
      }
      // Tell Re once, on the run that asked for payment, not on every re-run.
      if (newlyAsked > 0) {
        out.no_telegram += missing.length;
        await sendText(cfg.bot_token, cfg.admin_chat_id,
          (slot.status === "live"
            ? `👥 ${slot.name} (شغالة): ${newlyAsked} طالب جديد حجز، وطلبت منه الدفع على تيليجرام.`
            : `👥 ${slot.name}: وصلنا ${seats.length} طلاب، وطلبت منهم الدفع على تيليجرام.`) +
          (missing.length ? `\n⚠️ مش مربوطين بتيليجرام، ابعتي لهم يدوي:\n${missing.join("\n")}` : ""));
      }
    }

    // 1b. Enough students: the class gets its Telegram group and each one an invite.
    const uninvited = seats.filter((s) => s.chat_id && !s.invite_sent_at && ["payment_due", "paid", "active"].includes(s.status));
    if (uninvited.length && (slot.status === "live" || seats.length >= slot.min_to_run)) {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/telegram-private-group`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${SERVICE_ROLE_KEY}` },
        body: JSON.stringify({ action: "assign_group", hu_slot_id: slot.id, title: huGroupTitle(slot) }),
      });
      const chatId = Number((await res.json().catch(() => ({}))).chat_id ?? 0);
      if (!chatId) out.errors.push(`no telegram group for ${slot.name}`);
      else for (const seat of uninvited) {
        const link = await tg<{ invite_link: string }>(cfg.bot_token, "createChatInviteLink", {
          chat_id: chatId, name: `Student: ${seat.name}`.slice(0, 32), member_limit: 1,
        });
        if (!link.ok) { out.errors.push(`invite ${seat.id}: ${link.description}`); continue; }
        const r = await sendText(cfg.bot_token, seat.chat_id!, huInviteText(seat.name, slot, link.result.invite_link));
        if (!r.ok) { out.errors.push(`invite msg ${seat.id}: ${r.description}`); continue; }
        await supabase.from("hu_group_seats").update({ invite_sent_at: new Date().toISOString() }).eq("id", seat.id);
        out.invites++;
      }
    }

    // 5. Payment confirmed while the class is still forming: tell the student once.
    // Not sent yet = pay_due_at still set (asked, then paid) or pay_requested_at
    // empty (Re confirmed before the bot ever asked). Both are cleared/set after.
    for (const seat of seats.filter((s) => s.status === "paid" && s.chat_id && (s.pay_due_at || !s.pay_requested_at))) {
      // The class room is fixed, so it goes out with the confirmation.
      const room = slot.meeting_url ? `\n\n🎥 Google Meet:\n${slot.meeting_url}` : "";
      const r = await sendText(cfg.bot_token, seat.chat_id!, paidText(seat, slot) + room);
      if (r.ok) {
        await supabase.from("hu_group_seats").update({ pay_due_at: null, pay_requested_at: seat.pay_requested_at ?? new Date().toISOString() })
          .eq("id", seat.id).eq("status", "paid");
        out.paid_notes++;
      } else out.errors.push(`paid note ${seat.id}: ${r.description}`);
    }

    // 4. Live class: send each active student the class link once.
    if (slot.status === "live" && slot.meeting_url) {
      // Paid after the class started: she has the link already, so only the confirmation.
      for (const seat of seats.filter((s) => s.status === "active" && s.links_sent_at && s.pay_due_at && s.chat_id)) {
        const r = await sendText(cfg.bot_token, seat.chat_id!, `${paidText(seat, slot, true)}\n\n🎥 Google Meet:\n${slot.meeting_url}`);
        if (r.ok) {
          const { error } = await supabase.from("hu_group_seats").update({ pay_due_at: null }).eq("id", seat.id);
          if (error) out.errors.push(error.message);
          out.paid_notes++;
        } else out.errors.push(`paid note ${seat.id}: ${r.description}`);
      }
      for (const seat of seats.filter((s) => ["active", "payment_due"].includes(s.status) && !s.links_sent_at && s.chat_id)) {
        const paid = seat.status === "active";
        const r = await sendText(cfg.bot_token, seat.chat_id!, paid ? liveText(seat, slot) : startedUnpaidText(seat, slot));
        if (r.ok) {
          await supabase.from("hu_group_seats").update({ links_sent_at: new Date().toISOString(), ...(paid ? { pay_due_at: null } : {}) }).eq("id", seat.id);
          out.links++;
        } else out.errors.push(`link ${seat.id}: ${r.description}`);
      }
    }

    // 6. The package is used up: ask once. The stamp comes first, and is given
    // back when the message did not go.
    if (renewalOn && slot.status === "live") {
      const active = seats.filter((s) => s.status === "active" && !s.renewal_asked_at);
      const { data: came, error: cameError } = active.length
        ? await supabase.from("hu_group_attendance").select("seat_id").eq("status", "present").in("seat_id", active.map((s) => s.id))
        : { data: [], error: null };
      if (cameError) out.errors.push(cameError.message);
      else for (const seat of active) {
        const took = (came ?? []).filter((c) => c.seat_id === seat.id).length;
        const paid = packageClasses(seat.price_label) * (1 + (seat.renewals ?? 0));
        if (took < paid) continue;
        const { data: claimed } = await supabase.from("hu_group_seats").update({ renewal_asked_at: new Date().toISOString() })
          .eq("id", seat.id).is("renewal_asked_at", null).select("id");
        if (!claimed?.length) continue;
        const r = seat.chat_id
          ? await sendText(cfg.bot_token, seat.chat_id, renewalText(seat, slot, paid, took))
          : await sendText(cfg.bot_token, cfg.admin_chat_id, `⚠️ ${slot.name}: حصص ${seat.name} المدفوعة خلصت (${took} من ${paid})، ومش مربوط بتيليجرام. ابعتي له يدوي: ${seat.contact}`);
        if (r.ok) out.renewals++;
        else {
          out.errors.push(`renewal ${seat.id}: ${r.description}`);
          await supabase.from("hu_group_seats").update({ renewal_asked_at: null }).eq("id", seat.id);
        }
      }
    }

    // Before each class: the link in the class group, or to each student when
    // the class has no Telegram group (24 Dec 2026, same as the Korean groups).
    const classDate = reminderDue(slot as HuSlot & { reminded_on?: string | null }, new Date(now));
    if (classDate) {
      const { data: chat, error: chatError } = await supabase.from("telegram_chats").select("chat_id").eq("hu_slot_id", slot.id).limit(1).maybeSingle();
      if (chatError) out.errors.push(`chat ${slot.name}: ${chatError.message}`);
      const linked = seats.filter((s) => s.chat_id && ["active", "payment_due", "paid"].includes(s.status)).map((s) => s.chat_id!);
      const text = reminderText(slot);
      let reached = 0;
      if (chat?.chat_id) {
        const r = await sendText(cfg.bot_token, chat.chat_id, text);
        if (r.ok) reached++; else out.errors.push(`reminder ${slot.name}: ${r.description}`);
      }
      if (!reached) for (const id of new Set(linked)) {
        const r = await sendText(cfg.bot_token, id, text);
        if (r.ok) reached++; else out.errors.push(`reminder ${slot.name}: ${r.description}`);
      }
      const { error: stampError } = await supabase.from("hu_group_slots").update({ reminded_on: classDate }).eq("id", slot.id);
      if (stampError) out.errors.push(stampError.message);
      if (reached) out.reminders += reached;
      else await sendText(cfg.bot_token, cfg.admin_chat_id, `⚠️ ${slot.name}: تذكير الحصة ما وصلش لحد. ابعتي الرابط يدوي:\n${slot.meeting_url}`);
    }
  }

  return new Response(JSON.stringify(out), { headers: { "Content-Type": "application/json" } });
});
