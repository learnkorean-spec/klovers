import { useEffect, useMemo, useRef, useState } from "react";
import { useDialogFocus } from "../systems/useDialogFocus";
import { useSpeech } from "@/hooks/useSpeech";
import { albumCount, albumWords, ALBUM_UI, listenRound, LISTEN_MIN } from "../config/album";
import { WORLD_COPY, type WorldLang } from "../config/copy";
import type { RoomId } from "../config/rooms";

const btn = "min-h-11 rounded-full px-5 text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-charcoal disabled:opacity-40";

/** The words met in the world, by place, and a listening round over them. */
export default function WordAlbum({ lang, met, misheard, onHeard, onClose }: { lang: WorldLang; met: readonly string[]; misheard: readonly string[]; onHeard: (ko: string, right: boolean) => void; onClose: () => void }) {
  const u = ALBUM_UI[lang];
  const rooms = WORLD_COPY[lang].rooms;
  const words = useMemo(() => albumWords(lang), [lang]);
  const mine = useMemo(() => words.filter((w) => met.includes(w.ko)), [words, met]);
  const places = useMemo(() => [...new Set(words.map((w) => w.room))], [words]);
  const { speakKorean } = useSpeech({ rate: 0.85, cloud: false });
  const [round, setRound] = useState<ReturnType<typeof listenRound>>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const dialogRef = useDialogFocus<HTMLDivElement>();
  const close = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    close.current?.focus();
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.code === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const ask = () => {
    const next = listenRound(mine, round?.answer.ko ?? null, misheard);
    setRound(next);
    setPicked(null);
    if (next) speakKorean(next.answer.ko);
  };
  const pick = (ko: string) => {
    if (!round || picked) return;
    setPicked(ko);
    const right = ko === round.answer.ko;
    onHeard(round.answer.ko, right);
    if (right) setScore((s) => s + 1);
    else speakKorean(round.answer.ko);
  };

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-charcoal/60 p-3 pb-[calc(0.75rem+var(--bottom-slot-h,0px))]" onPointerDown={(e) => e.stopPropagation()}>
      <div ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label={u.title} dir={lang === "ar" ? "rtl" : "ltr"} className="flex max-h-full w-full max-w-2xl flex-col gap-3 overflow-hidden rounded-3xl bg-ivory p-4 text-charcoal shadow-2xl">
        <header className="flex items-center gap-3">
          <h2 className="flex-1 font-display text-lg font-bold">{u.title}</h2>
          <span className="rounded-full bg-charcoal px-3 py-1 text-xs font-bold text-ivory" dir="ltr">
            {albumCount(met, words)}/{words.length}
          </span>
          <button ref={close} type="button" onClick={onClose} className={`${btn} border-2 border-charcoal/20`}>
            {u.close}
          </button>
        </header>

        {round ? (
          <div className="flex flex-col items-center gap-4 overflow-y-auto py-3 text-center">
            <p className="text-base font-bold">{u.question}</p>
            <button type="button" onClick={() => speakKorean(round.answer.ko)} className={`${btn} bg-charcoal text-ivory`}>
              🔊 {u.again}
            </button>
            <div className="grid w-full grid-cols-3 gap-2">
              {round.choices.map((c) => (
                <button
                  key={c.ko}
                  type="button"
                  onClick={() => pick(c.ko)}
                  className={`flex min-h-24 flex-col items-center justify-center gap-1 rounded-2xl border-2 bg-white p-2 ${picked && c.ko === round.answer.ko ? "border-klovers-green" : picked === c.ko ? "border-red-600" : "border-charcoal/15"}`}
                >
                  <span lang="ko" dir="ltr" className="font-ko text-2xl font-bold">
                    {c.ko}
                  </span>
                  {picked && <span className="text-xs text-charcoal/70">{c.meaning}</span>}
                </button>
              ))}
            </div>
            <p role="status" className="min-h-6 text-sm font-bold">
              {picked && (picked === round.answer.ko ? u.right : `${u.wrong} ${round.answer.ko} · ${round.answer.meaning}`)}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button type="button" onClick={ask} disabled={!picked} className={`${btn} bg-klovers-yellow`}>
                {u.next}
              </button>
              <button type="button" onClick={() => setRound(null)} className={`${btn} border-2 border-charcoal/20`}>
                {u.back}
              </button>
              <span className="text-xs text-charcoal/70">
                {u.score}: {score}
              </span>
            </div>
          </div>
        ) : (
          <>
            <p className="text-sm text-charcoal/70">{u.line}</p>
            <div className="min-h-0 flex-1 overflow-y-auto">
              {places.map((room: RoomId) => (
                <section key={room} className="mb-3">
                  <h3 className="mb-1 text-xs font-bold text-charcoal/60">{rooms[room].name}</h3>
                  <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {words
                      .filter((w) => w.room === room)
                      .map((w) => (
                        <li key={w.ko}>
                          {met.includes(w.ko) ? (
                            <button type="button" onClick={() => speakKorean(w.example ? `${w.ko}. ${w.example.ko}` : w.ko)} className="relative flex h-full min-h-20 w-full flex-col items-center justify-center rounded-2xl border-2 border-charcoal/10 bg-white p-2 text-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-charcoal">
                              {misheard.includes(w.ko) && <span className="mb-1 rounded-full bg-klovers-yellow px-2 text-[12px] font-bold">{u.again2}</span>}
                              <span lang="ko" dir="ltr" className="font-ko text-xl font-bold">
                                {w.ko}
                              </span>
                              <span className="text-[12px] text-charcoal/60">{w.roman}</span>
                              <span className="text-xs font-semibold">{w.meaning}</span>
                              {w.example && (
                                <span lang="ko" dir="ltr" className="mt-1 font-ko text-[12px] text-charcoal/60">
                                  {w.example.ko}
                                </span>
                              )}
                            </button>
                          ) : (
                            <div className="flex h-full min-h-20 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-charcoal/15 p-2 text-center text-charcoal/40">
                              <span aria-hidden="true" className="text-xl font-bold">
                                ؟
                              </span>
                              <span className="text-[12px]">{u.unknown}</span>
                            </div>
                          )}
                        </li>
                      ))}
                  </ul>
                </section>
              ))}
            </div>
            <button type="button" onClick={ask} disabled={mine.length < LISTEN_MIN} className={`${btn} bg-klovers-yellow`}>
              {mine.length < LISTEN_MIN ? u.listenLocked : `🔊 ${u.listen}`}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
