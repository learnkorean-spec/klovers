import { de } from "@/i18n/deRuntime";
import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import MessageBox from "@/components/MessageBox";
import { useLanguage } from "@/contexts/LanguageContext";
import { OPEN_MESSAGE_BOX_EVENT, type OpenMessageBoxDetail } from "@/lib/messageBox";

/**
 * The one dialog behind every "Send us a message" button. Mounted once in
 * App.tsx; buttons open it with openMessageBox(cta) from @/lib/messageBox.
 */
const MessageBoxHost = () => {
  const { language } = useLanguage();
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState<OpenMessageBoxDetail>({ cta: "unknown" });
  // Remounts the form on each open so a previous "sent" state does not linger.
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    const onOpen = (e: Event) => {
      setDetail((e as CustomEvent<OpenMessageBoxDetail>).detail ?? { cta: "unknown" });
      setNonce((n) => n + 1);
      setOpen(true);
    };
    window.addEventListener(OPEN_MESSAGE_BOX_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_MESSAGE_BOX_EVENT, onOpen);
  }, []);

  const isAr = language === "ar";
  const isId = language === "id";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-md" dir={isAr ? "rtl" : "ltr"}>
        <DialogHeader>
          <DialogTitle>{isAr ? "راسلنا" : isId ? "Kirim pesan" : de("Send us a message")}</DialogTitle>
          <DialogDescription>
            {isAr
              ? "اكتب سؤالك وسنرد عليك في أقرب وقت."
              : isId
              ? "Tulis pertanyaan Anda dan kami akan segera membalas."
              : de("Write your question and we will reply as soon as we can.")}
          </DialogDescription>
        </DialogHeader>
        <MessageBox key={nonce} cta={detail.cta} prefill={detail.prefill} onSent={() => setTimeout(() => setOpen(false), 2500)} />
      </DialogContent>
    </Dialog>
  );
};

export default MessageBoxHost;
