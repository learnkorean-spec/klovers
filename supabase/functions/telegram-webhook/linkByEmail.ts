// Re, 9 Dec 2026: "the bot link to her system as well must be sent". A student
// added to a class group before she has an account cannot get a personal
// /start link (those hang off an existing account). So the group welcome
// carries one shared link, t.me/<bot>?start=join. Pressing Start there makes
// the bot ask for the email she registered with; sending it ties this Telegram
// account to her site account (telegram_links), so class reminders and the
// attendance question reach her. Not registered yet: the bot sends the
// register link for her class first.
//
// Anyone could type someone else's email, so: an account already tied to a
// DIFFERENT Telegram account is never moved (Re is told instead), and Re is
// told about every link made this way.

import { BOT_JOIN_LINK, classInfo } from "./classGroupJoin.ts";

// deno-lint-ignore no-explicit-any
type Db = any;
type Send = (token: string, chatId: number | string, text: string) => Promise<void>;
type From = { id?: number; first_name?: string; last_name?: string; username?: string } | undefined;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function nameOf(from: From): string {
  if (!from) return "";
  const full = [from.first_name, from.last_name].filter(Boolean).join(" ");
  return full || (from.username ? `@${from.username}` : "");
}

async function registerLinkFor(supabase: Db, tgUserId: number | undefined): Promise<string> {
  if (!tgUserId) return "https://kloversegy.com/ar/enroll-now";
  const { data: j } = await supabase.from("telegram_group_joins")
    .select("group_chat_id").eq("tg_user_id", tgUserId).maybeSingle();
  if (!j?.group_chat_id) return "https://kloversegy.com/ar/enroll-now";
  const { data: chat } = await supabase.from("telegram_chats")
    .select("pkg_group_id").eq("chat_id", j.group_chat_id).maybeSingle();
  return (await classInfo(supabase, chat?.pkg_group_id ?? null)).joinLink;
}

/** /start join in a private chat. */
export async function handleJoinStart(
  supabase: Db, botToken: string, send: Send, chatId: number, from: From,
): Promise<void> {
  const name = nameOf(from);
  if (from?.id) {
    const { data: linked } = await supabase.from("telegram_links")
      .select("user_id").eq("tg_user_id", from.id).not("user_id", "is", null).limit(1);
    if (linked?.[0]) {
      await send(botToken, chatId,
        `أهلاً ${name} 👋 حسابك مربوط بالفعل، وهتوصلك هنا مواعيد الحصص والتنبيهات المهمة.`);
      return;
    }
    await supabase.from("telegram_group_joins").upsert({
      tg_user_id: from.id,
      private_chat_id: chatId,
      tg_username: from.username ?? null,
      tg_first_name: from.first_name ?? null,
      started_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }, { onConflict: "tg_user_id" });
  }
  const register = await registerLinkFor(supabase, from?.id);
  await send(botToken, chatId,
    `أهلاً ${name || "بيكي"} في Klovers 👋\n` +
    `عشان أربط تيليجرامك بحسابك وتوصلك هنا مواعيد الحصص ولينك الكلاس، ابعتيلي هنا الإيميل اللي سجلتي بيه على الموقع.\n\n` +
    `لو لسه ما سجلتيش، سجلي الأول من هنا وبعدين ابعتيلي الإيميل:\n👉 ${register}`);
}

/**
 * A private message that is an email, from a chat the bot cannot tie to an
 * account yet. Returns true when it was handled (not to be forwarded to Re).
 */
export async function handleEmailLink(
  supabase: Db, botToken: string, adminChatId: string, send: Send,
  chatId: number, from: From, text: string,
): Promise<boolean> {
  const email = text.trim().toLowerCase();
  if (!EMAIL_RE.test(email) || !from?.id) return false;

  const { data: already } = await supabase.from("telegram_links")
    .select("id").eq("chat_id", chatId).limit(1);
  if (already?.[0]) return false;

  const name = nameOf(from);
  const { data: profs } = await supabase.from("profiles")
    .select("user_id, name").ilike("email", email).not("user_id", "is", null).limit(1);
  const prof = profs?.[0];

  if (!prof) {
    const register = await registerLinkFor(supabase, from.id);
    await send(botToken, chatId,
      `مش لاقية حساب بالإيميل ده 🙏\n` +
      `اتأكدي إنه نفس الإيميل اللي سجلتي بيه، أو سجلي من هنا وبعدين ابعتيهولي تاني:\n👉 ${register}`);
    return true;
  }

  const { data: link } = await supabase.from("telegram_links")
    .select("id, chat_id, tg_user_id").eq("user_id", prof.user_id).maybeSingle();

  if (link?.chat_id && link.chat_id !== chatId && link.tg_user_id != null && link.tg_user_id !== from.id) {
    await send(botToken, chatId,
      `الحساب ده مربوط بحساب تيليجرام تاني. المدرّسة هتكلمك تظبطه 🙏`);
    await send(botToken, adminChatId,
      `⚠️ ${name || "حد"}${from.username ? ` (@${from.username})` : ""} بعت إيميل ${email} عشان يربط تيليجرام، ` +
      `بس حساب ${prof.name || email} مربوط بحساب تيليجرام تاني. ما غيرتش حاجة، راجعيه.`);
    return true;
  }

  const fields = {
    chat_id: chatId,
    tg_user_id: from.id,
    tg_username: from.username ?? null,
    tg_first_name: from.first_name ?? null,
    linked_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  const { error } = link
    ? await supabase.from("telegram_links").update(fields).eq("id", link.id)
    : await supabase.from("telegram_links").insert({ user_id: prof.user_id, ...fields });
  if (error) {
    console.error("telegram_links link by email failed", error);
    await send(botToken, chatId, "في مشكلة، جربي تاني بعد شوية 🙏");
    return true;
  }

  await supabase.from("telegram_group_joins").update({
    linked_user_id: prof.user_id,
    linked_at: new Date().toISOString(),
    private_chat_id: chatId,
    updated_at: new Date().toISOString(),
  }).eq("tg_user_id", from.id);

  await send(botToken, chatId,
    `تمام يا ${prof.name || name} ✅ اتربط تيليجرامك بحسابك في Klovers.\n` +
    `من دلوقتي هتوصلك هنا مواعيد الحصص ولينك الكلاس وسؤال الحضور.`);
  await send(botToken, adminChatId,
    `🔗 ${prof.name || name}${from.username ? ` (@${from.username})` : ""} ربطت تيليجرام بحسابها عن طريق الإيميل ${email}.`);
  return true;
}

export { BOT_JOIN_LINK };
