import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { fetchTelegramConnectUrl } from "@/lib/privateConfirmed";
import { de } from "@/i18n/deRuntime";

/** For a group student who is not on the bot yet: without it she gets no group invite. */
export default function TelegramConnectButton({ language }: { language: string }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    void fetchTelegramConnectUrl().then((link) => { if (alive) setUrl(link); });
    return () => { alive = false; };
  }, []);
  if (!url) return null;
  return (
    <Button asChild variant="outline" className="w-full min-h-11">
      <a href={url} target="_blank" rel="noreferrer">
        {language === "ar"
          ? "اربط تيليجرام لتصلك دعوة المجموعة والتذكيرات"
          : language === "id"
            ? "Hubungkan Telegram untuk undangan grup dan pengingat"
            : de("Connect Telegram for your group invite and reminders")}
      </a>
    </Button>
  );
}
