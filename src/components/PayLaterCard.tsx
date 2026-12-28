import { de } from "@/i18n/deRuntime";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";
import AskOnWhatsApp from "@/components/AskOnWhatsApp";

type Result =
  | { status: "sent" | "already_sent"; invite_link: string | null }
  | { status: "link_telegram"; url: string }
  | { status: "no_group" }
  | { status: "waiting"; needed: number };

/**
 * "Pay later": keeps the booking and sends the details on Telegram. A group opens at 3 students.
 * `bank`: outside Egypt this is the only way to book. The student pays later by
 * bank transfer and writes to Re for the account details.
 */
export default function PayLaterCard(
  { enrollmentId, booking, isGroup = false, bank = false, onBook }: {
    enrollmentId?: string; booking?: () => Record<string, unknown>; isGroup?: boolean; bank?: boolean; onBook?: () => void;
  },
) {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [failed, setFailed] = useState(false);
  const say = (en: string, ar: string) => (language === "ar" ? ar : de(en));
  const askBank = (
    <AskOnWhatsApp
      label={say("Ask for the bank details on WhatsApp", "طلب بيانات الحساب البنكي على واتساب")}
      message={say("Hi, I booked a class on Klovers and I would like to pay by bank transfer. Please send me the account details.", "مرحبًا، حجزت حصصًا على Klovers وأريد الدفع بتحويل بنكي. أرجو إرسال بيانات الحساب.")}
      cta="bank_transfer_details"
    />
  );

  const payLater = async () => {
    setBusy(true);
    onBook?.();
    setFailed(false);
    const { data, error } = await supabase.functions.invoke("pay-later", {
      body: booking ? { action: "card", ...booking() } : { enrollment_id: enrollmentId },
    });
    setBusy(false);
    if (error || !data?.status) setFailed(true);
    else setResult(data as Result);
  };

  return (
    <Card className="mt-4">
      <CardContent className="pt-6 space-y-3 text-center">
        {!result && (
          <>
            <p className="text-sm text-muted-foreground">
              {bank ? say(
                "Book now and pay later by bank transfer. After booking, message us on WhatsApp and we send you the account details.",
                "احجز الآن وادفع لاحقًا بتحويل بنكي. بعد الحجز، تواصل معنا على واتساب لنرسل لك بيانات الحساب.",
              ) : isGroup
                ? say(
                  "Not paying now? Keep your seat: when your group has 3 students we send the group link and payment details on Telegram.",
                  "لن تدفع الآن؟ احتفظ بمقعدك، وعندما يصبح في مجموعتك 3 طلاب يصلك رابط المجموعة وتفاصيل الدفع على تيليجرام.",
                )
                : say(
                  "Not paying now? Keep your booking: your package and class days are sent to your Telegram group.",
                  "لن تدفع الآن؟ احتفظ بحجزك، وستصلك الباقة والمواعيد في مجموعة تيليجرام.",
                )}
            </p>
            <Button variant={bank ? "default" : "outline"} className="w-full min-h-11" onClick={payLater} disabled={busy}>
              {busy ? say("One moment...", "لحظة...") : bank ? say("Book now, pay later", "احجز الآن وادفع لاحقًا") : say("Pay later", "ادفع لاحقاً")}
            </Button>
          </>
        )}
        {result?.status === "link_telegram" && (
          <>
            <p className="text-sm">{say("Last step: open Telegram and press Start.", "خطوة أخيرة: افتح تيليجرام واضغط Start.")}</p>
            <Button asChild className="w-full min-h-11">
              <a href={result.url} target="_blank" rel="noopener noreferrer">{say("Open Telegram", "افتح تيليجرام")}</a>
            </Button>
          </>
        )}
        {(result?.status === "sent" || result?.status === "already_sent") && (
          <>
            <p className="text-sm font-semibold">
              {say("Booked. The details are on Telegram.", "تم الحجز. التفاصيل على تيليجرام.")}
            </p>
            {result.invite_link && (
              <Button asChild className="w-full min-h-11">
                <a href={result.invite_link} target="_blank" rel="noopener noreferrer">{say("Join your group", "دخول المجموعة")}</a>
              </Button>
            )}
          </>
        )}
        {result?.status === "waiting" && (
          <p className="text-sm font-semibold">
            {say("Booked. We will message you on Telegram when your group is ready.", "تم الحجز. سنراسلك على تيليجرام عندما تكتمل مجموعتك.")}
          </p>
        )}
        {result?.status === "no_group" && (
          <p className="text-sm">{say("Your booking is saved. We will send your group link on Telegram soon.", "حجزك محفوظ، وسنرسل لك رابط المجموعة على تيليجرام قريباً.")}</p>
        )}
        {result && bank && askBank}
        {failed && <p className="text-sm text-destructive">{say("Something went wrong. Try again.", "حدثت مشكلة، حاول مرة أخرى.")}</p>}
        {result && (
          <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard")}>
            {say("Go to my dashboard", "إلى لوحتي")}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
