import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import BudaTrackCard from "@/components/BudaTrackCard";
import { BUDA_TRACKS } from "@/constants/budaGuideAudio";
import { useSavedAudio } from "@/lib/savedAudio";

/**
 * Buda grammar guide audio. The book's QR codes (/hu/audio/<id>.html) redirect
 * to /hu/listen/<id>. Signed-in only (AuthProtectedRoute): a new reader makes a
 * free account and lands back on the recording she scanned.
 */
export default function BudaListenPage() {
  const { id } = useParams();
  const current = BUDA_TRACKS.find((t) => t.id === id);
  const { saved, save, remove, error, ready } = useSavedAudio();
  const [onlySaved, setOnlySaved] = useState(false);
  const byId = new Map(saved.map((s) => [s.item_id, s]));
  const list = current ? [current] : BUDA_TRACKS.filter((t) => !onlySaved || byId.has(t.id));

  return (
    <div dir="rtl" className="min-h-screen bg-[#FFF9EC] text-[#0C1D2E]">
      <header className="border-b-4 border-[#FFFF00] bg-[#0C1D2E] px-4 py-4 text-white">
        <div className="mx-auto flex max-w-xl flex-wrap items-center gap-3">
          <b className="flex-1">Buda · اسمع وكرر</b>
          {current && <Link to="/hu/listen" className="text-sm underline">كل التسجيلات</Link>}
          <Link to="/dashboard" className="text-sm underline">لوحة الطالب</Link>
        </div>
      </header>
      <main className="mx-auto max-w-xl space-y-3 px-4 py-4">
        {!current && ready && (
          <div className="flex gap-2">
            {[false, true].map((v) => (
              <button key={String(v)} type="button" onClick={() => setOnlySaved(v)} aria-pressed={onlySaved === v}
                className={`rounded-full border-2 border-[#0C1D2E] px-4 py-1.5 text-sm font-bold ${onlySaved === v ? "bg-[#0C1D2E] text-[#FFFF00]" : "bg-white"}`}>
                {v ? `المحفوظة (${saved.length})` : "الكل"}
              </button>
            ))}
          </div>
        )}
        {error && <p role="alert" className="rounded-xl bg-white p-3 text-sm">توجد مشكلة في الحفظ حاليًا. الصوت يعمل، فجرّب زر القلب مرة أخرى بعد قليل.</p>}
        {!list.length && <p className="text-sm">لا توجد تسجيلات محفوظة بعد. اضغط على القلب بجانب أي تسجيل.</p>}
        {list.map((t) => (
          <BudaTrackCard key={t.id} track={t} saved={byId.get(t.id)} onSave={save} onRemove={remove} showText={!!current} canSave={ready} />
        ))}
      </main>
    </div>
  );
}
