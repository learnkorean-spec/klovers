// Re's answer to "2 classes passed without payment": one more week, or free the
// time. The question comes from fn_check_unpaid_private (hourly, in the database).

// deno-lint-ignore no-explicit-any
type Db = any;

export function readDefer(data: unknown): { action: "week" | "close"; bundleId: string } | null {
  const m = typeof data === "string" ? data.match(/^df:(week|close):([0-9a-f-]{36})$/i) : null;
  return m ? { action: m[1] as "week" | "close", bundleId: m[2] } : null;
}

/** "dg:" = the same question about a group student (group_pay_holds). */
export function readGroupDefer(data: unknown): { action: "week" | "close"; ref: string } | null {
  const m = typeof data === "string" ? data.match(/^dg:(week|close):([0-9a-f-]{36})$/i) : null;
  return m ? { action: m[1] as "week" | "close", ref: m[2] } : null;
}

export async function handleGroupDefer(db: Db, tap: { action: "week" | "close"; ref: string }): Promise<string> {
  const { data: row, error } = await db.from("group_pay_open").select("name, class_name").eq("ref_id", tap.ref).maybeSingle();
  if (error) throw error;
  const who = row ? `${row.name} (${row.class_name ?? "جروب"})` : "الطالب";
  const { data: result, error: deferError } = await db.rpc("fn_group_pay_defer", { _ref: tap.ref, _action: tap.action });
  if (deferError) throw deferError;
  switch (result) {
    case "deferred": return `✅ ${who}: اتأجل الدفع أسبوع، والمقعد لسه محجوز له.`;
    case "already": return `✅ ${who}: التأجيل متسجل قبل كده.`;
    case "limit": return `${who}: خلص الأسبوعين، ومفيش تأجيل تاني.`;
    case "closed_now": return `🔒 ${who}: المقعد بقى فاضي. شيليه من جروب تيليجرام لو لسه جواه.`;
    case "closed": return `🔒 ${who}: المقعد فاضي من قبل كده.`;
    case "paid": return `✅ ${who} دفع أو إيصاله تحت المراجعة.`;
    default: return "الحجز ده مش موجود.";
  }
}

export async function handleDefer(db: Db, tap: { action: "week" | "close"; bundleId: string }): Promise<string> {
  const { data: b, error } = await db.from("student_bundles")
    .select("teacher_students(full_name)").eq("id", tap.bundleId).maybeSingle();
  if (error) throw error;
  const name = b?.teacher_students?.full_name ?? "الطالب";
  const { data: result, error: deferError } = await db.rpc("fn_pay_defer", { _bundle: tap.bundleId, _action: tap.action });
  if (deferError) throw deferError;
  switch (result) {
    case "deferred": return `✅ ${name}: اتأجل الدفع أسبوع، والميعاد لسه محجوز له.`;
    case "already": return `✅ ${name}: التأجيل متسجل قبل كده.`;
    case "limit": return `${name}: خلص الأسبوعين، ومفيش تأجيل تاني.`;
    case "closed_now": return `🔒 ${name}: الميعاد اتقفل ورجع متاح على الموقع. امسحي حصصه الجاية من جوجل كالندر.`;
    case "closed": return `🔒 ${name}: الميعاد مقفول قبل كده.`;
    case "paid": return `✅ ${name} دفع خلاص.`;
    default: return "الباقة دي مش موجودة.";
  }
}
