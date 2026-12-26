import { useEffect, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { loadGameTexts, setGameLanguage } from "@/i18n/gameTexts";

/** Call once in the page that shows the games: loads the table and re-renders. */
export const useGameTexts = () => {
  const { language } = useLanguage();
  const [, setReady] = useState<string | null>(null);
  setGameLanguage(language);
  useEffect(() => {
    let cancelled = false;
    void loadGameTexts(language).then(() => !cancelled && setReady(language));
    return () => {
      cancelled = true;
    };
  }, [language]);
};
