import { de, deT } from "@/i18n/deRuntime";
import { Link } from "react-router-dom";
import type { BudaProgress } from "@/lib/budaProgress";
import { useLanguage } from "@/contexts/LanguageContext";

const CLASSES = [
  "الحروف (١)", "الحروف (٢) وأول التحيات", "أكون: الشرح", "أكون: التطبيق", "السؤال: الشرح",
  "السؤال: التطبيق", "المضارع: الشرح", "المضارع: التطبيق", "أسئلة الأفعال", "أفعال الروتين",
];
const CLASSES_EN = [
  "Letters (1)", "Letters (2) and first greetings", "To be: explained", "To be: practice", "Questions: explained",
  "Questions: practice", "Present tense: explained", "Present tense: practice", "Verb questions", "Routine verbs",
];
const arDigits = (n: number) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[+d]);

/** What the student has done so far: classes she ticked, recordings she played and saved. */
export default function BudaProgressCard({ progress, total, saved, onToggle }: {
  progress: BudaProgress; total: number; saved: number; onToggle: (n: number) => void;
}) {
  const { language } = useLanguage();
  const isAr = language === "ar";
  const tr = (en: string, arabic: string) => (isAr ? arabic : de(en));
  const ar = (n: number) => (isAr ? arDigits(n) : String(n));
  const classes = isAr ? CLASSES : CLASSES_EN;
  const done = progress.done.length;
  return (
    <section aria-label={tr("My progress", "تقدمي")} className="rounded-2xl border-2 border-[#0C1D2E] bg-white p-4">
      <h1 className="text-lg font-extrabold">{tr("My Hungarian progress", "تقدمي في المجرية")}</h1>
      <p className="mt-1 text-sm">{tr(deT`${done} of ${CLASSES.length} classes done`, `أنهيت ${ar(done)} من ${ar(CLASSES.length)} حصص`)}</p>
      <div role="progressbar" aria-valuemin={0} aria-valuemax={CLASSES.length} aria-valuenow={done}
        className="mt-2 h-3 overflow-hidden rounded-full border border-[#0C1D2E] bg-[#FFF9EC]">
        <div className="h-full bg-[#FFFF00]" style={{ width: `${(done / CLASSES.length) * 100}%` }} />
      </div>
      <div className="mt-3 flex gap-2 text-center text-sm">
        <div className="flex-1 rounded-xl bg-[#FFF9EC] p-2"><b className="block text-xl">{ar(progress.heard.length)} {tr("of", "من")} {ar(total)}</b>{tr("recordings heard", "تسجيلات سمعتها")}</div>
        <div className="flex-1 rounded-xl bg-[#FFF9EC] p-2"><b className="block text-xl">{ar(saved)}</b>{tr("saved recordings", "تسجيلات محفوظة")}</div>
      </div>
      <details className="mt-3">
        <summary className="cursor-pointer font-bold">{tr("My ten classes", "حصصي العشر")}</summary>
        <ul className="mt-2 space-y-1">
          {classes.map((c, i) => (
            <li key={c}>
              <label className="flex cursor-pointer items-center gap-2 rounded-lg bg-[#FFF9EC] px-3 py-2 text-sm">
                <input type="checkbox" checked={progress.done.includes(i + 1)} onChange={() => onToggle(i + 1)} className="h-4 w-4 accent-[#0C1D2E]" />
                <span>{ar(i + 1)}. {c}</span>
              </label>
            </li>
          ))}
        </ul>
      </details>
      <Link to={isAr ? "/ar/learn-hungarian" : "/learn-hungarian"} className="mt-3 block rounded-full bg-[#0C1D2E] px-4 py-2 text-center text-sm font-bold text-[#FFFF00]">
        {tr("Explore Buda", "استكشف موقع Buda")}
      </Link>
    </section>
  );
}
