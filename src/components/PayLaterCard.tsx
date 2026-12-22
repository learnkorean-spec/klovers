import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";

type Result =
  | { status: "sent" | "already_sent"; invite_link: string | null }
  | { status: "link_telegram"; url: string }
  | { status: "no_group" };

/** "Pay later" for a private booking: reserves the days and sends them to her Telegram group. */
export default function PayLaterCard({ enrollmentId }: { enrollmentId: string }) {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [failed, setFailed] = useState(false);
  const say = (en: string, ar: string) => (language === "ar" ? ar : en);

  const payLater = async () => {
    setBusy(true);
    setFailed(false);
    const { data, error } = await supabase.functions.invoke("pay-later", { body: { enrollment_id: enrollmentId } });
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
              {say(
                "Not paying now? Keep your booking: your package and class days are sent to your Telegram group.",
                "لن تدفع الآن؟ احتفظ بحجزك، وستصلك الباقة والمواعيد في جروب تيليجرام.",
              )}
            </p>
            <Button variant="outline" className="w-full min-h-11" onClick={payLater} disabled={busy}>
              {busy ? say("One moment...", "لحظة...") : say("Pay later", "ادفع لاحقاً")}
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
              {say("Booked. The details are in your Telegram group.", "تم الحجز. التفاصيل في جروب تيليجرام.")}
            </p>
            {result.invite_link && (
              <Button asChild className="w-full min-h-11">
                <a href={result.invite_link} target="_blank" rel="noopener noreferrer">{say("Join your group", "ادخل الجروب")}</a>
              </Button>
            )}
          </>
        )}
        {result?.status === "no_group" && (
          <p className="text-sm">{say("Your booking is saved. We will send your group link on Telegram soon.", "حجزك محفوظ، وسنرسل لك رابط الجروب على تيليجرام قريباً.")}</p>
        )}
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
