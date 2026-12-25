import { useEffect, useRef, useState } from "react";
import { useSpeech } from "@/hooks/useSpeech";
import { useAnyBottomSlotActive } from "@/lib/bottomLayer";
import { WORLD_COPY, type WorldLang } from "../config/copy";
import { missed, nextOrder, points, RUSH_BY_EAR, RUSH_ITEMS, RUSH_SECONDS, RUSH_UI, same, type Order, type RushQueue } from "../config/rush";
import { playClip, shopClip, stopVoice } from "../systems/voice";
import { ShopIcon } from "./InteractionCard";

const NUM = ["", "한", "두", "세"];
const btn = "min-h-11 rounded-full px-5 text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-charcoal disabled:opacity-40";

/** A minute behind the market stall (config/rush.ts). */
export default function RushCard({ lang, best, onScore, onRight, onClose }: { lang: WorldLang; best: number; onScore: (score: number) => void; onRight: () => void; onClose: () => void }) {
  const u = RUSH_UI[lang];
  const items = WORLD_COPY[lang].shop.items;
  const { speakKorean } = useSpeech({ rate: 0.9, cloud: false });
  const [phase, setPhase] = useState<"before" | "on" | "after">("before");
  const [left, setLeft] = useState(RUSH_SECONDS);
  const [order, setOrder] = useState<Order | null>(null);
  const [tray, setTray] = useState<Order | null>(null);
  const [served, setServed] = useState(0);
  const [came, setCame] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [shown, setShown] = useState(true);
  const [verdict, setVerdict] = useState<"right" | "missed" | null>(null);
  const [misses, setMisses] = useState<Order[]>([]);
  const queue = useRef<RushQueue>({ back: [], last: null });
  const bestBefore = useRef(best);
  const pause = useRef(false);
  const timer = useRef<number>();
  const main = useRef<HTMLButtonElement>(null);

  const text = (o: Order) => `${o.item} ${NUM[o.count]} ${items[o.item].counter} 주세요.`;
  const hear = (o: Order) => playClip(shopClip.request(o.item, o.count), () => speakKorean(text(o)));
  const customer = (n: number) => {
    const next = nextOrder(queue.current);
    queue.current = next.queue;
    setOrder(next.order);
    setTray(null);
    setVerdict(null);
    setCame(n);
    setShown(n <= RUSH_BY_EAR);
    pause.current = false;
    hear(next.order);
  };
  const start = () => {
    bestBefore.current = best;
    queue.current = { back: [], last: null };
    setScore(0);
    setServed(0);
    setStreak(0);
    setMisses([]);
    setLeft(RUSH_SECONDS);
    setPhase("on");
    customer(1);
  };
  const give = () => {
    if (!order || !tray || verdict) return;
    if (same(order, tray)) {
      setVerdict("right");
      setScore((s) => s + points(streak));
      setStreak((s) => s + 1);
      setServed((s) => s + 1);
      onRight();
      timer.current = window.setTimeout(() => customer(came + 1), 650);
    } else {
      // Time stands still while the right words are read and heard.
      pause.current = true;
      setVerdict("missed");
      setShown(true);
      setStreak(0);
      setMisses((m) => (m.some((x) => same(x, order)) ? m : [...m, order]));
      queue.current = missed(queue.current, order);
      hear(order);
    }
  };
  useEffect(() => {
    if (phase !== "on") return;
    const t = window.setInterval(() => {
      if (!pause.current && document.visibilityState === "visible") setLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [phase]);
  useEffect(() => {
    if (phase !== "on" || left > 0) return;
    window.clearTimeout(timer.current);
    stopVoice();
    setPhase("after");
    onScore(score);
  }, [phase, left, score, onScore]);
  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      stopVoice();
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
  useEffect(() => main.current?.focus(), [phase, verdict]);

  // Same bottom-pinned-overlay risk as the other full-screen cards (see
  // bottomLayer.ts): during active play ("on") the tray's "hand it over"
  // button sits low in the card, and a cookie banner left unanswered can
  // swallow it completely. Confirmed live: 100% covered, a real minigame
  // blocker, not just a cosmetic overlap.
  const bottomSlotActive = useAnyBottomSlotActive();

  const row = (o: Order) => (
    <span lang="ko" dir="ltr" className="font-ko font-bold">
      {text(o)}
    </span>
  );
  return (
    <div
      className={`pointer-events-auto absolute inset-0 z-20 flex items-start justify-center overflow-y-auto bg-charcoal/55 p-3 transition-[padding] ${
        bottomSlotActive ? "pb-[23rem] sm:pb-[14rem]" : ""
      }`}
      dir={lang === "ar" ? "rtl" : "ltr"}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="rush-title"
        className={`my-auto flex w-full max-w-md flex-col gap-3 overflow-y-auto rounded-3xl bg-ivory p-5 text-center text-charcoal shadow-2xl [@media(max-height:500px)]:max-w-2xl [@media(max-height:500px)]:gap-2 [@media(max-height:500px)]:p-3 ${
          // On a short phone, reserving enough bottom space to clear the
          // banner can leave less room than this card's own content (the
          // 6-icon grid especially) naturally needs — confirmed live at
          // 375x667: the submit button was still 100% covered because the
          // card simply couldn't shrink the way the centering math assumed.
          // Capping the card's own height to what's actually left, with its
          // own scroll, keeps every button inside the cleared zone instead.
          bottomSlotActive ? "max-h-[calc(100dvh-25rem)] sm:max-h-[calc(100dvh-16rem)]" : "max-h-[calc(100dvh-2rem)]"
        }`}
      >
        <h2 id="rush-title" className={`font-display font-bold ${phase === "on" ? "sr-only" : "text-xl"}`}>
          {phase === "after" ? u.over : u.title}
        </h2>
        {phase === "before" && (
          <>
            <p className="text-sm leading-relaxed">{u.line}</p>
            <p className="text-sm text-charcoal/70">{u.note}</p>
            {best > 0 && (
              <p className="text-sm font-bold">
                {u.best}: {best}
              </p>
            )}
            <div className="flex justify-center gap-3">
              <button ref={main} type="button" className={`${btn} bg-klovers-yellow`} onClick={start}>
                {u.start}
              </button>
              <button type="button" className={`${btn} border-2 border-charcoal`} onClick={onClose}>
                {u.close}
              </button>
            </div>
          </>
        )}
        {phase === "on" && order && (
          <>
            <div className="flex items-center gap-3 text-sm font-bold">
              <span className="whitespace-nowrap">
                {u.score} {score}
              </span>
              <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-charcoal/15" role="progressbar" aria-valuemin={0} aria-valuemax={RUSH_SECONDS} aria-valuenow={left}>
                <span className="block h-full rounded-full bg-charcoal transition-[width] duration-1000 ease-linear" style={{ width: `${(left / RUSH_SECONDS) * 100}%` }} />
              </span>
              <span className="w-9 whitespace-nowrap tabular-nums">
                {left} {u.seconds}
              </span>
              <button type="button" aria-label={u.close} onClick={onClose} className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-charcoal/30 text-base focus-visible:outline focus-visible:outline-2 focus-visible:outline-charcoal">
                ✕
              </button>
            </div>
            <div className={`flex min-h-14 items-center justify-center gap-3 rounded-2xl p-2 ${verdict === "right" ? "bg-klovers-green" : "bg-white"}`} dir="ltr">
              <button type="button" aria-label={u.hear} onClick={() => hear(order)} className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-charcoal text-ivory focus-visible:outline focus-visible:outline-2 focus-visible:outline-charcoal">
                <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                  <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
                  <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
              {shown || verdict ? (
                <span className="text-xl">{row(order)}</span>
              ) : (
                <button type="button" dir={lang === "ar" ? "rtl" : "ltr"} onClick={() => setShown(true)} className="min-h-10 rounded-full px-3 text-sm font-semibold underline underline-offset-4">
                  {u.show}
                </button>
              )}
            </div>
            {verdict === "missed" && (
              <p role="status" className="text-sm">
                <b>{items[order.item].gloss[order.count - 1]}</b> {u.missed}
              </p>
            )}
            <div className="grid grid-cols-3 gap-2 [@media(max-height:500px)]:grid-cols-6">
              {RUSH_ITEMS.map((k) => (
                <button
                  key={k}
                  type="button"
                  disabled={!!verdict}
                  aria-label={`${k}, ${items[k].meaning}`}
                  // Tap again for one more; another thing starts the tray afresh.
                  onClick={() => setTray((t) => (t?.item === k ? { item: k, count: Math.min(3, t.count + 1) } : { item: k, count: 1 }))}
                  className={`flex min-h-16 flex-col items-center justify-center rounded-2xl border-2 p-1 transition-transform motion-safe:active:scale-95 ${tray?.item === k ? "border-charcoal bg-klovers-yellow" : "border-charcoal/20 bg-white"}`}
                >
                  <ShopIcon ko={k} size={34} />
                  <span lang="ko" className="font-ko text-sm font-bold">
                    {k}
                  </span>
                </button>
              ))}
            </div>
            <div aria-label={u.tray} role="group" className="flex min-h-14 items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-charcoal/30 px-3 [@media(max-height:500px)]:min-h-10">
              {tray ? Array.from({ length: tray.count }, (_, i) => <ShopIcon key={i} ko={tray.item} size={34} />) : <span className="text-sm text-charcoal/60">{u.tray}</span>}
            </div>
            <div className="flex justify-center gap-3">
              {verdict === "missed" ? (
                <button ref={main} type="button" className={`${btn} bg-klovers-yellow`} onClick={() => customer(came + 1)}>
                  {WORLD_COPY[lang].missionUi.next}
                </button>
              ) : (
                <>
                  <button type="button" disabled={!tray || !!verdict} className={`${btn} bg-klovers-yellow`} onClick={give}>
                    {u.give}
                  </button>
                  <button type="button" disabled={!tray || !!verdict} className={`${btn} border-2 border-charcoal`} onClick={() => setTray(null)}>
                    {u.clear}
                  </button>
                </>
              )}
            </div>
          </>
        )}
        {phase === "after" && (
          <>
            <p className="font-display text-5xl font-extrabold">{score}</p>
            <p className="text-sm font-semibold">
              {u.served(served)}
              {score > bestBefore.current ? ` · ${u.newBest}` : ` · ${u.best} ${bestBefore.current}`}
            </p>
            {misses.length > 0 ? (
              <div className="flex flex-col gap-1.5">
                <p className="text-sm text-charcoal/75">{u.revisit}</p>
                {misses.slice(0, 5).map((o) => (
                  <button key={text(o)} type="button" onClick={() => hear(o)} dir="ltr" className="flex min-h-11 items-center justify-between gap-3 rounded-2xl bg-white px-4 text-sm">
                    {row(o)}
                    <span dir={lang === "ar" ? "rtl" : "ltr"} className="text-charcoal/70">{items[o.item].gloss[o.count - 1]}</span>
                  </button>
                ))}
              </div>
            ) : (
              served > 0 && <p className="text-sm">{u.clean}</p>
            )}
            <div className="flex justify-center gap-3">
              <button ref={main} type="button" className={`${btn} bg-klovers-yellow`} onClick={start}>
                {u.again}
              </button>
              <button type="button" className={`${btn} border-2 border-charcoal`} onClick={onClose}>
                {u.close}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
