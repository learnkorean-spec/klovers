// Re, 9 Dec 2026: "the telegram bot must always check new joiners to fill the
// gaps in the process". Students land in a class group on Telegram (Re adds
// them, or they use an invite link) long before, or without ever, getting an
// account, a seat in the matching site group and an enrolment. Nada Hamdy was
// added to "Friday at 15:00 Cairo" with none of the three.
//
// When a Telegram class group is mapped to a site group
// (telegram_chats.pkg_group_id), every new joiner gets:
//   * in the group: a welcome with the direct join link for THIS class
//     (/ar/join/<level>-<weekday>, which opens /enroll-now with the class
//     preselected), unless she is already fully set up;
//   * to Re: who joined and which steps are still missing.
// The bot sees new_chat_members as a plain member (service messages reach a
// bot even with privacy mode on), so no admin rights are needed.

// deno-lint-ignore no-explicit-any
type Db = any;
type Send = (token: string, chatId: number | string, text: string) => Promise<void>;
type TgUser = { id?: number; is_bot?: boolean; first_name?: string; last_name?: string; username?: string };

const DAY_SLUGS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const DAY_AR = ["الأحد", "الاتنين", "التلات", "الأربع", "الخميس", "الجمعة", "السبت"];
const LEVEL_AR: Record<string, string> = {
  hangul: "الهانغل",
  level_1: "المستوى الأول",
  level_2: "المستوى التاني",
  level_3: "المستوى التالت",
  level_4: "المستوى الرابع",
  level_5: "المستوى الخامس",
  level_6: "المستوى السادس",
};

function nameOf(u: TgUser): string {
  const full = [u.first_name, u.last_name].filter(Boolean).join(" ");
  return full || (u.username ? `@${u.username}` : "");
}

function timeAr(t: string | null | undefined): string {
  if (!t) return "";
  const [hh, mm] = t.split(":").map(Number);
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  const part = hh < 12 ? "الصبح" : hh < 17 ? "العصر" : "بالليل";
  return `${h12}${mm ? `:${String(mm).padStart(2, "0")}` : ""} ${part}`;
}

/** Which site account is this Telegram user, if the bot can tell. */
async function findUser(supabase: Db, tgId: number): Promise<string | null> {
  const { data: links } = await supabase.from("telegram_links")
    .select("user_id").eq("tg_user_id", tgId).not("user_id", "is", null).limit(1);
  if (links?.[0]?.user_id) return links[0].user_id;

  const { data: trials } = await supabase.from("trial_telegram")
    .select("booking_id").eq("tg_user_id", tgId).limit(1);
  const bookingId = trials?.[0]?.booking_id;
  if (!bookingId) return null;
  const { data: booking } = await supabase.from("trial_bookings")
    .select("email").eq("id", bookingId).maybeSingle();
  if (!booking?.email) return null;
  const { data: prof } = await supabase.from("profiles")
    .select("user_id").ilike("email", booking.email).limit(1);
  return prof?.[0]?.user_id ?? null;
}

export const BOT_JOIN_LINK = "https://t.me/learnkoreanwithkloversbot?start=join";

/** The class a site group runs: its direct join link and an Arabic label. */
export async function classInfo(supabase: Db, groupId: string | null): Promise<{ joinLink: string; classLabel: string }> {
  const { data: group } = groupId
    ? await supabase.from("pkg_groups").select("id, package_id").eq("id", groupId).maybeSingle()
    : { data: null };
  const { data: pkg } = group?.package_id
    ? await supabase.from("schedule_packages")
      .select("level, day_of_week, start_time").eq("id", group.package_id).maybeSingle()
    : { data: null };
  const level: string = pkg?.level ?? "";
  const dow: number | null = pkg?.day_of_week ?? null;
  const joinLink = level && dow != null && dow >= 0 && dow <= 6
    ? `https://kloversegy.com/ar/join/${level.toLowerCase()}-${DAY_SLUGS[dow]}`
    : "https://kloversegy.com/ar/enroll-now";
  const classLabel = [
    LEVEL_AR[level] ?? level,
    dow != null ? `يوم ${DAY_AR[dow]}` : "",
    pkg?.start_time ? `الساعة ${timeAr(pkg.start_time)} بتوقيت القاهرة` : "",
  ].filter(Boolean).join("، ");
  return { joinLink, classLabel };
}

/** Returns true when the chat is a mapped class group (the join is handled). */
export async function handleClassGroupJoin(
  supabase: Db,
  botToken: string,
  adminChatId: string,
  sendMessage: Send,
  chatId: number,
  chatTitle: string,
  members: TgUser[],
): Promise<boolean> {
  const { data: chat } = await supabase.from("telegram_chats")
    .select("pkg_group_id").eq("chat_id", chatId).maybeSingle();
  const groupId: string | null = chat?.pkg_group_id ?? null;
  if (!groupId) return false;

  const { joinLink, classLabel } = await classInfo(supabase, groupId);

  for (const m of members) {
    if (m.is_bot || !m.id) continue;
    const name = nameOf(m);
    const userId = await findUser(supabase, m.id);
    const gaps: string[] = [];

    if (!userId) {
      // Remember her, so pressing Start on the bot later can tie this
      // Telegram account to the site account she registers.
      await supabase.from("telegram_group_joins").upsert({
        tg_user_id: m.id,
        group_chat_id: chatId,
        tg_username: m.username ?? null,
        tg_first_name: m.first_name ?? null,
        joined_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }, { onConflict: "tg_user_id" });
      gaps.push("مش مربوطة بأي حساب على الموقع (البوت مش عارف هي مين)");
    } else {
      const { data: seat } = await supabase.from("pkg_group_members")
        .select("member_status").eq("group_id", groupId).eq("user_id", userId).maybeSingle();
      if (!seat || seat.member_status !== "active") gaps.push("مش متسجلة في الجروب ده على الموقع");

      const { data: tl } = await supabase.from("telegram_links")
        .select("chat_id").eq("user_id", userId).maybeSingle();
      if (!tl?.chat_id) gaps.push("مش مربوطة بالبوت (مش هتوصلها تنبيهات الحصص)");

      const { data: enr } = await supabase.from("enrollments")
        .select("payment_status")
        .eq("user_id", userId).is("deleted_at", null).eq("enrollment_status", "active")
        .order("created_at", { ascending: false }).limit(1);
      if (!enr?.[0]) gaps.push("مالهاش تسجيل (enrollment) شغال");
      else if (enr[0].payment_status !== "PAID") gaps.push("لسه ما دفعتش");
    }

    const needsSignup = !userId || gaps.some((g) => g.includes("الجروب") || g.includes("تسجيل"));
    const hello = name ? `أهلاً بيكي ${name}` : "أهلاً بيكي";
    await sendMessage(botToken, chatId, needsSignup
      ? `${hello} في جروب ${chatTitle} 🇰🇷🌸\n` +
        `عشان مكانك في الكلاس يتثبت وتوصلك مواعيد الحصص ولينك الحصة والكتاب، سجلي من هنا:\n` +
        `👉 ${joinLink}\n` +
        `الكلاس هيكون متختار جاهز: ${classLabel}.\n\n` +
        `وبعد ما تسجلي، دوسي هنا واضغطي Start عشان توصلك مواعيد الحصص ولينك الكلاس على تيليجرام:\n` +
        `👉 ${BOT_JOIN_LINK}\n\n` +
        `لو عندك أي سؤال اكتبيه هنا.`
      : `${hello} في جروب ${chatTitle} 🇰🇷🌸 نورتي!`);

    await sendMessage(botToken, adminChatId,
      `👋 ${name || "حد جديد"} دخل جروب "${chatTitle}".\n` +
      (gaps.length
        ? `ناقص:\n${gaps.map((g) => `• ${g}`).join("\n")}\n` +
          (needsSignup ? `اتبعتلها في الجروب لينك التسجيل (${joinLink}) ولينك البوت.` : "")
        : "✅ حسابها وتسجيلها ومكانها في الجروب كلهم تمام."));
  }
  return true;
}
