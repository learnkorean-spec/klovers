// The class's Telegram group invite as its own message with a button (Re,
// 31 Dec 2026: "موافقة، انشره"). Before, the link was one line inside the long
// confirmation, and a student missed it. Run by telegram-followups every 15
// minutes, marks in enrollments.admin_notes, each step once:
//   [group_invited chat=ID  the invite was sent
//   [group_nudge            3 hours later she is still outside: a new invite
//   [group_joined           she is in
//   [group_alert            a day later still outside, or no invite possible: Re is told
//   [start_nudge            paid, not on the bot after a day: the bot link by email, once

import { mark } from "./payLater.ts";
import { getMemberStatus } from "./classReminder.ts";
import { firstName, sendText, tg, type TelegramConfig, trialBotLink } from "./telegram.ts";

// deno-lint-ignore no-explicit-any
type Db = any;
type Env = { url: string; serviceKey: string };
const HOUR = 3_600_000;
const INSIDE = ["member", "administrator", "creator", "restricted"];
/** Bookings from this day on; older students were handled by hand. */
const SINCE = "2026-12-30";

/** When a mark was written, or null. */
export function markedAt(notes: string | null | undefined, tag: string): number | null {
  const m = new RegExp(`\\[${tag}\\b[^\\]]*?(\\d{4}-\\d{2}-\\d{2}T[0-9:.]+Z)\\]`).exec(notes ?? "");
  return m ? new Date(m[1]).getTime() : null;
}
export const invitedChat = (notes: string | null | undefined): number | null => {
  const m = /\[group_invited chat=(-?\d+)/.exec(notes ?? "");
  return m ? Number(m[1]) : null;
};

export type JoinStep = "nudge" | "alert" | null;
/** What a student who is still outside the group needs now. */
export function joinStep(notes: string | null | undefined, now = Date.now()): JoinStep {
  const invited = markedAt(notes, "group_invited");
  if (!invited || markedAt(notes, "group_joined") || markedAt(notes, "group_alert")) return null;
  const hours = (now - invited) / HOUR;
  if (hours >= 3 && !markedAt(notes, "group_nudge")) return "nudge";
  return hours >= 24 ? "alert" : null;
}

export function inviteText(name: string, again: boolean): string {
  const who = firstName(name);
  return again
    ? `أهلاً ${who} 🌸\nلم تنضم إلى جروب حصتك بعد. مواعيد الحصص والواجب تصلك هناك.\n\nاضغط الزر للدخول:`
    : `أهلاً ${who} 🌸\nهذا جروب حصتك على تيليجرام. اضغط الزر للدخول:`;
}

/** Makes a single-use invite and sends it with a button. False when either fails. */
export async function sendGroupInvite(
  cfg: TelegramConfig, chatId: number, groupChat: number, name: string, again = false,
): Promise<boolean> {
  const made = await tg<{ invite_link: string }>(cfg.bot_token, "createChatInviteLink", {
    chat_id: groupChat, name: `Student: ${name}`.slice(0, 32), member_limit: 1,
  });
  if (made.ok === false) { console.error("group invite", made.description); return false; }
  const sent = await tg(cfg.bot_token, "sendMessage", {
    chat_id: chatId,
    text: inviteText(name, again),
    reply_markup: { inline_keyboard: [[{ text: "ادخل الجروب 👥", url: made.result.invite_link }]] },
  });
  return sent.ok;
}

// deno-lint-ignore no-explicit-any
type Row = any;

/** The sweep. Student messages only by day in Cairo. */
export async function groupJoinFollowups(db: Db, cfg: TelegramConfig, env: Env, hour: number): Promise<number> {
  const day = hour >= 10 && hour < 21;
  const { data, error } = await db.from("enrollments")
    .select("id, user_id, plan_type, admin_notes, payment_status, approval_status, created_at")
    .is("deleted_at", null).gte("created_at", SINCE)
    .or("admin_notes.like.*[group_invited*,and(payment_status.eq.PAID,approval_status.eq.APPROVED)")
    .order("created_at", { ascending: false }).limit(100);
  if (error) throw error;
  let n = 0;
  for (const e of (data ?? []) as Row[]) {
    const { data: links } = await db.from("telegram_links")
      .select("chat_id, tg_user_id, link_code").eq("user_id", e.user_id).limit(1);
    const link = links?.[0];
    const step = joinStep(e.admin_notes);
    const group = invitedChat(e.admin_notes);

    if (group && step && link?.chat_id > 0) {
      const status = await getMemberStatus(cfg.bot_token, group, Number(link.tg_user_id ?? link.chat_id));
      if (INSIDE.includes(status ?? "")) { await mark(db, e, "[group_joined"); continue; }
      if (!day) continue;
      const name = await nameOf(db, e.user_id);
      if (step === "nudge") {
        await mark(db, e, "[group_nudge"); // first, so a failure is never repeated every 15 minutes
        if (await sendGroupInvite(cfg, Number(link.chat_id), group, name.name, true)) n++;
      } else {
        await mark(db, e, "[group_alert");
        await sendText(cfg.bot_token, cfg.admin_chat_id,
          `👥 ${name.name} لسه ما دخلتش جروب الحصة على تيليجرام بعد دعوتين. ممكن تضيفيها بإيدك.`);
        n++;
      }
      continue;
    }

    // Paid but never pressed Start: the bot cannot write first, so one email.
    const paid = e.payment_status === "PAID" && e.approval_status === "APPROVED";
    if (day && paid && !link?.chat_id && !markedAt(e.admin_notes, "start_nudge") && !(e.admin_notes ?? "").includes("[nudge_telegram ")) {
      const since = markedAt(e.admin_notes, "confirm_admin") ?? new Date(e.created_at).getTime();
      if (Date.now() - since < 24 * HOUR || !link?.link_code) continue;
      const who = await nameOf(db, e.user_id);
      if (!who.email) continue;
      await mark(db, e, "[start_nudge");
      const res = await fetch(`${env.url}/functions/v1/send-confirmation-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.serviceKey}` },
        body: JSON.stringify({
          template: "admin_message", language: "ar", email: who.email, name: who.name,
          subject: "خطوة واحدة لتصلك مواعيد حصصك",
          body: "اضغط الزر ثم زر Start في تيليجرام، لتصلك تذكيرات الحصص ورابط جروب مجموعتك.",
          cta_url: trialBotLink(link.link_code), cta_label: "افتح تيليجرام",
        }),
      });
      if (res.ok) n++; else console.error("start nudge email", e.id, res.status);
    }
  }
  return n;
}

async function nameOf(db: Db, userId: string): Promise<{ name: string; email: string | null }> {
  const { data } = await db.from("profiles").select("name, email").eq("user_id", userId).maybeSingle();
  return { name: data?.name?.trim() || "طالب", email: data?.email ?? null };
}
