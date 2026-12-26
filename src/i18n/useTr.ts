import { useLanguage } from "@/contexts/LanguageContext";
import { de } from "@/i18n/deRuntime";

/** tr("English", "عربي"): Arabic readers get the Arabic, everyone else their language table, or English. */
export const useTr = () => {
  const { language } = useLanguage();
  return (en: string, ar: string): string => (language === "ar" ? ar : de(en));
};
