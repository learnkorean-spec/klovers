// A confirmed or declined time whose sender the bot does not know (a guest who
// typed another email): Re gets the list of her students on Telegram and taps
// the right one, and the bot sends that student the message (Re, 23 Dec 2026).
// Never guessed from the name: two students can share one.

import { bookingLine, bookSuggestion, hasPlan } from "./suggestionBooking.ts";
import { sendText, tg, type TelegramConfig } from "./telegram.ts";
import { buildNotice, noticeText, type Suggestion } from "./timeSuggestionNotice.ts";

// deno-lint-ignore no-explicit-any
type Db = any;
type Linked = { chat_id: number; student: { id: string; full_name: string; user_id: string | null } };

/** "sg:<suggestion>:<start of the student id>", under Telegram's 64 bytes. */
export const pickData = (suggestionId: string, studentId: string) => `sg:${suggestionId}:${studentId.slice(0, 8)}`;
export const readPick = (data: unknown) => {
  const m = typeof data === "string" ? data.match(/^sg:([0-9a-f-]{36}):([0-9a-f]{8}|none)$/i) : null;
  return m ? { suggestionId: m[1], student: m[2] } : null;
};

async function linkedStudents(db: Db): Promise<Linked[]> {
  const { data, error } = await db.from("telegram_links")
    .select("chat_id, teacher_students!inner(id, full_name, user_id, status)")
    .not("chat_id", "is", null).eq("teacher_students.status", "active");
  if (error) throw error;
  const byId = new Map<string, Linked>();
  // deno-lint-ignore no-explicit-any
  for (const r of (data ?? []) as any[]) {
    byId.set(r.teacher_students.id, { chat_id: Number(r.chat_id), student: r.teacher_students });
  }
  return [...byId.values()].sort((a, b) => a.student.full_name.localeCompare(b.student.full_name));
}

/** Tells Re the bot could not reach this person, with one button per student. */
export async function askWhichStudent(
  db: Db, cfg: TelegramConfig,
  row: { id: string; name: string; contact: string; status: string }, emailed: boolean,
): Promise<string | null> {
  const students = await linkedStudents(db);
  const buttons = students.map((s) => ({ text: s.student.full_name, callback_data: pickData(row.id, s.student.id) }));
  const rows = [];
  for (let i = 0; i < buttons.length; i += 2) rows.push(buttons.slice(i, i + 2));
  rows.push([{ text: "مش من طلابي", callback_data: `sg:${row.id}:none` }]);
  const sent = await tg(cfg.bot_token, "sendMessage", {
    chat_id: cfg.admin_chat_id,
    text: `⚠️ ${row.name} ما وصلتهوش رسالة ${row.status === "confirmed" ? "تأكيد" : "رفض"} الميعاد على تيليجرام.\n` +
      `الإيميل أو الرقم اللي كتبه: ${row.contact}\nمش مربوط بأي طالب على البوت.\n` +
      `${emailed ? "الرسالة راحت بالإيميل بس." : "وما راحتش بالإيميل كمان."}\n\nلو ده طالب عندك، اختاريه والبوت يبعتله الرسالة:`,
    reply_markup: { inline_keyboard: rows },
  });
  return sent.ok ? null : sent.description;
}

/** Re tapped a student: sends the message there. Returns the line that replaces the question. */
export async function sendToPicked(
  db: Db, cfg: TelegramConfig, pick: { suggestionId: string; student: string },
  env?: { url: string; serviceKey: string },
): Promise<string> {
  const { data: row, error } = await db.from("time_suggestions").select("*").eq("id", pick.suggestionId).maybeSingle();
  if (error) throw error;
  if (!row) return "الطلب ده مش موجود.";
  if (pick.student === "none") return `تمام، ${row.name} مش من طلابك على البوت. كلّميه على: ${row.contact}`;
  const told = String(row.student_notified_via ?? "").split(",").filter(Boolean);
  if (told.includes("telegram")) return `رسالة ${row.name} اتبعتت على تيليجرام قبل كده.`;
  const found = (await linkedStudents(db)).filter((s) => s.student.id.startsWith(pick.student.toLowerCase()));
  if (found.length !== 1) return "الطالب ده مش مربوط بالبوت دلوقتي.";
  const { chat_id, student } = found[0];
  if (env && student.user_id && hasPlan(row)) {
    try {
      row.booking = bookingLine(await bookSuggestion(db, { ...row, user_id: student.user_id }, env));
    } catch (e) {
      console.error("suggestion pick booking", row.id, e);
    }
  }
  const sent = await sendText(cfg.bot_token, chat_id, noticeText(buildNotice(row as Suggestion, null)));
  if (!sent.ok) return `ما قدرتش أبعت لـ ${student.full_name}: ${sent.description}`;
  const { error: saveError } = await db.from("time_suggestions").update({
    ...(student.user_id && !row.user_id ? { user_id: student.user_id } : {}),
    student_notified_at: new Date().toISOString(),
    student_notified_via: [...told, "telegram"].join(","),
  }).eq("id", row.id);
  if (saveError) console.error("suggestion pick not saved", saveError);
  return `✅ اتبعتت رسالة الميعاد لـ ${student.full_name} على تيليجرام.`;
}
