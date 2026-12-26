import { de } from "@/i18n/deRuntime";
import { useLanguage } from "@/contexts/LanguageContext";
import { WHATSAPP_BASE } from "@/lib/siteConfig";

/** Shown in place of a bare error while card payments are paused. */
const CardClosedNotice = ({ about }: { about?: string }) => {
  const { language } = useLanguage();
  const tr = (en: string, ar: string, id: string) => (language === "ar" ? ar : language === "id" ? id : de(en));
  const message = tr(
    "Hi, I want to pay but card payment is paused on the website.",
    "مرحبًا، أريد الدفع لكن الدفع بالبطاقة متوقف مؤقتًا على الموقع.",
    "Halo, saya ingin membayar tetapi pembayaran kartu sedang dihentikan di situs.",
  );
  return (
    <div role="alert" className="rounded-xl border-2 border-border bg-muted p-4 text-sm text-foreground">
      <p className="font-semibold">
        {tr("Card payment is paused for a short time", "الدفع بالبطاقة متوقف لفترة قصيرة", "Pembayaran kartu sedang dihentikan sebentar")}
      </p>
      <p className="mt-1">
        {tr(
          "Nothing was charged. Message us on WhatsApp and we will arrange the payment with you.",
          "لم يُخصم أي مبلغ. للاتفاق على طريقة الدفع، يمكن التواصل معنا عبر واتساب.",
          "Tidak ada biaya yang ditagih. Kirim pesan lewat WhatsApp dan kami atur pembayarannya bersamamu.",
        )}
      </p>
      <a
        href={`${WHATSAPP_BASE}?text=${encodeURIComponent(about ? `${message} (${about})` : message)}`}
        target="_blank"
        rel="noreferrer"
        className="mt-3 inline-flex min-h-11 items-center rounded-full bg-primary px-5 py-2 font-semibold text-primary-foreground"
      >
        {tr("Message us on WhatsApp", "التواصل عبر واتساب", "Kirim pesan WhatsApp")}
      </a>
    </div>
  );
};

export default CardClosedNotice;
