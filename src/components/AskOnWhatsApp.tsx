import { MessageCircle } from "lucide-react";
import { WHATSAPP_BASE } from "@/lib/siteConfig";
import { trackAndOpenWhatsApp } from "@/lib/leadTracking";

/** A WhatsApp button with the message already written, for payment details. */
export default function AskOnWhatsApp({ label, message, cta }: { label: string; message: string; cta: string }) {
  const href = `${WHATSAPP_BASE}?text=${encodeURIComponent(message)}`;
  return (
    <a
      href={href}
      onClick={(e) => { e.preventDefault(); trackAndOpenWhatsApp(href, { cta_label: cta }); }}
      target="_blank"
      rel="noopener noreferrer"
      className="card-edge flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-card px-4 py-2 text-sm font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <MessageCircle className="h-4 w-4" aria-hidden="true" /> {label}
    </a>
  );
}
