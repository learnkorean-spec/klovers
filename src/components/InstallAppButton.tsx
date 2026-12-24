import { de } from "@/i18n/deRuntime";
import { lazy, Suspense, useState } from "react";
import { Download } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { promptInstall, useInstallState } from "@/lib/pwaInstall";

const InstallSteps = lazy(() => import("./InstallSteps"));

/** Permanent "get the app" button. Hidden once the site is running as an app. */
export default function InstallAppButton() {
  const { installed, canPrompt } = useInstallState();
  const [steps, setSteps] = useState(false);
  const { language } = useLanguage();

  if (installed) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => (canPrompt ? void promptInstall() : setSteps(true))}
        className="mb-4 inline-flex items-center gap-2 rounded-lg bg-klovers-yellow px-4 py-2.5 text-sm font-semibold text-charcoal"
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        {language === "ar" ? "حمّل تطبيق كلوفرز" : language === "id" ? "Pasang aplikasi Klovers" : de("Get the Klovers app")}
      </button>
      {steps && (
        <Suspense fallback={null}>
          <InstallSteps open onOpenChange={setSteps} />
        </Suspense>
      )}
    </>
  );
}
