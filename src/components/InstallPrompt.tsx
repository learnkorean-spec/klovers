import { de } from "@/i18n/deRuntime";
import { useState, useEffect, lazy, Suspense } from "react";
import { useLocation } from "react-router-dom";
import { X, Download } from "lucide-react";
import { useInstallState, promptInstall } from "@/lib/pwaInstall";
import { useBottomSlot } from "@/lib/bottomLayer";
import { useLanguage } from "@/contexts/LanguageContext";

/**
 * PWA install banner. Shows 30s after the browser can install the app (Android
 * and desktop Chrome/Edge), or after 30s on an iPhone/iPad, where the button
 * opens the manual "Add to Home Screen" steps. Once dismissed it stays away;
 * the footer button (InstallAppButton) is always there.
 *
 * Mounted app-wide in App.tsx, so on most routes it is the only thing asking
 * for the bottom of the screen. On the homepage it is not: it sits at
 * bottom-20 with z-[200], which put it on top of the exit nudge and the enrol
 * bar rather than beside them. It now takes its turn through the shared
 * bottom layer like the other three (see src/lib/bottomLayer.ts).
 *
 * Never inside the 3D world (/world): the joystick lives in the same bottom corner.
 *
 * Never inside the booking and payment steps (6 Oct 2026): a second box asking
 * for something else in the middle of choosing a class or paying is a reason to
 * leave. It waits until the student is on another page.
 *
 * Analytics: fires `pwa_installed` on successful install.
 */
const FUNNEL_PATHS = ["/world", "/enroll", "/enroll-now", "/trial-booking", "/trial-book", "/free-trial", "/checkout", "/login", "/signup", "/sign-up", "/forgot-password"];

const InstallSteps = lazy(() => import("./InstallSteps"));

export default function InstallPrompt() {
  const { installed, canPrompt, ios } = useInstallState();
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(() => localStorage.getItem("pwa_install_dismissed") === "1");
  const [steps, setSteps] = useState(false);
  const { language } = useLanguage();
  const isAr = language === "ar";
  const isId = language === "id";
  const installable = !installed && !dismissed && (canPrompt || ios);

  useEffect(() => {
    if (!installable) return;
    // Delay banner by 30s so it doesn't interrupt first visit
    const timer = setTimeout(() => setVisible(true), 30_000);
    return () => clearTimeout(timer);
  }, [installable]);

  const { pathname } = useLocation();
  const inFunnel = FUNNEL_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`) || pathname.endsWith(p));
  const allowed = useBottomSlot("installPrompt", visible && installable && !inFunnel);

  const handleInstall = async () => {
    if (!canPrompt) {
      setSteps(true);
      return;
    }
    await promptInstall();
    setVisible(false);
  };

  const handleDismiss = () => {
    setDismissed(true);
    localStorage.setItem("pwa_install_dismissed", "1");
  };

  if (steps) {
    return (
      <Suspense fallback={null}>
        <InstallSteps open onOpenChange={setSteps} />
      </Suspense>
    );
  }

  if (!allowed) return null;

  return (
    <div
      role="dialog"
      aria-label={isAr ? "تثبيت تطبيق كلوفرز" : isId ? "Pasang aplikasi Klovers" : de("Install Klovers app")}
      aria-modal="false"
      className="fixed bottom-20 left-4 right-4 md:left-auto md:right-6 md:w-80 z-[200] bg-card border border-border rounded-xl shadow-xl p-4 flex items-start gap-3 animate-in slide-in-from-bottom-4 duration-300"
    >
      <div className="flex-shrink-0 w-10 h-10 rounded-lg overflow-hidden">
        <img src="/icons/icon-192.png" alt="Klovers" className="w-full h-full object-cover" />
      </div>

      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm text-foreground leading-tight">{isAr ? "تثبيت تطبيق كلوفرز" : isId ? "Pasang Aplikasi Klovers" : de("Install Klovers App")}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{isAr ? "افتح دروسك وألعابك من الشاشة الرئيسية بلمسة واحدة." : isId ? "Buka pelajaran dan permainan langsung dari layar utama." : de("Open your lessons and games from your home screen in one tap.")}</p>
        <button
          onClick={handleInstall}
          className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary text-primary-foreground text-xs font-medium rounded-lg hover:bg-primary/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <Download className="w-3 h-3" aria-hidden="true" />
          {isAr ? "الإضافة إلى الشاشة الرئيسية" : isId ? "Tambahkan ke Layar Utama" : de("Add to Home Screen")}
        </button>
      </div>

      <button
        onClick={handleDismiss}
        aria-label={isAr ? "إغلاق نافذة التثبيت" : isId ? "Tutup jendela pemasangan" : de("Dismiss install prompt")}
        className="flex-shrink-0 text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
