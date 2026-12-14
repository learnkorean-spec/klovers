import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import type { BudaTrack } from "@/constants/budaGuideAudio";
import type { SavedAudio } from "@/lib/savedAudio";

type Props = {
  track: BudaTrack;
  saved?: SavedAudio;
  onSave: (id: string, note: string) => Promise<boolean>;
  onRemove: (id: string) => Promise<void>;
  showText?: boolean;
  canSave?: boolean;
  onPlayed?: (id: string) => void;
};

/** One recording: normal and slow players, the heart, and a private note once hearted. */
export default function BudaTrackCard({ track, saved, onSave, onRemove, showText = true, canSave = true, onPlayed }: Props) {
  const [note, setNote] = useState(saved?.note ?? "");
  const [status, setStatus] = useState("");
  useEffect(() => setNote(saved?.note ?? ""), [saved?.note]);

  const toggle = () => {
    if (!saved) { void onSave(track.id, ""); return; }
    if (saved.note && !window.confirm("سيُحذف التسجيل من المحفوظات مع ملاحظتك. هل أنت متأكد؟")) return;
    void onRemove(track.id);
  };

  return (
    <article dir="rtl" className="rounded-2xl border border-[#0C1D2E]/20 bg-white p-4 text-[#0C1D2E]">
      <div className="flex items-start gap-3">
        <h2 className="flex-1 text-base font-extrabold">{track.title}</h2>
        {canSave && <button type="button" onClick={toggle} aria-pressed={!!saved} aria-label={saved ? "إزالة من المحفوظات" : "احفظ"}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[#0C1D2E] bg-[#FFFF00]">
          <Heart className="h-5 w-5" fill={saved ? "#0C1D2E" : "none"} />
        </button>}
      </div>
      <p className="mt-2 text-sm">سرعة عادية</p>
      <audio controls preload="none" className="w-full" src={`/hu/audio/${track.id}.mp3`} onPlay={() => onPlayed?.(track.id)} />
      <p className="mt-2 text-sm">ببطء</p>
      <audio controls preload="none" className="w-full" src={`/hu/audio/${track.id}-slow.mp3`} onPlay={() => onPlayed?.(track.id)} />
      {showText && (
        <ul dir="ltr" lang="hu" className="mt-3 space-y-1 text-left">
          {track.lines.map((l, i) => <li key={i} className="rounded-lg bg-[#FFF9EC] px-3 py-1.5">{l}</li>)}
        </ul>
      )}
      {saved && (
        <div className="mt-3">
          <label className="block text-sm font-bold" htmlFor={`note-${track.id}`}>ملاحظتي</label>
          <textarea id={`note-${track.id}`} value={note} maxLength={1000} rows={2}
            onChange={(e) => { setNote(e.target.value); setStatus(""); }}
            className="mt-1 w-full rounded-xl border border-[#0C1D2E]/30 p-2 text-sm" />
          <div className="mt-1 flex items-center gap-3">
            <button type="button" disabled={note === saved.note}
              onClick={async () => setStatus((await onSave(track.id, note)) ? "تم الحفظ" : "لم يتم الحفظ، حاول مرة أخرى")}
              className="rounded-full bg-[#0C1D2E] px-4 py-1.5 text-sm font-bold text-[#FFFF00] disabled:opacity-40">
              احفظ الملاحظة
            </button>
            <span role="status" className="text-sm">{status}</span>
          </div>
        </div>
      )}
    </article>
  );
}
