import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useLanguage } from "@/contexts/LanguageContext";
import { isInAppBrowser, isIos } from "@/lib/pwaInstall";

const COPY = {
  en: {
    title: "Get the Klovers app",
    free: "Free. No app store needed.",
    inApp: "First open kloversegy.com in Safari (iPhone) or Chrome (Android). This in-app browser cannot install apps.",
    ios: ["Open this page in Safari.", "Tap the Share button.", "Choose “Add to Home Screen”, then tap Add."],
    other: ["Open this page in Chrome.", "Tap the ⋮ menu.", "Choose “Add to Home screen” or “Install app”."],
  },
  ar: {
    title: "حمّل تطبيق كلوفرز",
    free: "مجاني، ومن غير متجر تطبيقات.",
    inApp: "افتح kloversegy.com الأول في Safari (آيفون) أو Chrome (أندرويد). المتصفح اللي جوه التطبيق ده مش بيقدر يثبّت تطبيقات.",
    ios: ["افتح الصفحة دي في Safari.", "دوس على زر المشاركة (Share).", "اختار «إضافة إلى الشاشة الرئيسية» (Add to Home Screen) وبعدين «إضافة»."],
    other: ["افتح الصفحة دي في Chrome.", "دوس على قائمة ⋮.", "اختار «إضافة إلى الشاشة الرئيسية» أو «تثبيت التطبيق»."],
  },
  id: {
    title: "Pasang aplikasi Klovers",
    free: "Gratis. Tanpa toko aplikasi.",
    inApp: "Buka dulu kloversegy.com di Safari (iPhone) atau Chrome (Android). Browser di dalam aplikasi ini tidak bisa memasang aplikasi.",
    ios: ["Buka halaman ini di Safari.", "Ketuk tombol Bagikan.", "Pilih “Tambahkan ke Layar Utama”, lalu ketuk Tambah."],
    other: ["Buka halaman ini di Chrome.", "Ketuk menu ⋮.", "Pilih “Tambahkan ke Layar Utama” atau “Instal aplikasi”."],
  },
};

export default function InstallSteps({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { language } = useLanguage();
  const lang = language === "ar" || language === "id" ? language : "en";
  const c = COPY[lang];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent dir={lang === "ar" ? "rtl" : "ltr"} className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{c.title}</DialogTitle>
          <DialogDescription>{c.free}</DialogDescription>
        </DialogHeader>
        {isInAppBrowser() && <p className="text-sm font-semibold">{c.inApp}</p>}
        <ol className="list-decimal ps-5 space-y-2 text-sm">
          {(isIos() ? c.ios : c.other).map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </DialogContent>
    </Dialog>
  );
}
