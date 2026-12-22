// Re, 22 Dec 2026: a new private student gets her personal bot link, but the
// trail went cold between that message and a Klovers account. Now the bot
// finishes the job in the same chat:
//
//   1. /start <her code>   -> linked to her teacher_students row (index.ts),
//                             then the bot asks for her email.
//   2. She sends the email -> the bot makes her site account (name from the row),
//                             ties it to the row (teacher_students.user_id/email)
//                             and sends a one-tap sign-in link to THIS chat.
//   3. /login any time     -> a fresh sign-in link, only to the Telegram chat
//                             that is linked to the account.
//
// Safety, because the sign-in link goes to Telegram and not to the email:
//   * An email that already belongs to an account is NEVER linked or given a
//     sign-in link here. Anyone holding a student's link could otherwise type
//     someone else's email and walk into that account. Re is told instead.
//   * /login only answers the exact Telegram user the chat was linked with.
//   * Re is told about every account made this way.

// deno-lint-ignore no-explicit-any
type Db = any;
type Send = (token: string, chatId: number | string, text: string) => Promise<void>;
type From = { id?: number; first_name?: string; last_name?: string; username?: string } | undefined;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SITE = "https://kloversegy.com";

/** The row a private student's chat is linked to, or null. */
async function linkedStudent(supabase: Db, chatId: number, tgUserId: number | undefined) {
  const { data: links } = await supabase.from("telegram_links")
    .select("teacher_student_id, user_id, tg_user_id")
    .eq("chat_id", chatId).limit(5);
  for (const l of links ?? []) {
    if (l.tg_user_id != null && tgUserId != null && l.tg_user_id !== tgUserId) continue;
    return l as { teacher_student_id: string | null; user_id: string | null; tg_user_id: number | null };
  }
  return null;
}

async function signInLink(supabase: Db, email: string): Promise<string | null> {
  const { data, error } = await supabase.auth.admin.generateLink({
    type: "magiclink",
    email,
    options: { redirectTo: `${SITE}/dashboard` },
  });
  if (error) {
    console.error("generateLink failed", error.message);
    return null;
  }
  return data?.properties?.action_link ?? null;
}

/** Right after a private student links: ask for her email if she has no account yet. */
export async function askForEmailIfNoAccount(
  supabase: Db, botToken: string, send: Send, chatId: number, teacherStudentId: string,
): Promise<void> {
  const { data: student } = await supabase.from("teacher_students")
    .select("user_id").eq("id", teacherStudentId).maybeSingle();
  if (!student || student.user_id) return;
  await send(botToken, chatId,
    "بقيت خطوة واحدة 🌸\n" +
    "اكتب بريدك الإلكتروني هنا في رسالة، وسأنشئ لك حساباً على موقع Klovers وأرسل لك رابط الدخول.");
}

/** /login in a private chat. Returns true when handled. */
export async function handleLogin(
  supabase: Db, botToken: string, send: Send, chatId: number, from: From, text: string,
): Promise<boolean> {
  if (!/^\/login(?:@\w+)?$/i.test(text.trim())) return false;
  const link = await linkedStudent(supabase, chatId, from?.id);
  let userId = link?.user_id ?? null;
  if (!userId && link?.teacher_student_id) {
    const { data } = await supabase.from("teacher_students")
      .select("user_id").eq("id", link.teacher_student_id).maybeSingle();
    userId = data?.user_id ?? null;
  }
  if (!userId) {
    await send(botToken, chatId, "لا يوجد حساب مرتبط بهذه المحادثة بعد 🙏 أرسل بريدك الإلكتروني هنا وسأنشئ لك حساباً.");
    return true;
  }
  const { data: prof } = await supabase.from("profiles")
    .select("email").eq("user_id", userId).maybeSingle();
  const url = prof?.email ? await signInLink(supabase, prof.email) : null;
  await send(botToken, chatId, url
    ? `هذا رابط دخولك إلى Klovers 👇\n${url}\nيعمل الرابط مرة واحدة ولمدة قصيرة، وإن انتهى اكتب /login مرة أخرى.`
    : "تعذر إنشاء رابط الدخول الآن 🙏 ستتواصل معك ريهام.");
  return true;
}

/**
 * A private message that is an email, from a chat linked to a private student
 * who has no account yet. Returns true when handled.
 */
export async function handleStudentAccountEmail(
  supabase: Db, botToken: string, adminChatId: string, send: Send,
  chatId: number, from: From, text: string,
  /** Runs once her account exists: group, bundle. Never fails the account. */
  afterAccount?: (teacherStudentId: string) => Promise<void>,
): Promise<boolean> {
  const email = text.trim().toLowerCase();
  if (!EMAIL_RE.test(email) || !from?.id) return false;

  const link = await linkedStudent(supabase, chatId, from.id);
  if (!link?.teacher_student_id) return false;
  const { data: student } = await supabase.from("teacher_students")
    .select("id, full_name, user_id").eq("id", link.teacher_student_id).maybeSingle();
  if (!student || student.user_id) return false;

  const handle = from.username ? ` @${from.username}` : "";

  const { data: existing } = await supabase.from("profiles")
    .select("user_id").ilike("email", email).limit(1);
  if (existing?.[0]) {
    await send(botToken, chatId,
      "هذا البريد عليه حساب سابق في Klovers 🙏 ستتواصل معك ريهام لربطه بأمان.");
    await send(botToken, adminChatId,
      `⚠️ ${student.full_name}${handle} بعتت الإيميل ${email} وعليه حساب موجود. ` +
      `ما ربطتش ولا بعتّ لينك دخول. اربطيه بنفسك لو هو حسابها.`);
    return true;
  }

  const { data: created, error } = await supabase.auth.admin.createUser({
    email,
    password: crypto.randomUUID() + "Aa1!",
    email_confirm: true,
    user_metadata: { name: student.full_name },
  });
  if (error || !created?.user) {
    const taken = /already|registered|exists/i.test(error?.message ?? "");
    console.error("student account createUser failed", error?.message);
    await send(botToken, chatId, taken
      ? "هذا البريد عليه حساب سابق في Klovers 🙏 ستتواصل معك ريهام لربطه بأمان."
      : "حدثت مشكلة أثناء إنشاء الحساب 🙏 حاول إرسال البريد مرة أخرى بعد قليل.");
    await send(botToken, adminChatId,
      `⚠️ فشل عمل حساب لـ ${student.full_name}${handle} بالإيميل ${email}: ${error?.message ?? "no user returned"}`);
    return true;
  }

  const userId = created.user.id;
  await supabase.from("profiles").update({ name: student.full_name, email }).eq("user_id", userId);
  const { error: tie } = await supabase.from("teacher_students")
    .update({ user_id: userId, email, updated_at: new Date().toISOString() })
    .eq("id", student.id).is("user_id", null);
  if (tie) console.error("teacher_students user_id tie failed", tie.message);

  const url = await signInLink(supabase, email);
  await send(botToken, chatId,
    `تم يا ${student.full_name} ✅ أنشأت لك حساباً في Klovers بالبريد ${email}.\n` +
    (url
      ? `ادخل من هذا الرابط 👇\n${url}\nيعمل الرابط مرة واحدة ولمدة قصيرة، وإن انتهى اكتب /login وسأرسل لك رابطاً جديداً.`
      : "اكتب /login وسأرسل لك رابط الدخول."));
  await send(botToken, adminChatId,
    `🆕 ${student.full_name}${handle} اتعمل لها حساب على الموقع بالإيميل ${email} من تيليجرام.`);
  if (afterAccount && !tie) {
    try {
      await afterAccount(student.id);
    } catch (e) {
      console.error("after-account steps failed", e);
    }
  }
  return true;
}
