import { useEffect, useState } from "react";
import type { WorldLang } from "../config/copy";
import { loadWorldLanguage } from "../config/localize";
import { hasWorldText, isWorldTable } from "../config/worldText";

/** The World's language: English until the Chinese or German texts have arrived. */
export function useWorldLanguage(language: string): WorldLang {
  const [, setReady] = useState<string | null>(null);
  useEffect(() => {
    if (!isWorldTable(language) || hasWorldText(language)) return;
    let cancelled = false;
    void loadWorldLanguage(language).then(() => !cancelled && setReady(language), () => undefined);
    return () => {
      cancelled = true;
    };
  }, [language]);
  if (language === "ar") return "ar";
  return (isWorldTable(language) && hasWorldText(language) ? language : "en") as WorldLang;
}
