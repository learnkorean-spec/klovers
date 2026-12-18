import { useState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { WHATSAPP_BASE } from "@/lib/siteConfig";

interface Props {
  /** Which CTA this form sits behind (footer, final_cta, dashboard...). */
  cta: string;
  prefill?: string;
  /** Called after a successful send, e.g. to close the dialog. */
  onSent?: () => void;
}

const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

const COPY = {
  en: {
    name: "Your name (optional)",
    contact: "Email or WhatsApp number",
    message: "Your message",
    send: "Send message",
    sending: "Sending...",
    sent: "Message received. We will reply soon.",
    needContact: "Add an email or a WhatsApp number so we can reply.",
    needMessage: "Please write your message.",
    failed: "Your message was not sent, and it has not been lost. You can send it on WhatsApp instead:",
    wa: "Send on WhatsApp",
    another: "Send another message",
  },
  ar: {
    name: "الاسم (اختياري)",
    contact: "البريد الإلكتروني أو رقم واتساب",
    message: "رسالتك",
    send: "إرسال الرسالة",
    sending: "جارٍ الإرسال...",
    sent: "وصلتنا رسالتك وسيصلك الرد قريبًا.",
    needContact: "أضف بريدًا إلكترونيًا أو رقم واتساب حتى يصلك الرد.",
    needMessage: "اكتب رسالتك من فضلك.",
    failed: "تعذّر إرسال رسالتك، ولم تضع. يمكنك إرسالها عبر واتساب:",
    wa: "إرسال عبر واتساب",
    another: "إرسال رسالة أخرى",
  },
  id: {
    name: "Nama (opsional)",
    contact: "Email atau nomor WhatsApp",
    message: "Pesan Anda",
    send: "Kirim pesan",
    sending: "Mengirim...",
    sent: "Pesan diterima. Kami akan segera membalas.",
    needContact: "Tambahkan email atau nomor WhatsApp agar kami bisa membalas.",
    needMessage: "Silakan tulis pesan Anda.",
    failed: "Pesan Anda tidak terkirim, dan tidak hilang. Anda bisa mengirimnya lewat WhatsApp:",
    wa: "Kirim lewat WhatsApp",
    another: "Kirim pesan lain",
  },
} as const;

/**
 * The message box CTA. Posts to the submit-message edge function, which stores
 * the message in site_messages; /admin/today lists it there.
 *
 * Same rule as the contact page: never claim success unless the server said so,
 * and never clear the visitor's text on failure. A failed send keeps every
 * field and offers the same text as a WhatsApp link.
 */
const MessageBox = ({ cta, prefill = "", onSent }: Props) => {
  const { language } = useLanguage();
  const c = COPY[language === "ar" ? "ar" : language === "id" ? "id" : "en"];
  const { user } = useAuth();

  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [message, setMessage] = useState(prefill);
  const [website, setWebsite] = useState(""); // honeypot
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [failed, setFailed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // A signed-in student does not have to type an address they already gave us.
  const contactValue = contact || user?.email || "";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    setError(null);
    setFailed(false);

    const text = message.trim();
    const rawContact = contactValue.trim();
    if (text.length < 3) return setError(c.needMessage);
    if (!rawContact) return setError(c.needContact);

    const isEmail = EMAIL_RE.test(rawContact);
    const digits = rawContact.replace(/[^0-9]/g, "");
    if (!isEmail && digits.length < 8) return setError(c.needContact);

    setSending(true);
    try {
      const { error: fnError } = await supabase.functions.invoke("submit-message", {
        body: {
          name: name.trim(),
          email: isEmail ? rawContact.toLowerCase() : "",
          phone: isEmail ? "" : rawContact,
          message: text,
          cta,
          language,
          page_path: window.location.pathname,
          user_id: user?.id,
          website,
        },
      });
      if (fnError) throw fnError;
      setSent(true);
      setMessage("");
      onSent?.();
    } catch (err) {
      console.error("[message-box] submit-message failed:", err);
      setFailed(true);
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div role="status" className="space-y-3 text-center">
        <p className="text-sm font-medium text-foreground">{c.sent}</p>
        <Button type="button" variant="outline" size="sm" onClick={() => setSent(false)}>
          {c.another}
        </Button>
      </div>
    );
  }

  const waLink = `${WHATSAPP_BASE}?text=${encodeURIComponent(message.trim())}`;

  return (
    <form onSubmit={submit} className="space-y-3" noValidate>
      <Input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder={c.name}
        aria-label={c.name}
        maxLength={100}
        autoComplete="name"
      />
      <Input
        value={contactValue}
        onChange={(e) => setContact(e.target.value)}
        placeholder={c.contact}
        aria-label={c.contact}
        maxLength={254}
        autoComplete="email"
        dir="ltr"
      />
      <Textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder={c.message}
        aria-label={c.message}
        rows={4}
        maxLength={1500}
      />
      {/* Honeypot: hidden from people and screen readers, bots fill it. */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
      />
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {failed && (
        <div role="alert" className="space-y-2 rounded-md border border-destructive/40 p-3 text-sm">
          <p>{c.failed}</p>
          <Button asChild size="sm" variant="outline">
            <a href={waLink} target="_blank" rel="noopener noreferrer">
              {c.wa}
            </a>
          </Button>
        </div>
      )}
      <Button type="submit" disabled={sending} className="w-full">
        <Send className="mr-2 h-4 w-4 rtl:rotate-180" />
        {sending ? c.sending : c.send}
      </Button>
    </form>
  );
};

export default MessageBox;
