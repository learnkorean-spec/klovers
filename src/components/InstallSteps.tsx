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
    free: "مجاني، ولا يحتاج إلى متجر تطبيقات.",
    inApp: "افتح kloversegy.com أولًا في Safari (آيفون) أو Chrome (أندرويد). المتصفح داخل هذا التطبيق لا يستطيع تثبيت التطبيقات.",
    ios: ["افتح هذه الصفحة في Safari.", "اضغط على زر المشاركة (Share).", "اختر «إضافة إلى الشاشة الرئيسية» (Add to Home Screen) ثم «إضافة»."],
    other: ["افتح هذه الصفحة في Chrome.", "اضغط على قائمة ⋮.", "اختر «إضافة إلى الشاشة الرئيسية» أو «تثبيت التطبيق»."],
  },
  de: {
    title: "Klovers-App installieren",
    free: "Kostenlos. Kein App Store nötig.",
    inApp: "Öffne kloversegy.com zuerst in Safari (iPhone) oder Chrome (Android). Der Browser in dieser App kann keine Apps installieren.",
    ios: ["Öffne diese Seite in Safari.", "Tippe auf „Teilen“.", "Wähle „Zum Home-Bildschirm“ und tippe auf „Hinzufügen“."],
    other: ["Öffne diese Seite in Chrome.", "Tippe auf das Menü ⋮.", "Wähle „Zum Startbildschirm hinzufügen“ oder „App installieren“."],
  },
  zh: {
    title: "安装 Klovers 应用",
    free: "免费，无需应用商店。",
    inApp: "请先在 Safari（iPhone）或 Chrome（Android）中打开 kloversegy.com。当前应用内的浏览器无法安装应用。",
    ios: ["在 Safari 中打开这个页面。", "点击“分享”按钮。", "选择“添加到主屏幕”，然后点击“添加”。"],
    other: ["在 Chrome 中打开这个页面。", "点击 ⋮ 菜单。", "选择“添加到主屏幕”或“安装应用”。"],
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
  const lang = language === "ar" || language === "id" || language === "de" || language === "zh" ? language : "en";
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
