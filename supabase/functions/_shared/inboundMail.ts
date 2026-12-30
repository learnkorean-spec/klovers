/**
 * Mail that arrives at learnkorean@kloversegy.com (31 Dec 2026).
 *
 * Google Workspace has been suspended since 3 Dec 2026, so the domain's mail is
 * received by Resend. Resend keeps every letter (resend.com > Inboxes); this
 * passes a copy to Re's Gmail so nobody has to look there.
 *
 * The body is only readable with a key that has full access. Until
 * RESEND_READ_KEY is set, the copy carries sender and subject and a link.
 * Pressing Reply in Gmail answers the person who wrote, in both cases.
 */
export type ReceivedMail = { email_id: string; from?: string; to?: string[]; subject?: string; attachments?: { filename?: string }[] };

const OWNER = "reham.elshrkawy@gmail.com";
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export const bareAddress = (from: string): string => (from.match(/<([^<>\s]+@[^<>\s]+)>/)?.[1] ?? from).trim();

/** Our own letters (alerts copied to the academy address) already reach her Gmail. */
export const isOwnMail = (from: string): boolean => /@(?:[a-z0-9-]+\.)*kloversegy\.com$/i.test(bareAddress(from)) || bareAddress(from).toLowerCase() === OWNER;

export function noticeFor(mail: ReceivedMail, body: { text?: string | null; html?: string | null } | null) {
  const from = mail.from ?? "unknown sender";
  const subject = (mail.subject ?? "").replace(/[\r\n]+/g, " ").trim() || "(no subject)";
  const files = (mail.attachments ?? []).map((a) => a.filename).filter(Boolean).join(", ");
  const text = body?.text?.trim() || (body?.html ?? "").replace(/<(style|script)[\s\S]*?<\/\1>/gi, "").replace(/<br\s*\/?>|<\/p>/gi, "\n").replace(/<[^>]+>/g, "").trim();
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#222">
<p><b>${esc(from)}</b> wrote to learnkorean@kloversegy.com</p>
<p><b>${esc(subject)}</b></p>
${text ? `<div dir="auto" style="white-space:pre-wrap;border-left:4px solid #FFFF00;padding-left:12px">${esc(text.slice(0, 20000))}</div>` : `<p>Read it here: <a href="https://resend.com/inboxes">resend.com/inboxes</a></p>`}
${files ? `<p>Files (open them in Resend): ${esc(files)}</p>` : ""}
<p style="color:#666">Press Reply to answer ${esc(bareAddress(from))}.</p></div>`;
  return { to: [OWNER], reply_to: bareAddress(from), subject: `[Klovers mail] ${subject}`.slice(0, 200), html };
}

/** Returns true when the copy was accepted by Resend. */
export async function passToOwner(mail: ReceivedMail, sendKey: string, readKey?: string): Promise<boolean> {
  let body: { text?: string | null; html?: string | null } | null = null;
  if (readKey) {
    const r = await fetch(`https://api.resend.com/emails/receiving/${encodeURIComponent(mail.email_id)}`, { headers: { Authorization: `Bearer ${readKey}` } }).catch(() => null);
    if (r?.ok) body = await r.json().catch(() => null);
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${sendKey}`, "Content-Type": "application/json", "Idempotency-Key": `inbound-${mail.email_id}` },
    body: JSON.stringify({ from: "Klovers mailbox <noreply@kloversegy.com>", ...noticeFor(mail, body) }),
  });
  if (!res.ok) console.error("inbound mail: copy to Gmail failed", res.status, (await res.text()).slice(0, 300));
  return res.ok;
}
