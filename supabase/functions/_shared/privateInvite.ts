// The "how to book" message for a new private student, sent into her own group
// the first time she joins it. Nothing for Re to press: her only step is
// confirming the payment receipt (Re, 22 Dec 2026).
//
// Arabic is masculine (neutral) Standard Arabic: Re's standing rule.

// deno-lint-ignore no-explicit-any
type Db = any;

const SITE = "https://kloversegy.com";
const BOT = "@learnkoreanwithkloversbot";
const SUBJECT_EN: Record<string, string> = { korean: "Korean", english: "English", hungarian: "Hungarian" };

export function bookingInviteText(name: string): string {
  return [
    `أهلاً ${name.trim().split(/\s+/)[0]} 🌸`,
    "لحجز حصصك الخاصة على الموقع:",
    "",
    `1️⃣ افتح المحادثة الخاصة مع البوت ${BOT} واكتب /login ليصلك رابط الدخول إلى حسابك.`,
    `2️⃣ بعد الدخول افتح ${SITE}/enroll-now واختر الحصص الخاصة (Private).`,
    "3️⃣ اختر الباقة والأيام والمواعيد. مدة الحصة ساعة، ويمكن اختيار أكثر من يوم في الأسبوع (الأيام الإضافية لها تكلفة وتظهر لك قبل الدفع).",
    "4️⃣ ادفع ثم ارفع صورة الإيصال. يمكن أيضاً اختيار الدفع لاحقاً.",
    "",
    "بعد تأكيد الدفع يصلك هنا رابط الحصة ومواعيدك.",
  ].join("\n");
}

export type BookingInvite = "sent" | "not_student" | "already" | "has_booking" | "failed";

/**
 * Called when somebody joins a group. Sends only when the joiner is a private
 * student with an account, this is HER group (the title telegram-private-group
 * gave it), and she has no private booking or package yet. Once.
 */
export async function sendBookingInvite(
  supabase: Db,
  send: (chatId: number, text: string) => Promise<boolean>,
  join: { chatId: number; chatTitle: string; userId: number },
): Promise<BookingInvite> {
  const { data: links } = await supabase.from("telegram_links")
    .select("teacher_student_id").eq("chat_id", join.userId);
  const ids = (links ?? []).map((l: { teacher_student_id: string }) => l.teacher_student_id);
  if (ids.length === 0) return "not_student";

  const { data: students } = await supabase.from("teacher_students")
    .select("id, full_name, subject, user_id, booking_invite_sent_at").in("id", ids);
  // deno-lint-ignore no-explicit-any
  const student = (students ?? []).find((s: any) =>
    `${s.full_name.trim()} ${SUBJECT_EN[s.subject] ?? ""}`.trim().slice(0, 120) === join.chatTitle.trim());
  if (!student?.user_id) return "not_student";
  if (student.booking_invite_sent_at) return "already";

  const { data: bundles } = await supabase.from("student_bundles")
    .select("id").eq("student_id", student.id).limit(1);
  const { data: enrollments } = await supabase.from("enrollments")
    .select("id").eq("user_id", student.user_id).eq("plan_type", "private").is("deleted_at", null).limit(1);
  if (bundles?.length || enrollments?.length) return "has_booking";

  // Claim before sending, so two join updates cannot send it twice.
  const { data: claimed } = await supabase.from("teacher_students")
    .update({ booking_invite_sent_at: new Date().toISOString() })
    .eq("id", student.id).is("booking_invite_sent_at", null).select("id");
  if (!claimed?.length) return "already";

  if (await send(join.chatId, bookingInviteText(student.full_name))) return "sent";
  await supabase.from("teacher_students").update({ booking_invite_sent_at: null }).eq("id", student.id);
  return "failed";
}
