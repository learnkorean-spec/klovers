// One reminder per class and chat. Students taught together (same Telegram
// group, same Meet link, same start) get one message that names all of them.

export type ReminderRow = {
  session_id: string;
  full_name: string;
  chat_id: number;
  meeting_url: string;
  session_date: string;
  start_time: string;
  timezone: string;
};

export function groupReminders<T extends ReminderRow>(rows: T[]): T[][] {
  const byClass = new Map<string, T[]>();
  for (const r of rows) {
    const key = [r.chat_id, r.meeting_url, r.session_date, r.start_time, r.timezone].join("|");
    byClass.set(key, [...(byClass.get(key) ?? []), r]);
  }
  return [...byClass.values()];
}

/** "Solafa و Lamar" / "Solafa and Lamar". */
export function joinNames(names: string[], lang: string): string {
  const real = names.map((n) => (n ?? "").trim()).filter(Boolean);
  return real.join(lang === "en" ? " and " : " و ");
}

export type PrivateLink = { chat_id: number | null; tg_user_id: number | null };

/**
 * The reminder went to a group. Private chats of the students who are not in
 * that group (invited, never joined, or left): they need the link there.
 * Only a clear "not a member" counts, so a Telegram hiccup sends nothing twice.
 */
export async function privateChatsOutsideGroup(
  groupChatId: number,
  links: PrivateLink[],
  memberStatus: (chatId: number, userId: number) => Promise<string | null>,
): Promise<number[]> {
  if (groupChatId > 0) return [];
  const out: number[] = [];
  for (const l of links) {
    const chat = Number(l.chat_id);
    if (!(chat > 0)) continue;
    // A private chat's id is the person's own id.
    const status = await memberStatus(groupChatId, Number(l.tg_user_id ?? chat));
    if (status === "left" || status === "kicked") out.push(chat);
  }
  return out;
}

export async function getMemberStatus(token: string, chatId: number, userId: number): Promise<string | null> {
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/getChatMember?chat_id=${chatId}&user_id=${userId}`);
    const body = await res.json();
    return body?.ok ? body.result?.status ?? null : null;
  } catch (e) {
    console.error("getChatMember failed", e);
    return null;
  }
}
