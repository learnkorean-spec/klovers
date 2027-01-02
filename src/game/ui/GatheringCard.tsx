import { useEffect, useMemo, useRef, useState } from "react";
import { useDialogFocus } from "../systems/useDialogFocus";
import { useSpeech } from "@/hooks/useSpeech";
import { GATHER_UI, gatherTurns, type GatherTurn } from "../config/gathering";
import { WORLD_COPY, type WorldLang } from "../config/copy";
import type { SayId } from "../config/interactions";
import type { AvatarId } from "../player/characters";
import { hush, speak, speakFor } from "../systems/reactions";
import { playVoice, stopVoice } from "../systems/voice";

const btn = "min-h-11 rounded-full px-5 text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-charcoal";

/**
 * The last chapter's card (config/gathering.ts). It stands to one side, so
 * the person speaking is in full view; each says their line aloud as their
 * turn comes, and goes on only when answered.
 */
export default function GatheringCard({
  lang,
  avatar,
  words,
  people,
  memories,
  onTurn,
  onRight,
  onEnd,
  onClose,
  onLearn,
}: {
  lang: WorldLang;
  avatar: AvatarId;
  words: number;
  people: number;
  memories: number;
  /** Whose turn it is now (null: nobody's). */
  onTurn: (t: GatherTurn | null) => void;
  onRight: (t: GatherTurn) => void;
  /** All answered: the ending is kept. */
  onEnd: () => void;
  onClose: () => void;
  onLearn: () => void;
}) {
  const u = GATHER_UI[lang];
  const copy = WORLD_COPY[lang];
  const friend: AvatarId = avatar === "lina" ? "adam" : "lina";
  const turns = useMemo(() => gatherTurns(lang, friend), [lang, friend]);
  // This card sits only 1rem off the bottom edge in portrait (it moves to the
  // side in landscape, see the className below) — a bottom-pinned overlay
  // (cookie banner, install prompt) would sit flush over it, not just dip
  // into a corner of it the way the joystick did. Same fix as the other
  // cards this push (InteractionCard.tsx, GardenReview.tsx, Onboarding.tsx).
  /** −1 the welcome, 0… the turns, then the end. */
  const [at, setAt] = useState(-1);
  const [picked, setPicked] = useState<number | null>(null);
  const turn = at >= 0 && at < turns.length ? turns[at] : null;
  const right = turn !== null && picked !== null && turn.replies[picked].right;
  const { speakKorean } = useSpeech({ rate: 0.85, cloud: false });
  const main = useRef<HTMLButtonElement>(null);

  const hear = (t: GatherTurn) => {
    speak(t.who, t.ko.length);
    const file = t.who === "friend" ? (`${t.voice}-${friend}` as const) : t.voice;
    playVoice(file, () => speakKorean(t.ko, { gender: t.man ? "male" : "female" }), (s) => speakFor(t.who, s));
  };
  const goTo = (i: number) => {
    if (turn) hush(turn.who);
    setPicked(null);
    setAt(i);
    const t = turns[i] ?? null;
    onTurn(t);
    if (t) hear(t);
    else onEnd();
  };
  useEffect(
    () => () => {
      stopVoice();
      if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    },
    [],
  );
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  const dialogRef = useDialogFocus<HTMLDivElement>();
  useEffect(() => main.current?.focus(), [at, right]);

  const ended = at >= turns.length;
  return (
    <div
      ref={dialogRef}
      tabIndex={-1}
      role="dialog"
      aria-labelledby="gathering-title"
      dir={lang === "ar" ? "rtl" : "ltr"}
      onPointerDown={(e) => e.stopPropagation()}
      className={`pointer-events-auto absolute left-1/2 z-20 flex max-h-[calc(100dvh-2rem-var(--bottom-slot-h,0px))] w-[min(23rem,calc(100vw-2rem))] -translate-x-1/2 flex-col items-stretch gap-3 overflow-y-auto rounded-3xl bg-ivory p-5 text-center text-charcoal shadow-2xl transition-[bottom] landscape:bottom-auto landscape:left-auto landscape:right-[max(1rem,4vw)] landscape:top-[calc(50%-var(--bottom-slot-h,0px)/2)] landscape:-translate-y-1/2 landscape:translate-x-0 [@media(max-height:500px)]:gap-2 [@media(max-height:500px)]:p-3 bottom-[calc(1rem+var(--bottom-slot-h,0px))]`}
    >
      <p className="text-[12px] font-bold uppercase tracking-wide text-charcoal/60">
        <bdi>{ended ? u.endLabel : u.label}</bdi>
        {turn && (
          <>
            {" · "}
            <bdi dir="ltr">
              {at + 1} / {turns.length}
            </bdi>
          </>
        )}
      </p>
      {turn ? (
        <>
          <h2 id="gathering-title" className="font-display text-base font-bold">
            {turn.who === "friend" ? copy.names[friend] : turn.voice === "minsu" ? copy.names.minsu : copy.say[turn.voice as SayId].name}
          </h2>
          <div className="flex items-center justify-center gap-3 rounded-2xl bg-white p-3 [@media(max-height:500px)]:p-1.5" dir="ltr">
            <button type="button" aria-label={copy.card.listen} onClick={() => hear(turn)} className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-charcoal text-ivory focus-visible:outline focus-visible:outline-2 focus-visible:outline-klovers-yellow">
              <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
                <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
            <p lang="ko" className="font-ko text-xl font-bold leading-snug [@media(max-height:500px)]:text-base" style={{ wordBreak: "keep-all" }}>
              {turn.ko}
            </p>
          </div>
          <p className="text-sm text-charcoal/75">{turn.gloss}</p>
          <p className="text-sm font-semibold">{turn.ask}</p>
          <div className="flex flex-col gap-2 [@media(max-height:500px)]:gap-1.5" dir="ltr">
            {turn.replies.map((r, i) => (
              <button
                key={r.ko}
                type="button"
                lang="ko"
                disabled={right}
                aria-pressed={picked === i}
                onClick={() => {
                  setPicked(i);
                  if (r.right) {
                    speakKorean(r.ko);
                    onRight(turn);
                  }
                }}
                className={`min-h-11 rounded-2xl border-2 px-4 font-ko text-base [@media(max-height:500px)]:min-h-9 [@media(max-height:500px)]:text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-charcoal ${picked === i ? (r.right ? "border-klovers-green bg-klovers-green" : "border-charcoal bg-charcoal/10") : "border-charcoal/20 bg-white"}`}
              >
                {r.ko}
              </button>
            ))}
          </div>
          {picked !== null && (
            <p role="status" className="text-sm text-charcoal/85">
              {turn.replies[picked].feedback}
            </p>
          )}
          {right && (
            <button ref={main} type="button" className={`${btn} bg-klovers-yellow`} onClick={() => goTo(at + 1)}>
              {at === turns.length - 1 ? u.last : u.next}
            </button>
          )}
        </>
      ) : ended ? (
        <>
          <h2 id="gathering-title" className="font-display text-xl font-bold leading-tight">
            {u.endTitle}
          </h2>
          <p className="text-sm leading-relaxed text-charcoal/85">{u.end}</p>
          <dl className="grid grid-cols-3 gap-2">
            {([[words, u.words], [people, u.people], [memories, u.memories]] as const).map(([n, label]) => (
              <div key={label} className="flex flex-col-reverse justify-end rounded-2xl bg-white p-2">
                <dt className="text-[12px] font-semibold leading-tight text-charcoal/70">{label}</dt>
                <dd className="font-display text-2xl font-extrabold">{n}</dd>
              </div>
            ))}
          </dl>
          <button ref={main} type="button" className={`${btn} bg-klovers-yellow`} onClick={onClose}>
            {u.stay}
          </button>
          <button type="button" className={`${btn} border-2 border-charcoal`} onClick={onLearn}>
            {u.learn}
          </button>
        </>
      ) : (
        <>
          <h2 id="gathering-title" className="font-display text-xl font-bold">
            {u.title}
          </h2>
          <p className="text-sm leading-relaxed text-charcoal/85">{u.intro}</p>
          <button ref={main} type="button" className={`${btn} bg-klovers-yellow`} onClick={() => goTo(0)}>
            {u.begin}
          </button>
        </>
      )}
    </div>
  );
}
