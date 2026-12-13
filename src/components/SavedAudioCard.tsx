import { Link } from "react-router-dom";
import BudaTrackCard from "@/components/BudaTrackCard";
import { BUDA_TRACKS } from "@/constants/budaGuideAudio";
import { useSavedAudio } from "@/lib/savedAudio";

/** Hearted recordings on the dashboard. Renders nothing for students who have saved none. */
export default function SavedAudioCard() {
  const { saved, save, remove } = useSavedAudio();
  const items = saved.flatMap((s) => {
    const track = BUDA_TRACKS.find((t) => t.id === s.item_id);
    return track ? [{ s, track }] : [];
  });
  if (!items.length) return null;

  return (
    <section dir="rtl" className="min-w-0">
      <details className="rounded-2xl border-2 border-[#FFFF00] bg-[#FFF9EC] p-3 text-[#0C1D2E]">
        <summary className="cursor-pointer font-extrabold">تسجيلاتي المحفوظة ({items.length})</summary>
        <div className="mt-3 space-y-3">
          {items.map(({ s, track }) => (
            <BudaTrackCard key={track.id} track={track} saved={s} onSave={save} onRemove={remove} showText={false} />
          ))}
          <Link to="/hu/listen" className="inline-block text-sm font-bold underline">كل تسجيلات المجري</Link>
        </div>
      </details>
    </section>
  );
}
