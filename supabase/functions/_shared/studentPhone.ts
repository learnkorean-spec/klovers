// A Telegram bot never sees anyone's phone number unless that person taps a
// "share my number" button. So the bot asks a new private student once, and
// saves what she shares on her profile (profiles.phone).
//
// Arabic is masculine (neutral) Standard Arabic: Re's standing rule.

import { tg } from "./telegram.ts";

// deno-lint-ignore no-explicit-any
type Db = any;

const BUTTON = "📱 مشاركة رقمي";

/** Shows the share button, only if her account exists and has no number yet. */
export async function askForPhone(supabase: Db, token: string, chatId: number, teacherStudentId: string): Promise<void> {
  const { data: student } = await supabase.from("teacher_students")
    .select("user_id").eq("id", teacherStudentId).maybeSingle();
  if (!student?.user_id) return;
  const { data: prof } = await supabase.from("profiles")
    .select("phone").eq("user_id", student.user_id).maybeSingle();
  if (prof?.phone) return;
  await tg(token, "sendMessage", {
    chat_id: chatId,
    text: `خطوة أخيرة 📱\nاضغط زر "${BUTTON}" بالأسفل لنتمكن من التواصل معك بشأن حصصك.`,
    reply_markup: { keyboard: [[{ text: BUTTON, request_contact: true }]], resize_keyboard: true, one_time_keyboard: true },
  });
}

/** A shared contact in a private chat. Only the sender's OWN number is saved. */
export async function handlePhoneContact(
  supabase: Db,
  token: string,
  adminChatId: string,
  chatId: number,
  fromId: number | undefined,
  contact: { user_id?: number; phone_number?: string },
): Promise<boolean> {
  if (!fromId || contact.user_id !== fromId || !contact.phone_number) return false;
  const { data: links } = await supabase.from("telegram_links")
    .select("teacher_student_id, user_id, tg_user_id").eq("chat_id", chatId);
  // deno-lint-ignore no-explicit-any
  const link = (links ?? []).find((l: any) => l.tg_user_id == null || l.tg_user_id === fromId);
  if (!link) return false;

  let userId: string | null = link.user_id ?? null;
  let name = "";
  if (link.teacher_student_id) {
    const { data } = await supabase.from("teacher_students")
      .select("user_id, full_name").eq("id", link.teacher_student_id).maybeSingle();
    userId = data?.user_id ?? userId;
    name = data?.full_name ?? "";
  }
  if (!userId) return false;

  const phone = `+${contact.phone_number.replace(/\D/g, "")}`;
  const { error } = await supabase.from("profiles").update({ phone }).eq("user_id", userId);
  if (error) {
    console.error("saving phone failed", error.message);
    return false;
  }
  await tg(token, "sendMessage", { chat_id: chatId, text: "شكراً، تم حفظ رقمك ✅", reply_markup: { remove_keyboard: true } });
  await tg(token, "sendMessage", { chat_id: adminChatId, text: `📱 ${name || "طالب"} شارك رقمه: ${phone}` });
  return true;
}
