import SiteLanguageMenu from "@/components/SiteLanguageMenu";
import { de, deT } from "@/i18n/deRuntime";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import BudaTrackCard from "@/components/BudaTrackCard";
import BudaProgressCard from "@/components/BudaProgressCard";
import { useBudaProgress } from "@/lib/budaProgress";
import { LEARNING_LANGUAGES } from "@/lib/learning";
import { BUDA_TRACKS } from "@/constants/budaGuideAudio";
import { useSavedAudio } from "@/lib/savedAudio";
import { useLanguage } from "@/contexts/LanguageContext";

/**
 * Buda grammar guide audio. The book's QR codes (/hu/audio/<id>.html) redirect
 * to /hu/listen/<id>. Signed-in only (AuthProtectedRoute): a new reader makes a
 * free account and lands back on the recording she scanned.
 */
export default function BudaListenPage() {
  const { language } = useLanguage();
  const isAr = language === "ar";
  const tr = (en: string, ar: string) => (isAr ? ar : de(en));
  const { id } = useParams();
  const current = BUDA_TRACKS.find((t) => t.id === id);
  const { saved, save, remove, error, ready } = useSavedAudio();
  const [onlySaved, setOnlySaved] = useState(false);
  const buda = useBudaProgress();
  // 14 Dec 2026: the database stopped answering for a few minutes and the progress
  // card and hearts just vanished. Say so, and offer a retry.
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setSlow(true), 10000);
    return () => window.clearTimeout(t);
  }, []);
  const byId = new Map(saved.map((s) => [s.item_id, s]));
  const list = current ? [current] : BUDA_TRACKS.filter((t) => !onlySaved || byId.has(t.id));

  return (
    <div dir={isAr ? "rtl" : "ltr"} className="min-h-screen bg-[#FFF9EC] text-[#0C1D2E]">
      <header className="border-b-4 border-[#FFFF00] bg-[#0C1D2E] px-4 py-4 text-white">
        <div className="mx-auto flex max-w-xl flex-wrap items-center gap-3">
          <b className="flex-1">Buda · {tr("My dashboard", "لوحتي")}</b>
          {current && <Link to="/hu/listen" className="text-sm underline">{tr("All recordings", "كل التسجيلات")}</Link>}
          <Link to={isAr ? "/ar/learn-hungarian" : "/learn-hungarian"} className="text-sm underline">{tr("Buda site", "موقع Buda")}</Link>
          <SiteLanguageMenu className="hover:bg-white/10" />
        </div>
      </header>
      <main className="mx-auto max-w-xl space-y-3 px-4 py-4">
        {/* Google sign in skips the sign up form, so the question is asked here once. */}
        {buda.ready && !buda.language && (
          <section className="rounded-2xl border-2 border-[#FFFF00] bg-white p-4">
            <h2 className="font-extrabold">{tr("Which language do you want to learn?", "أي لغة تريد أن تتعلم؟")}</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {LEARNING_LANGUAGES.map((l) => (
                <button key={l.value} type="button" onClick={() => void buda.chooseLanguage(l.value)}
                  className="rounded-full border-2 border-[#0C1D2E] px-4 py-1.5 text-sm font-bold">{isAr ? l.ar : de(l.en)}</button>
              ))}
            </div>
          </section>
        )}
        {!current && buda.ready && (
          <BudaProgressCard progress={buda.progress} total={BUDA_TRACKS.length} saved={saved.length} onToggle={buda.toggleClass} />
        )}
        {slow && (!ready || !buda.ready) && (
          <p role="alert" className="rounded-xl bg-white p-3 text-sm">
            {tr("Your progress and saved list could not load right now. The recordings work.", "تعذر تحميل تقدمك والمحفوظات الآن. التسجيلات تعمل.")}{" "}
            <button type="button" onClick={() => window.location.reload()} className="font-bold underline">{tr("Try again", "حاول مرة أخرى")}</button>
          </p>
        )}
        {buda.error && <p role="alert" className="rounded-xl bg-white p-3 text-sm">{tr("Your progress was not saved. Check your connection and try again.", "لم يتم حفظ تقدمك. تأكد من الاتصال وحاول مرة أخرى.")}</p>}
        {!current && ready && (
          <div className="flex gap-2">
            {[false, true].map((v) => (
              <button key={String(v)} type="button" onClick={() => setOnlySaved(v)} aria-pressed={onlySaved === v}
                className={`rounded-full border-2 border-[#0C1D2E] px-4 py-1.5 text-sm font-bold ${onlySaved === v ? "bg-[#0C1D2E] text-[#FFFF00]" : "bg-white"}`}>
                {v ? tr(deT`Saved (${saved.length})`, `المحفوظة (${saved.length})`) : tr("All", "الكل")}
              </button>
            ))}
          </div>
        )}
        {error && <p role="alert" className="rounded-xl bg-white p-3 text-sm">{tr("Saving has a problem right now. The audio works, so try the heart again in a little while.", "توجد مشكلة في الحفظ حاليًا. الصوت يعمل، فجرّب زر القلب مرة أخرى بعد قليل.")}</p>}
        {!list.length && <p className="text-sm">{tr("Nothing saved yet. Press the heart beside any recording.", "لا توجد تسجيلات محفوظة بعد. اضغط على القلب بجانب أي تسجيل.")}</p>}
        {list.map((t) => (
          <BudaTrackCard key={t.id} track={t} saved={byId.get(t.id)} onSave={save} onRemove={remove} showText={!!current} canSave={ready} onPlayed={buda.markHeard} />
        ))}
      </main>
    </div>
  );
}
