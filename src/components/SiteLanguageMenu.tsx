import { Globe } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useLanguage } from "@/contexts/LanguageContext";
import { de } from "@/i18n/deRuntime";

const LANGS = [
  { code: "en", label: "English", tag: "en" },
  { code: "ar", label: "العربية", tag: "ar" },
  { code: "de", label: "Deutsch", tag: "de" },
  { code: "zh", label: "中文（简体）", tag: "zh-CN" },
] as const;

/** Language picker of the Voca, maktub and Buda headers (Re, 26 Dec 2026: every site in these four languages). */
const SiteLanguageMenu = ({ className = "" }: { className?: string }) => {
  const { language, selectLanguage } = useLanguage();
  const current = LANGS.find((l) => l.code === language) ?? LANGS[0];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={`inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-xs font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-current ${className}`}
        aria-label={language === "ar" ? "اختر اللغة" : de("Select language")}
      >
        <Globe className="h-3.5 w-3.5" aria-hidden="true" />
        <span lang={current.tag}>{current.label}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {LANGS.map((l) => (
          <DropdownMenuItem key={l.code} lang={l.tag} className="min-h-11" onClick={() => selectLanguage(l.code)}>
            {l.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default SiteLanguageMenu;
