// Hungarian group classes: a student pressed Start on the one-tap link shown
// right after she reserved a seat (https://t.me/<bot>?start=<seat link_code>).
// This ties her Telegram chat to the seat, so the bot can reach her when the
// class fills (payment), and when Re makes it live (class link). Nobody has to
// be chased into a group by hand.

import { confirmText, liveText, paymentText, type HuSeat, type HuSlot } from "../_shared/huGroup.ts";

// deno-lint-ignore no-explicit-any
type Db = any;
type Send = (token: string, chatId: number | string, text: string) => Promise<void>;
type TgUser = { id?: number; username?: string; first_name?: string };

/** True when the code belonged to a Hungarian seat (and was handled). */
export async function handleHuSeatStart(
  supabase: Db, token: string, adminChatId: string, send: Send,
  chatId: number, from: TgUser | undefined, code: string,
): Promise<boolean> {
  const { data: seat } = await supabase.from("hu_group_seats").select("*").eq("link_code", code).maybeSingle();
  if (!seat) return false;
  const s = seat as HuSeat & { slot_id: string; payment_msg_sent_at: string | null; links_sent_at: string | null };
  const { data: slot } = await supabase.from("hu_group_slots").select("*").eq("id", s.slot_id).maybeSingle();
  if (!slot) return false;
  const sl = slot as HuSlot;

  const firstTime = s.chat_id !== chatId;
  await supabase.from("hu_group_seats").update({
    chat_id: chatId, tg_user_id: from?.id ?? null, tg_username: from?.username ?? null,
    linked_at: new Date().toISOString(), updated_at: new Date().toISOString(),
  }).eq("id", s.id);

  const { count } = await supabase.from("hu_group_seats").select("id", { count: "exact", head: true })
    .eq("slot_id", s.slot_id).in("status", ["reserved", "payment_due", "paid", "active"]);

  if (s.status === "released") {
    await send(token, chatId, `أهلاً ${s.name} 👋 مقعدك اتحرر قبل كده. ادخل على kloversegy.com/learn-hungarian واحجز من جديد.`);
  } else if (s.status === "payment_due") {
    // The class filled before she pressed Start: send the payment request now.
    await send(token, chatId, paymentText(s, sl));
    await supabase.from("hu_group_seats").update({ payment_msg_sent_at: new Date().toISOString() }).eq("id", s.id);
  } else if (s.status === "active" && sl.status === "live" && sl.meeting_url) {
    await send(token, chatId, liveText(s, sl));
    await supabase.from("hu_group_seats").update({ links_sent_at: new Date().toISOString() }).eq("id", s.id);
  } else if (s.status === "paid") {
    await send(token, chatId, `أهلاً ${s.name} 👋 دفعك اتأكد ✅ وهبعتلك رابط الحصة هنا أول ما المجموعة تبدأ.`);
    // Same note the 15-minute job would send: mark it sent (pay_due_at cleared).
    await supabase.from("hu_group_seats").update({ pay_due_at: null, pay_requested_at: (s as { pay_requested_at?: string | null }).pay_requested_at ?? new Date().toISOString() })
      .eq("id", s.id).eq("status", "paid");
  } else {
    await send(token, chatId, confirmText(s, sl, count ?? 1));
  }

  if (firstTime) {
    const handle = from?.username ? ` (@${from.username})` : "";
    await send(token, adminChatId, `🔗 ${s.name} ربط تيليجرام لمقعده في ${sl.name}${handle}`);
  }
  return true;
}

/** Name for the "message from a student" notice, when this chat holds a Hungarian seat. */
export async function huSeatLabel(supabase: Db, chatId: number): Promise<{ name: string; status: string } | null> {
  const { data } = await supabase.from("hu_group_seats").select("name, status")
    .eq("chat_id", chatId).neq("status", "released").order("created_at", { ascending: false }).limit(1);
  return data?.[0] ?? null;
}
