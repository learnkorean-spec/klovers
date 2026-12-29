// Admin-only. Gives a private (My students) student her own Telegram group.
//
// Telegram bots cannot create groups. So Re makes a few empty ones by hand,
// titled "FREE 1", "FREE 2" ... and adds the bot as an administrator with
// "Change group info" and "Invite users via link". When a student pays (or Re
// presses the button on her card) this function:
//
//   1. takes the first free group (bot is admin, title starts with FREE),
//   2. renames it after the student ("Mervat Korean"),
//   3. makes a single-use invite link,
//   4. sends the link to the student's PRIVATE Telegram chat if she pressed
//      Start on her personal link, otherwise hands it back for Re to send,
//   5. tells Re, and says how many free groups are left.
//
// No table of its own: a group is "assigned" once its title is the student's
// title, which is also what stops a second payment taking a second group.
// A student whose class already has a group (teacher_students.telegram_group_chat_id,
// or an old group link in telegram_links.chat_id) is left alone.
//
//   { action: "assign", teacher_student_id, auto?: boolean }
//        auto = called by the payment flow: never re-sends a link to a student
//        who already has her group. Without it (the card button) a fresh link
//        is made and sent.
//   { action: "pool" }   how many free groups are ready
//   { action: "assign_group", pkg_group_id, title }  the Telegram group of a
//        class group: the linked one, else the next free one.
//   { action: "members", pkg_group_id }  who of the class is in its Telegram
//        group. Reads only, sends nothing.
//   { action: "invite_member", pkg_group_id, user_id }  a single-use invite to
//        the class's Telegram group for a student already seated in it, sent to
//        her private chat, or handed back when she is not on the bot. A student
//        who is already in the group gets nothing.

import { authorizationError, authorizeRequest } from "../_shared/authorize.ts";
import { askForPhone } from "../_shared/studentPhone.ts";
import { sendBundleNotice } from "../_shared/privateBundleNotice.ts";
import { getMemberStatus } from "../_shared/classReminder.ts";
import { getTelegramConfig, refreshChat, sendText, tg } from "../_shared/telegram.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SUBJECT_EN: Record<string, string> = { korean: "Korean", english: "English", hungarian: "Hungarian", arabic: "Arabic" };
const FREE_TITLE = /^\s*free\b/i;

// deno-lint-ignore no-explicit-any
type Db = any;

/**
 * Groups that are free right now, each checked against Telegram only when it is
 * reached: checking all of them first made a student wait 40 seconds.
 */
async function* freeGroups(supabase: Db, token: string): AsyncGenerator<{ chat_id: number; title: string }> {
  const { data: rows } = await supabase.from("telegram_chats")
    .select("chat_id, title").ilike("title", "free%").lt("chat_id", 0);
  const sorted = [...(rows ?? [])].sort((a: { title: string }, b: { title: string }) =>
    a.title.localeCompare(b.title, "en", { numeric: true }));
  for (const r of sorted) {
    const fresh = await refreshChat(supabase, token, Number(r.chat_id));
    if (!fresh || !FREE_TITLE.test(fresh.title ?? "")) continue;
    if (!(fresh.bot_status === "administrator" || fresh.bot_status === "creator") || !fresh.can_invite) continue;
    yield { chat_id: Number(r.chat_id), title: fresh.title ?? "" };
  }
}

/** How many are left, from our own record of the groups. */
async function freeCount(supabase: Db): Promise<number> {
  const { count } = await supabase.from("telegram_chats")
    .select("chat_id", { count: "exact", head: true })
    .ilike("title", "free%").lt("chat_id", 0).eq("can_invite", true);
  return count ?? 0;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const auth = await authorizeRequest(req, "admin-or-service");
  if (!auth.ok) return authorizationError(auth, corsHeaders);
  const supabase = auth.serviceClient;

  let body: { action?: string; teacher_student_id?: string; auto?: boolean; pkg_group_id?: string; hu_slot_id?: string; title?: string; user_id?: string };
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }

  let cfg;
  try {
    cfg = await getTelegramConfig(supabase);
  } catch (e) {
    console.error(e);
    return json({ error: "Telegram is not configured" }, 500);
  }

  if (body.action === "pool") {
    let free = 0;
    for await (const _ of freeGroups(supabase, cfg.bot_token)) free++;
    return json({ free });
  }

  // Re added a bundle: tell a student who is already on the bot (first bundle only).
  if (body.action === "bundle") {
    const id = body.teacher_student_id ?? "";
    if (!UUID.test(id)) return json({ error: "teacher_student_id is required" }, 400);
    const status = await sendBundleNotice(supabase, async (chat, text) => {
      const r = await sendText(cfg.bot_token, chat, text);
      if (!r.ok) throw new Error("send failed");
    }, id);
    return json({ status });
  }

  if (body.action === "assign_group") {
    // A Korean class group, or an English/Arabic/Hungarian class time.
    const column = body.hu_slot_id ? "hu_slot_id" : "pkg_group_id";
    const groupId = body.hu_slot_id ?? body.pkg_group_id ?? "";
    const title = (body.title ?? "").trim().slice(0, 120);
    if (!UUID.test(groupId) || !title || FREE_TITLE.test(title)) return json({ error: "pkg_group_id and title are required" }, 400);
    const { data: linked } = await supabase.from("telegram_chats")
      .select("chat_id, can_invite").eq(column, groupId).limit(1);
    if (linked?.[0]) return json({ chat_id: linked[0].can_invite ? Number(linked[0].chat_id) : null });
    for await (const g of freeGroups(supabase, cfg.bot_token)) {
      const r = await tg(cfg.bot_token, "setChatTitle", { chat_id: g.chat_id, title });
      if (!r.ok) continue;
      await supabase.from("telegram_chats")
        .update({ title, [column]: groupId, updated_at: new Date().toISOString() }).eq("chat_id", g.chat_id);
      return json({ chat_id: g.chat_id });
    }
    return json({ chat_id: null, status: "no_free_group" });
  }

  if (body.action === "members") {
    const groupId = body.pkg_group_id ?? "";
    if (!UUID.test(groupId)) return json({ error: "pkg_group_id is required" }, 400);
    const { data: chats } = await supabase.from("telegram_chats").select("chat_id, title").eq("pkg_group_id", groupId).limit(1);
    if (!chats?.[0]) return json({ error: "This class has no Telegram group" }, 409);
    const { data: seats } = await supabase.from("pkg_group_members").select("user_id").eq("group_id", groupId).eq("member_status", "active");
    const ids = (seats ?? []).map((m: { user_id: string }) => m.user_id);
    const { data: links } = await supabase.from("telegram_links").select("user_id, chat_id, tg_user_id").in("user_id", ids).gt("chat_id", 0);
    const count = await tg<number>(cfg.bot_token, "getChatMemberCount", { chat_id: Number(chats[0].chat_id) });
    const students = [];
    for (const id of ids) {
      const link = (links ?? []).find((l: { user_id: string }) => l.user_id === id);
      students.push({
        user_id: id,
        status: link
          ? await getMemberStatus(cfg.bot_token, Number(chats[0].chat_id), Number(link.tg_user_id ?? link.chat_id)) ?? "unknown"
          : "not_on_bot",
      });
    }
    return json({ group_members: count.ok ? count.result : null, group: chats[0].title, students });
  }

  if (body.action === "invite_member") {
    const groupId = body.pkg_group_id ?? "";
    const userId = body.user_id ?? "";
    if (!UUID.test(groupId) || !UUID.test(userId)) return json({ error: "pkg_group_id and user_id are required" }, 400);
    const { data: seat } = await supabase.from("pkg_group_members")
      .select("user_id").eq("group_id", groupId).eq("user_id", userId).eq("member_status", "active").maybeSingle();
    if (!seat) return json({ error: "Student is not in this class" }, 404);
    const { data: chats } = await supabase.from("telegram_chats")
      .select("chat_id, title").eq("pkg_group_id", groupId).eq("can_invite", true).limit(1);
    if (!chats?.[0]) return json({ error: "This class has no Telegram group" }, 409);
    const { data: links } = await supabase.from("telegram_links").select("chat_id, tg_user_id").eq("user_id", userId).gt("chat_id", 0).limit(1);
    // A private chat's id is the person's own id. Already inside: no second invite.
    const member = links?.[0]
      ? await getMemberStatus(cfg.bot_token, Number(chats[0].chat_id), Number(links[0].tg_user_id ?? links[0].chat_id))
      : null;
    if (["member", "administrator", "creator", "restricted"].includes(member ?? "")) {
      return json({ status: "already_member", group: chats[0].title });
    }
    const { data: profile } = await supabase.from("profiles").select("name").eq("user_id", userId).maybeSingle();
    const name = profile?.name?.trim() || "طالب";
    const made = await tg<{ invite_link: string }>(cfg.bot_token, "createChatInviteLink", {
      chat_id: Number(chats[0].chat_id), name: `Student: ${name}`.slice(0, 32), member_limit: 1,
    });
    if (!made.ok) return json({ status: "cannot_invite", detail: made.description }, 409);
    const message = `أهلاً ${name.split(/\s+/)[0]} 🌸\n` +
      `هذا جروب حصتك على تيليجرام. ادخل من هنا:\n${made.result.invite_link}\n` +
      `الرابط يعمل مرة واحدة فقط، فلا ترسله لأحد.`;
    const sent = links?.[0] ? await sendText(cfg.bot_token, Number(links[0].chat_id), message) : null;
    return json({ sent_via: sent?.ok ? "telegram" : "manual", group: chats[0].title, invite_link: made.result.invite_link });
  }

  if (body.action !== "assign") return json({ error: "Unknown action" }, 400);
  const studentId = body.teacher_student_id ?? "";
  if (!UUID.test(studentId)) return json({ error: "teacher_student_id is required" }, 400);

  const { data: student } = await supabase.from("teacher_students")
    .select("id, full_name, subject, status, meeting_url, telegram_group_chat_id").eq("id", studentId).maybeSingle();
  if (!student) return json({ error: "Student not found" }, 404);
  // Paused or left: she may still finish her account, but takes no free group.
  if (body.auto && student.status !== "active") return json({ status: "not_active" });

  const { data: links } = await supabase.from("telegram_links")
    .select("chat_id").eq("teacher_student_id", studentId);
  const chats = (links ?? []).map((l: { chat_id: number | null }) => l.chat_id).filter((c: number | null) => c != null) as number[];
  const title = `${student.full_name.trim()} ${SUBJECT_EN[student.subject] ?? ""}`.trim().slice(0, 120);
  const { data: mine } = await supabase.from("telegram_chats")
    .select("chat_id, title").eq("title", title).lt("chat_id", 0).limit(1);

  // Her class has a group that this function did not name after her.
  const groupChat = student.telegram_group_chat_id ?? chats.find((c) => Number(c) < 0) ?? null;
  if (groupChat !== null && Number(groupChat) !== Number(mine?.[0]?.chat_id)) {
    return json({ status: "has_group", chat_id: Number(groupChat), detail: "Her class already has a Telegram group." });
  }
  // Taught together with another student (same Meet link, e.g. two sisters):
  // they already have one group, so the automatic step never opens a second.
  if (body.auto && student.meeting_url) {
    const { data: classmates, error: mateError } = await supabase.from("teacher_students")
      .select("id").eq("meeting_url", student.meeting_url).eq("status", "active").neq("id", studentId).limit(1);
    if (mateError) return json({ error: "Could not check her class" }, 500);
    if (classmates?.[0]) return json({ status: "shared_class" });
  }
  const privateChat = chats.find((c) => Number(c) > 0) ?? null;

  // Already given a group (title matches)? Paid-and-edited again must not
  // take a second one, or message her twice.
  let chatId: number | null = mine?.[0] ? Number(mine[0].chat_id) : null;
  let reused = chatId !== null;
  if (reused && body.auto) return json({ status: "already", group: title });

  if (chatId === null) {
    let renamed = false;
    for await (const g of freeGroups(supabase, cfg.bot_token)) {
      const r = await tg(cfg.bot_token, "setChatTitle", { chat_id: g.chat_id, title });
      if (r.ok) {
        await supabase.from("telegram_chats").update({ title, updated_at: new Date().toISOString() }).eq("chat_id", g.chat_id);
        chatId = g.chat_id;
        renamed = true;
        break;
      }
    }
    if (!renamed) {
      await sendText(cfg.bot_token, cfg.admin_chat_id,
        `⚠️ ${student.full_name} محتاج جروب ومفيش جروب FREE جاهز. اعملي جروب جديد اسمه FREE وضيفي البوت أدمن (Change group info + Invite users via link)، وبعدها اضغطي زر Telegram group على كارتها.`);
      return json({ status: "no_free_group" }, 409);
    }
  }

  // Class reminders go to this group from now on.
  const { error: groupError } = await supabase.from("teacher_students")
    .update({ telegram_group_chat_id: chatId }).eq("id", studentId);
  if (groupError) console.error("telegram_group_chat_id not saved", groupError);

  const link = await tg<{ invite_link: string }>(cfg.bot_token, "createChatInviteLink", {
    chat_id: chatId,
    name: `Student: ${student.full_name}`.slice(0, 32),
    member_limit: 1,
  });
  if (!link.ok) {
    return json({ status: "cannot_invite", detail: link.description, group: title }, 409);
  }
  const inviteLink = link.result.invite_link;

  const text =
    `أهلاً ${student.full_name.trim().split(/\s+/)[0]} 🌸\n` +
    `هذا جروب حصصك على تيليجرام. ادخل من هنا:\n${inviteLink}\n` +
    `الرابط يعمل مرة واحدة فقط، فلا ترسله لأحد.`;

  let sentVia: "telegram" | "manual" = "manual";
  if (privateChat) {
    const sent = await sendText(cfg.bot_token, Number(privateChat), text);
    if (sent.ok) sentVia = "telegram";
    // Card button (not the automatic flow, which asks by itself): get her number too.
    if (sent.ok && !body.auto) await askForPhone(supabase, cfg.bot_token, Number(privateChat), studentId);
  }

  const free = await freeCount(supabase);
  await sendText(cfg.bot_token, cfg.admin_chat_id,
    `👥 جروب "${title}" ${reused ? "(لينك جديد)" : "اتخصص"} لـ ${student.full_name}. ` +
    (sentVia === "telegram" ? "اللينك اتبعت لها على تيليجرام." : "هي مش مربوطة بشات خاص، فانسخي اللينك وابعتيه لها بنفسك.") +
    `\nجروبات FREE المتبقية: ${free}` + (free <= 2 ? " ⚠️ قاربت تخلص، اعملي جروبات جديدة." : ""));

  return json({
    status: reused ? "relinked" : "assigned",
    group: title,
    invite_link: inviteLink,
    sent_via: sentVia,
    message: text,
    free_left: free,
  });
});
