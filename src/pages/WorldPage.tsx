import { Component, lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { useSEO } from "@/hooks/useSEO";
import { eggStageSeen, isClubyAwake } from "@/lib/clubyAwake";
import { WORLD_COPY, type WorldLang } from "@/game/config/copy";
import { useWorldLanguage } from "@/game/systems/useWorldLanguage";
import { INTERACTABLES, shopOf, VILLAGE_LETTERS, type Interactable, type QuizId, type ShopId } from "@/game/config/interactions";
import { CHAPTERS, chapterDone, chapterOf, nextMission } from "@/game/config/chapters";
import { memory, memoryDue, type MemoryId } from "@/game/config/memories";
import { ALL_CHATS, CHATS, chatAgain, chatAgainKey, chatMetKey, chatNameKo, chatsMet, type ChatId } from "@/game/config/chats";
import { tourSpot, VILLAGE, type InfoId, type NoticeKey, type RoomId } from "@/game/config/rooms";
import { DEFAULT_AVATAR, isAvatarId, type AvatarId } from "@/game/player/characters";
import { useWorldAccess } from "@/game/systems/useWorldAccess";
import { hasWebGL, isTouchFirst } from "@/game/systems/webgl";
import { loadWorldState, saveWorldState, type WorldState } from "@/game/systems/worldState";
import InteractionCard, { type CardKind } from "@/game/ui/InteractionCard";
import DialogueBubble, { type Bubble } from "@/game/ui/DialogueBubble";
import WorldHud, { type Speech } from "@/game/ui/WorldHud";
import { ControlsCard, DiscoveryToast, FoundToast, HelpButton, LettersChip, ObjectiveChip, WayHint, WelcomeCard, type TutorialStep, type WorldView } from "@/game/ui/Onboarding";
import { cheer } from "@/game/systems/reactions";
import { GATHER_SPOT, gatheringReady, mayBegin, turnSpot } from "@/game/config/gathering";
import RushCard from "@/game/ui/RushCard";
import WordAlbum from "@/game/ui/WordAlbum";
import { useSoundscape } from "@/game/systems/useSoundscape";
import { albumCount, albumWords, ALBUM_UI } from "@/game/config/album";
import GatheringCard from "@/game/ui/GatheringCard";
import { MISSIONS, missionTarget, type MissionId } from "@/game/config/missions";
import GardenReview from "@/game/ui/GardenReview";
import { useGarden } from "@/game/systems/useGarden";
import { FullMap, MiniMap, MissionChip, MissionsButton, MissionsCard, GatherChip, NextChip, type Pose } from "@/game/ui/MapAndMissions";
import { watercolorMode } from "@/game/systems/styleMode";
import { currentObjective, type ObjectiveId } from "@/game/config/objectives";
import type { DiscoveryKey } from "@/game/config/discoveries";
// Type-only: erased at build time, so the 3D chunk stays lazy.
import type { SpeechKey, WorldApi } from "@/game/World";

/** Local development only (never in a build): ?egg=1 or ?egg=2 shows that stage of the egg, to check how it looks. */
const DEV_EGG: 1 | 2 | null = import.meta.env.DEV && typeof window !== "undefined" ? ((n) => (n === 1 || n === 2 ? n : null))(Number(new URLSearchParams(window.location.search).get("egg"))) : null;

const AVATAR_KEY = "klovers-world-avatar";
const VIEW_KEY = "klovers-world-view";

/** Remembered view (first person by default) — a per-browser convenience. */
function readView(): WorldView {
  try {
    return localStorage.getItem(VIEW_KEY) === "behind" ? "behind" : "eyes";
  } catch {
    return "eyes";
  }
}

/** Each place's number on its arrival card (the order a learner meets them). */
/** A room's number on the road (the full map); Klovers House stands beside it, unnumbered. */
/** A place's number is its chapter's (the Hub is a crossroads, not a chapter). */
const ROOM_NUMBER: Partial<Record<RoomId, number>> = Object.fromEntries(CHAPTERS.map((c, i) => [c.room, i + 1]));


/** Where each Klovers House board leads on the site. */
const INFO_ROUTE: Record<InfoId, (signedIn: boolean) => string> = {
  about: () => "/about",
  courses: () => "/courses",
  trial: () => "/free-trial",
  placement: () => "/placement-test",
  textbook: (signedIn) => (signedIn ? "/textbook" : "/hangul-book"),
  shop: () => "/shop",
  games: () => "/games",
  blog: () => "/blog",
  topik: () => "/topik-exam-preparation",
  scholarships: () => "/scholarships",
};

/** Remembered character choice — a per-browser convenience only. */
function readAvatar(): AvatarId {
  try {
    const v = localStorage.getItem(AVATAR_KEY);
    return isAvatarId(v) ? v : DEFAULT_AVATAR;
  } catch {
    return DEFAULT_AVATAR;
  }
}

/**
 * /world — the KLOVERS World prototype.
 *
 * This shell is small and ships in its own route chunk. The 3D scene
 * (three.js + React Three Fiber, src/game/World.tsx) is a second lazy chunk
 * requested only after the WebGL check passes, so no other page ever pays
 * for it. If WebGL is missing or the scene throws, the learner gets a calm
 * message and a way back; the rest of the site is untouched.
 */
/** Whose lips move while this note is heard: a villager's id, or the other learner. */
const speakerOf = (b: Bubble & { at: string }): string | undefined =>
  b.kind === "say" || b.kind === "talk" ? INTERACTABLES.find((i) => i.id === b.at)?.npc ?? "friend" : undefined;

const World = lazy(() => import("@/game/World"));

interface BoundaryProps {
  fallback: (retry: () => void) => ReactNode;
  children: ReactNode;
}

/** Catches a failed chunk download or a WebGL error inside the scene only. */
class WorldBoundary extends Component<BoundaryProps, { failed: boolean; attempt: number }> {
  state = { failed: false, attempt: 0 };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn("[KLOVERS World] scene failed to load", error);
  }
  retry = () => this.setState((s) => ({ failed: false, attempt: s.attempt + 1 }));
  render() {
    if (this.state.failed) return this.props.fallback(this.retry);
    return <div key={this.state.attempt} className="absolute inset-0">{this.props.children}</div>;
  }
}

function LoadingVeil({ lang, visible, onExit }: { lang: WorldLang; visible: boolean; onExit: () => void }) {
  const copy = WORLD_COPY[lang];
  return (
    <div
      role="status"
      aria-live="polite"
      aria-hidden={!visible}
      className={`absolute inset-0 z-20 flex flex-col items-center justify-center gap-5 bg-charcoal px-6 text-center text-ivory transition-opacity duration-700 ${
        visible ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      {/* The dormant egg, drawn in CSS: ivory shell, green clover mark. */}
      <div
        aria-hidden="true"
        className="relative h-24 w-[4.5rem] animate-pulse bg-ivory shadow-[0_0_40px_-8px_rgba(255,255,0,0.35)] motion-reduce:animate-none"
        style={{ borderRadius: "50% 50% 46% 46% / 60% 60% 40% 40%" }}
      >
        <span className="absolute left-1/2 top-[55%] grid -translate-x-1/2 -translate-y-1/2 grid-cols-2 gap-px">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="h-1.5 w-1.5 rounded-full bg-klovers-green" />
          ))}
        </span>
      </div>
      <p className="font-display text-xl font-bold">{copy.loadingTitle}</p>
      <p className="max-w-sm text-sm text-ivory/75">{copy.loadingLine}</p>
      {/* Always a way out, even if the scene never finishes loading. */}
      <button
        type="button"
        onClick={onExit}
        tabIndex={visible ? 0 : -1}
        className="mt-2 text-sm font-semibold text-ivory underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        {copy.exit}
      </button>
    </div>
  );
}

function Notice({ title, line, children }: { title: string; line: string; children: ReactNode }) {
  // Same centred-overlay/cookie-banner issue as every other full-screen card
  // this push has fixed (InteractionCard, GardenReview, RushCard, the
  // welcome card): confirmed live that the no-WebGL and error screens' own
  // "back to games" button sat fully under an unanswered banner on a short
  // phone, with no way out of the page. Same fix, same tuned reserve.
  return (
    <div
      className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-4 bg-charcoal px-6 text-center text-ivory pb-[calc(1rem+var(--bottom-slot-h,0px))]"
    >
      <h1 className="font-display text-2xl font-bold">{title}</h1>
      <p className="max-w-md text-sm text-ivory/80">{line}</p>
      <div className="flex flex-wrap justify-center gap-3">{children}</div>
    </div>
  );
}

const WorldPage = () => {
  const { language } = useLanguage();
  const lang = useWorldLanguage(language);
  const copy = WORLD_COPY[lang];
  const navigate = useNavigate();
  const location = useLocation();

  useSEO({ title: copy.seoTitle, description: copy.seoDescription, canonical: "https://kloversegy.com/world", noindex: true });

  const webgl = useMemo(() => hasWebGL(), []);
  const isTouch = useMemo(() => isTouchFirst(), []);
  // The map toggle below sits bottom-right in English (bottom-left in
  // Arabic, since `end-4` flips) at the same height the cookie banner
  // reaches to on a phone — confirmed live: in English the banner's centered
  // card spans wide enough to fully cover it, a dead button, same bug class
  // as the joystick/cards already fixed elsewhere (Joystick.tsx, GatheringCard.tsx).
  const [ready, setReady] = useState(false);
  const [looked, setLooked] = useState(false);
  const [moved, setMoved] = useState(false);
  const [avatar, setAvatar] = useState<AvatarId>(readAvatar);
  const access = useWorldAccess();
  // Cluby's Memory Garden: the learner's real review schedule (its flowers).
  const garden = useGarden();
  const [saved, setSaved] = useState<WorldState>(loadWorldState);
  const [fading, setFading] = useState(false);
  const [room, setRoom] = useState<RoomId | null>(null);
  const [focus, setFocus] = useState<Interactable | null>(null);
  /** Guidance: the few usable things nearby, each with a tappable sign. */
  const [nearby, setNearby] = useState<Interactable[]>([]);
  const beaconEls = useRef(new Map<string, HTMLElement>());
  const [speechKey, setSpeechKey] = useState<SpeechKey | null>(null);
  const [sequence, setSequence] = useState(false);
  const [card, setCard] = useState<{ kind: CardKind; notice?: NoticeKey; quiz?: QuizId; shop?: ShopId; shopPick?: string; chat?: ChatId; second?: boolean; again?: boolean; at?: string; npc?: string; memory?: MemoryId } | null>(null);
  /** The shop thing last chosen: it hops in the scene. */
  const [shopChosen, setShopChosen] = useState<{ item: string; at: number } | null>(null);
  // A person's line or a word: shown over the world without stopping it.
  const [bubble, setBubble] = useState<(Bubble & { at: string }) | null>(null);
  const [notes, setNotes] = useState<{ text: string; ko?: string }[]>([]);
  const found = notes[0] ?? null;
  /** A new friend was made in the card that is open: said when it closes. */
  const friendNote = useRef<{ text: string; ko: string } | null>(null);
  const [way, setWay] = useState(false);
  const wayShown = useRef(false);
  const wayTimer = useRef<number>();
  const [idle, setIdle] = useState(false);
  const [currentRoom, setCurrentRoom] = useState<RoomId>("courtyard");
  // A phone short of memory can take the 3D picture away (another app, a
  // call, a locked screen): it stays black for good. The scene is then built
  // again in the same room; everything learned lives outside it.
  const [sceneNo, setSceneNo] = useState(0);
  const revivedIn = useRef<RoomId>("courtyard");
  const revive = () => {
    revivedIn.current = currentRoom;
    setReady(false);
    setSequence(false);
    setFading(false);
    setFocus(null);
    setNearby([]);
    setSceneNo((n) => n + 1);
  };
  const [helpOpen, setHelpOpen] = useState(false);
  // Returning learners who finished the tutorial never see it again unasked.
  const [tutorialGone, setTutorialGone] = useState(() => loadWorldState().tutorialDone);
  const [justDone, setJustDone] = useState<ObjectiveId | null>(null);
  const [toast, setToast] = useState<DiscoveryKey | null>(null);
  const toastTimer = useRef<number>();
  const doneTimer = useRef<number>();
  const [tipDismissed, setTipDismissed] = useState(() => {
    try {
      return sessionStorage.getItem("klovers-world-landscape-tip") === "1";
    } catch {
      return false;
    }
  });
  const [portrait, setPortrait] = useState(() => window.innerHeight > window.innerWidth);
  // Where to open: back where the learner left for the site's lessons or
  // games (only rooms open to everyone), else the courtyard. Read once.
  const [startRoom] = useState<RoomId>(() => {
    const r = loadWorldState().lastRoom;
    return r === "hangul-village" || r === "hub" || r === "klovers-house" ? r : "courtyard";
  });
  const [locked, setLocked] = useState(false);
  const api = useRef<WorldApi | null>(null);
  const bannerTimer = useRef<number>();

  // Cluby is shown only once he has really hatched (the dashboard's egg
  // stage, recorded per browser by lib/clubyAwake) — or in an admin preview.
  const clubyAwake = access.preview || (access.signedIn && isClubyAwake());
  // The egg shows what the learner's own progress has done to it (a crack, a glow): real data only.
  const eggStage: 0 | 1 | 2 | 3 = clubyAwake ? 3 : DEV_EGG ?? (access.signedIn ? eggStageSeen() : 0);

  const [view, setView] = useState<WorldView>(readView);
  const chooseView = useCallback((v: WorldView) => {
    setView(v);
    try {
      localStorage.setItem(VIEW_KEY, v);
    } catch {
      /* private mode: this visit only */
    }
  }, []);

  const chooseAvatar = useCallback((id: AvatarId) => {
    setAvatar(id);
    try {
      localStorage.setItem(AVATAR_KEY, id);
    } catch {
      /* private mode: the choice lasts for this visit only */
    }
  }, []);

  // An admin preview never writes anything: it is a look, not progress.
  // Always merged onto the latest state, so two quick saves never undo each other.
  const savedRef = useRef(saved);
  const save = useCallback(
    (next: WorldState) => {
      savedRef.current = next;
      setSaved(next);
      if (!access.preview) saveWorldState(next);
    },
    [access.preview],
  );
  const patch = useCallback((p: Partial<WorldState>) => save({ ...savedRef.current, ...p }), [save]);

  /** Mark objectives done; the chip shows "complete" for a moment. */
  const complete = useCallback(
    (id: ObjectiveId, extra: Partial<WorldState> = {}) => {
      const cur = savedRef.current;
      if (cur.objectivesDone.includes(id)) {
        if (Object.keys(extra).length) patch(extra);
        return;
      }
      patch({ ...extra, objectivesDone: [...cur.objectivesDone, id] });
      setJustDone(id);
    },
    [patch],
  );

  // The cookie notice keeps clear of the controls here (index.css).
  useEffect(() => {
    document.body.dataset.world = "true";
    return () => {
      delete document.body.dataset.world;
    };
  }, []);

  // "Objective complete" stays a moment once nothing covers it (a talk card
  // may still be open when the objective finishes).
  useEffect(() => {
    if (!justDone || card) return;
    window.clearTimeout(doneTimer.current);
    doneTimer.current = window.setTimeout(() => setJustDone(null), 3200);
  }, [justDone, card]);

  const discover = useCallback(
    (k: DiscoveryKey) => {
      if (savedRef.current.discovered.includes(k)) return;
      patch({ discovered: [...savedRef.current.discovered, k] });
      setToast(k);
      window.clearTimeout(toastTimer.current);
      toastTimer.current = window.setTimeout(() => setToast(null), 5200);
    },
    [patch],
  );
  useEffect(
    () => () => {
      window.clearTimeout(toastTimer.current);
      window.clearTimeout(doneTimer.current);
      window.clearTimeout(wayTimer.current);
    },
    [],
  );

  /**
   * A small "found" note that fades on its own. Notes wait their turn, and
   * their time runs only while they can be seen (never under an open card),
   * so "mission complete" is not lost behind the conversation that did it.
   */
  const note = useCallback((text: string, ko?: string) => setNotes((q) => [...q, { text, ko }].slice(-4)), []);
  useEffect(() => {
    if (!found || card) return;
    const t = window.setTimeout(() => setNotes((q) => q.slice(1)), 2600);
    return () => window.clearTimeout(t);
  }, [found, card]);

  /* ── Sound ── */
  const feet = useCallback(() => api.current?.pose() ?? null, []);
  const { on: soundOn, toggle: toggleSound, reward } = useSoundscape(currentRoom, feet);
  // A new word rings once; a finished mission or chapter rings fuller.
  const wordCount = useRef(saved.words.length + saved.letters.length);
  useEffect(() => {
    const n = saved.words.length + saved.letters.length;
    if (n > wordCount.current) reward("word");
    wordCount.current = n;
  }, [saved.words.length, saved.letters.length, reward]);
  const doneCount = useRef(saved.missionsDone.length);
  useEffect(() => {
    if (saved.missionsDone.length > doneCount.current) reward("done");
    doneCount.current = saved.missionsDone.length;
  }, [saved.missionsDone.length, reward]);

  /* ── Missions and the map ── */
  const [missionsOpen, setMissionsOpen] = useState(false);
  /** The tour board the camera is framing (read up close), if any. */
  const readingRef = useRef<string | null>(null);
  const [reading, setReading] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const activeMission = saved.mission ? MISSIONS.find((m) => m.id === saved.mission?.id) ?? null : null;
  const isOpenRoom = useCallback((r: RoomId) => access.open.has(r), [access.open]);
  const pose = useCallback((): Pose | null => api.current?.pose() ?? null, []);
  const stepsLeft = useMemo(
    () => new Set(activeMission ? activeMission.steps.filter((id) => !(saved.mission?.done ?? []).includes(id)) : []),
    [activeMission, saved.mission],
  );
  const targetRef = useRef<{ x: number; z: number } | null>(null);
  /** The place of the next thing the mission needs (the full map marks it). */
  const missionRoom = useMemo(() => {
    if (!activeMission) return null;
    const next = activeMission.steps.find((id) => stepsLeft.has(id));
    return next ? (INTERACTABLES.find((i) => i.id === next)?.room ?? null) : null;
  }, [activeMission, stepsLeft]);
  /** Nothing asked of the learner now: what to do next (null: nothing left here). */
  const nextUp = useMemo(() => (activeMission ? null : nextMission(saved.missionsDone, currentRoom, isOpenRoom)), [activeMission, saved.missionsDone, currentRoom, isOpenRoom]);
  /** The end of the road (config/gathering.ts): ready, and not held yet. */
  const gathering = useMemo(
    () => gatheringReady({ clubyHere: clubyAwake && saved.hatchSeen, done: saved.missionsDone, isOpen: isOpenRoom }),
    [clubyAwake, saved.hatchSeen, saved.missionsDone, isOpenRoom],
  );
  const toGather = gathering && !saved.gathered && !activeMission;
  const [gatherOpen, setGatherOpen] = useState(false);
  const [rushOpen, setRushOpen] = useState(false);
  const [albumOpen, setAlbumOpen] = useState(false);
  const album = useMemo(() => albumWords(lang), [lang]);
  /** The listening round: a missed word is kept until it is picked right. */
  const heard = useCallback((ko: string, right: boolean) => {
    const rest = savedRef.current.misheard.filter((w) => w !== ko);
    patch({ misheard: right ? rest : [...rest, ko] });
  }, [patch]);
  const rushed = useCallback((score: number) => {
    if (score > savedRef.current.rushBest) patch({ rushBest: score });
  }, [patch]);
  const rush = () => {
    setCard(null);
    setMissionsOpen(false);
    setRushOpen(true);
  };
  const [marker, setMarker] = useState<{ x: number; z: number } | null>(null);
  const remaining = useRef(0);
  /** A card or the map is open: the race clock waits (set where `paused` is known). */
  const pausedRef = useRef(false);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);

  const startMission = useCallback(
    (id: MissionId) => {
      const m = MISSIONS.find((x) => x.id === id);
      if (!m) return;
      patch({ mission: { id, done: [] } });
      remaining.current = m.seconds ?? 0;
      setTimeLeft(m.seconds ?? null);
      setMissionsOpen(false);
    },
    [patch],
  );
  const stopMission = useCallback(() => {
    patch({ mission: null });
    setTimeLeft(null);
    targetRef.current = null;
    setMarker(null);
  }, [patch]);

  /** Something was used: if it is a step of the mission being played, tick it off. */
  const markStep = useCallback(
    (id: string) => {
      const cur = savedRef.current.mission;
      if (!cur) return;
      const m = MISSIONS.find((x) => x.id === cur.id);
      if (!m || !m.steps.includes(id) || cur.done.includes(id)) return;
      const done = [...cur.done, id];
      if (done.length < m.steps.length) {
        patch({ mission: { id: cur.id, done } });
        return;
      }
      const best = { ...savedRef.current.bestTimes };
      if (m.seconds) {
        const t = Math.max(1, Math.round(m.seconds - remaining.current));
        best[m.id] = Math.min(best[m.id] ?? Infinity, t);
      }
      const finished = savedRef.current.missionsDone.includes(m.id) ? savedRef.current.missionsDone : [...savedRef.current.missionsDone, m.id];
      patch({ mission: null, missionsDone: finished, bestTimes: best });
      setTimeLeft(null);
      targetRef.current = null;
      setMarker(null);
      // The last mission of a chapter closes the chapter: say that instead.
      const ch = chapterOf(m.id);
      if (ch && chapterDone(ch, finished)) note(`${copy.chapterUi.done} · ${copy.chapters[ch.id].title}`);
      else note(`${copy.missionUi.complete} · ${copy.missions[m.id].title}`);
      api.current?.celebrate();
    },
    [patch, note, copy],
  );

  // Four times a second: where the mission marker points, and the race clock
  // (it runs only in the race's own place, and stops while a card is open).
  useEffect(() => {
    if (!activeMission) return;
    // A race left half way (the page was closed): its clock starts again.
    if (activeMission.seconds && remaining.current <= 0) remaining.current = activeMission.seconds;
    let last = performance.now();
    const t = window.setInterval(() => {
      const now = performance.now();
      const dt = (now - last) / 1000;
      last = now;
      const p = api.current?.pose();
      if (!p || !savedRef.current.mission) return;
      const done = savedRef.current.mission?.done ?? [];
      const tg = missionTarget(activeMission, done, p.room, p.x, p.z, isOpenRoom);
      targetRef.current = tg;
      setMarker((old) => (tg && old && Math.abs(old.x - tg.x) < 0.05 && Math.abs(old.z - tg.z) < 0.05 ? old : tg ? { x: tg.x, z: tg.z } : null));
      if (activeMission.seconds && p.room === activeMission.room && !document.hidden) {
        if (!pausedRef.current) remaining.current -= dt;
        setTimeLeft(Math.max(0, Math.ceil(remaining.current)));
        if (remaining.current <= 0) {
          remaining.current = 0;
          patch({ mission: null });
          setTimeLeft(null);
          targetRef.current = null;
          setMarker(null);
          note(copy.missionUi.timeUp);
        }
      }
    }, 250);
    return () => window.clearInterval(t);
  }, [activeMission, isOpenRoom, patch, note, copy]);

  /** A market word met: its stall sign goes up (exploration only). */
  const learnWord = useCallback(
    (ko: string) => {
      const cur = savedRef.current;
      if (cur.words.includes(ko)) return;
      patch({ words: [...cur.words, ko] });
      note(copy.found.word, ko);
    },
    [patch, note, copy],
  );

  /** A shop thing chosen: its word is learned, it hops, Cluby is pleased. */
  const pickShop = useCallback(
    (ko: string) => {
      learnWord(ko);
      setShopChosen({ item: ko, at: performance.now() });
      api.current?.celebrate();
    },
    [learnWord],
  );

  /** One of the village's three letters found; all three: Cluby is delighted. */
  const findLetter = useCallback(
    (l: string) => {
      const cur = savedRef.current;
      if (cur.letters.includes(l)) return;
      const letters = [...cur.letters, l];
      patch({ letters });
      if (VILLAGE_LETTERS.every((v) => letters.includes(v))) api.current?.celebrate("letters");
      else note(copy.found.letter, l);
    },
    [patch, note, copy],
  );

  /** After the egg: name where the path goes next, and Cluby points there. */
  const showWay = useCallback(() => {
    if (wayShown.current) return;
    wayShown.current = true;
    api.current?.point(0, -9);
    setWay(true);
    window.clearTimeout(wayTimer.current);
    wayTimer.current = window.setTimeout(() => setWay(false), 4500);
  }, []);

  // Consume the resume point once, so a later fresh visit starts at the gate.
  useEffect(() => {
    if (startRoom !== "courtyard") patch({ lastRoom: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onResize = () => setPortrait(window.innerHeight > window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Room name card: shown for a few seconds after each arrival.
  const [introBanner, setIntroBanner] = useState(false);
  const arrive = useCallback((id: RoomId, intro = false) => {
    setIntroBanner(intro);
    setCurrentRoom(id);
    setBubble(null);
    setWay(false);
    if (id === "hub") complete("findHub");
    setRoom(id);
    window.clearTimeout(bannerTimer.current);
    bannerTimer.current = window.setTimeout(() => setRoom(null), 2800);
  }, [complete]);
  useEffect(() => () => window.clearTimeout(bannerTimer.current), []);

  // Where to return: the page the learner came from, else the games hub.
  const from = (location.state as { from?: string } | null)?.from;
  const exit = useCallback(() => {
    if (document.pointerLockElement) document.exitPointerLock();
    navigate(from && from.startsWith("/") && !from.startsWith("/world") ? from : "/games");
  }, [from, navigate]);

  /** Use whatever is within reach (E, Enter, the prompt, or the round button). */
  const interact = useCallback(() => {
    const it = focus;
    if (card || sequence) return;
    // E again on what is already open puts the note away.
    if (bubble) {
      setBubble(null);
      if (!it || it.id === bubble.at) return;
    }
    if (!it) return;
    // What asks something of the learner counts for a mission once it is done
    // (talked to the end, answered, paid), not when it is opened.
    if (it.kind !== "chat" && it.kind !== "quiz" && it.kind !== "shop") markStep(it.id);
    if (it.npc || it.kind === "talk" || (it.kind === "say" && it.say?.startsWith("friend"))) api.current?.faceTo(it);
    if (document.pointerLockElement && it.kind !== "say" && it.kind !== "learn" && it.kind !== "talk" && it.kind !== "cluby") document.exitPointerLock();
    if (it.npc) cheer(it.npc, 1200);
    switch (it.kind) {
      case "egg":
        api.current?.pulseEgg();
        if (clubyAwake && !saved.hatchSeen) api.current?.hatch();
        else setCard({ kind: "egg" });
        break;
      case "letter":
        setCard({ kind: "letter" });
        if (it.letter) findLetter(it.letter);
        // Reading the sign counts only once the characters have been met, so
        // the objectives stay in their order.
        if (savedRef.current.objectivesDone.includes("meetCharacters")) complete("readSign");
        break;
      case "learn":
        if (it.learn) setBubble({ kind: "learn", id: it.learn, at: it.id });
        if (it.word) learnWord(it.word);
        if (it.letter) findLetter(it.letter);
        break;
      case "quiz":
        if (it.quiz) setCard({ kind: "quiz", quiz: it.quiz, at: it.id });
        if (it.letter) findLetter(it.letter);
        break;
      case "say":
        if (it.say) setBubble({ kind: "say", id: it.say, at: it.id });
        break;
      case "chat":
        if (it.chat) setCard({ kind: "chat", chat: it.chat, second: chatAgain(it.chat, savedRef.current.met), at: it.id, npc: it.npc });
        break;
      case "info":
        if (it.info) setBubble({ kind: "info", id: it.info, at: it.id });
        break;
      case "tour":
        // Read: walk up and hold the board close; again lets it go.
        if (it.tour) {
          const again = readingRef.current === it.tour;
          readingRef.current = again ? null : it.tour;
          setReading(!again);
          api.current?.tourTo(again ? null : it.tour);
        }
        break;
      case "talk":
        if (it.who) {
          setBubble({ kind: "talk", who: it.who, at: it.id });
          const cur = savedRef.current;
          const met = cur.met.includes(it.who) ? cur.met : [...cur.met, it.who];
          if (met.includes("friend") && met.includes("minsu")) complete("meetCharacters", { met });
          else if (met !== cur.met) patch({ met });
        }
        break;
      case "cluby":
        api.current?.clubyTalk();
        break;
      case "word":
        // Once the sign is back up, the baker simply thanks the learner.
        if (savedRef.current.breadSign) setBubble({ kind: "say", id: "baker", at: it.id });
        else setCard({ kind: "word" });
        break;
      case "shop":
        setCard({ kind: "shop", shop: it.shop, at: it.id });
        break;
      case "locked":
        setCard({ kind: "locked", notice: it.notice });
        break;
      case "review":
        setCard({ kind: "review" });
        break;
      case "keepsake":
        // A kept memory, read again at its lantern in the Memory Garden.
        if (it.memory) setCard({ kind: "memory", memory: it.memory, again: true });
        break;
      case "door":
        if (it.to && it.arrive) api.current?.enter(it.to, it.arrive);
        break;
      case "link":
        // Out to the site; the world reopens here on the way back.
        if (document.pointerLockElement) document.exitPointerLock();
        patch({ lastRoom: it.room });
        navigate(it.href ?? (it.link === "games" ? "/games" : access.signedIn ? "/textbook" : "/courses"));
        break;
    }
  }, [focus, card, sequence, bubble, clubyAwake, saved, patch, complete, navigate, access.signedIn, findLetter, learnWord, markStep]);

  // A Klovers House board: out to that page; the world reopens in the house.
  const openInfo = useCallback(
    (id: InfoId) => {
      if (document.pointerLockElement) document.exitPointerLock();
      patch({ lastRoom: "klovers-house" });
      navigate(INFO_ROUTE[id](access.signedIn));
    },
    [patch, navigate, access.signedIn],
  );

  // Tap-to-go: arriving at a tapped sign uses the thing at once.
  const focusNow = useRef(focus);
  focusNow.current = focus;
  const interactNow = useRef(interact);
  interactNow.current = interact;
  const arriveTimer = useRef<number>();
  const arrived = useCallback((id: string) => {
    // The thing comes into focus a frame or two later (longer on a slow
    // phone): look for it for a moment instead of once.
    let tries = 0;
    window.clearInterval(arriveTimer.current);
    arriveTimer.current = window.setInterval(() => {
      if (focusNow.current?.id === id) {
        window.clearInterval(arriveTimer.current);
        interactNow.current();
      } else if (++tries > 11) window.clearInterval(arriveTimer.current);
    }, 80);
  }, []);
  useEffect(() => () => window.clearInterval(arriveTimer.current), []);

  // ── The Klovers tour: an exhibition along the village street (environment/TourExhibit) ──
  /** Standing at a board counts it as read; all six read, the tour is done. */
  const tourSeen = useCallback(
    (stop: string) => {
      const cur = savedRef.current;
      if (cur.tourSeen.includes(stop)) return;
      const seen = [...cur.tourSeen, stop];
      patch({ tourSeen: seen, tourDone: cur.tourDone || seen.length >= VILLAGE.tour.length });
    },
    [patch],
  );
  /** The yellow marker walks the learner from board to board until all are read (a mission's marker wins). */
  const nextBoard = currentRoom === "hangul-village" && !saved.tourDone ? VILLAGE.tour.find((b) => !saved.tourSeen.includes(b.id)) : undefined;
  const tourMarker = useMemo(() => (nextBoard ? tourSpot(nextBoard) : null), [nextBoard]);
  useEffect(() => {
    if (currentRoom !== "hangul-village") {
      readingRef.current = null;
      setReading(false);
    }
  }, [currentRoom]);
  // Reading ends when the learner walks off (the camera lets go by itself).
  useEffect(() => {
    if (!reading) return;
    const t = window.setInterval(() => {
      const p = api.current?.pose();
      const b = VILLAGE.tour.find((x) => x.id === readingRef.current);
      if (!p || !b) return;
      const at = tourSpot(b);
      if (Math.hypot(p.x - at.x, p.z - at.z) > 1.8) {
        readingRef.current = null;
        setReading(false);
      }
    }, 300);
    return () => window.clearInterval(t);
  }, [reading]);

  // Walking away from a person or a word puts its note away.
  useEffect(() => {
    if (bubble && focus?.id !== bubble.at) setBubble(null);
  }, [focus, bubble]);

  // The hatch has just ended in the courtyard: the way on is named once.
  const wasSequence = useRef(false);
  useEffect(() => {
    if (wasSequence.current && !sequence && currentRoom === "courtyard") showWay();
    wasSequence.current = sequence;
  }, [sequence, currentRoom, showWay]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || card) return;
      if (e.code === "KeyM" && !missionsOpen) {
        setMapOpen((v) => !v);
        return;
      }
      if (mapOpen || missionsOpen || gatherOpen || rushOpen || albumOpen) return;
      if (e.code === "KeyE" || e.code === "Enter" || e.code === "NumpadEnter") {
        if (sequence) api.current?.skip();
        else interact();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [interact, sequence, card, mapOpen, missionsOpen, gatherOpen, rushOpen, albumOpen]);

  useEffect(() => {
    const onLock = () => setLocked(!!document.pointerLockElement);
    document.addEventListener("pointerlockchange", onLock);
    return () => document.removeEventListener("pointerlockchange", onLock);
  }, []);

  // The world is full-screen: stop the page behind it from scrolling.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const backButton = (label: string) => (
    <button
      type="button"
      onClick={exit}
      className="min-h-11 rounded-full border-2 border-ivory px-5 text-sm font-bold text-ivory focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory"
    >
      {label}
    </button>
  );

  // Onboarding: welcome once, then the controls taught one at a time.
  const welcoming = ready && !saved.welcomed && !sequence;
  pausedRef.current = card !== null || welcoming || missionsOpen || mapOpen || gatherOpen || rushOpen || albumOpen;

  // Everyone is waiting by the egg: it begins when the learner walks up to them.
  useEffect(() => {
    if (!toGather || !mayBegin(saved.memories) || currentRoom !== "courtyard" || !ready || card || bubble || sequence || missionsOpen || mapOpen || gatherOpen) return;
    const t = window.setInterval(() => {
      const p = api.current?.pose();
      if (!p || Math.hypot(p.x - GATHER_SPOT.x, p.z - GATHER_SPOT.z) > 1.3) return;
      if (document.pointerLockElement) document.exitPointerLock();
      api.current?.faceAt({ x: 0, z: 0 });
      setGatherOpen(true);
    }, 300);
    return () => window.clearInterval(t);
  }, [toGather, saved.memories, currentRoom, ready, card, bubble, sequence, missionsOpen, mapOpen, gatherOpen]);

  // One of Cluby's memories returns, in its own place: only once he has
  // hatched (real progress), the learner stands in a chapter's place (open
  // by their real level) and has finished that chapter. A quiet moment after
  // everything else on screen has been put away.
  useEffect(() => {
    if (!ready || card || bubble || sequence || welcoming || missionsOpen || mapOpen || rushOpen) return;
    const ch = CHAPTERS.find((c) => c.room === currentRoom);
    if (!ch) return;
    const id = memoryDue(ch.id, { clubyHere: clubyAwake && saved.hatchSeen, chapterDone: chapterDone(ch, saved.missionsDone), remembered: saved.memories });
    if (!id) return;
    // First he notices: he turns to the middle of the place and goes still.
    // Then, a breath later, the memory itself.
    const pose = api.current?.pose();
    const notice = window.setTimeout(() => api.current?.remember(0, 0), 1200);
    const t = window.setTimeout(() => {
      patch({ memories: [...savedRef.current.memories, id] });
      setCard({ kind: "memory", memory: id });
    }, pose ? 4200 : 2200);
    return () => {
      window.clearTimeout(notice);
      window.clearTimeout(t);
    };
  }, [ready, card, bubble, sequence, welcoming, missionsOpen, mapOpen, rushOpen, currentRoom, clubyAwake, saved.hatchSeen, saved.missionsDone, saved.memories, patch]);
  const tutorialStep: TutorialStep = saved.tutorialDone ? "done" : !moved ? "move" : !looked ? "look" : "done";
  useEffect(() => {
    if (tutorialStep === "done" && !saved.tutorialDone && saved.welcomed) patch({ tutorialDone: true });
  }, [tutorialStep, saved.tutorialDone, saved.welcomed, patch]);
  useEffect(() => {
    if (!saved.tutorialDone || tutorialGone) return;
    // Let the finished card fade out, then take it away.
    const t = window.setTimeout(() => setTutorialGone(true), 900);
    return () => window.clearTimeout(t);
  }, [saved.tutorialDone, tutorialGone]);
  const showControls = helpOpen || (saved.welcomed && !tutorialGone && !room && !card);
  const marketOpen = access.open.has("vocabulary-market");
  const objective = currentObjective({ met: saved.met, done: saved.objectivesDone }, marketOpen);
  const progress = useMemo(() => ({ met: saved.met, done: saved.objectivesDone }), [saved.met, saved.objectivesDone]);
  const objectiveCount = objective === "meetCharacters" ? `${saved.met.filter((m) => m === "friend" || m === "minsu").length}/2` : undefined;

  /** A sign's words: the verb, and what or who it is. */
  const signText = (it: Interactable): { verb: string; sub?: string; subKo?: boolean } => {
    const verb = copy.prompts[it.kind === "word" && saved.breadSign ? "talk" : it.action];
    if (it.kind === "learn" && it.learn) return { verb, sub: (copy.learn[it.learn] as { ko: string }).ko, subKo: true };
    if ((it.kind === "quiz" || it.kind === "letter") && it.letter) return { verb, sub: it.letter, subKo: true };
    if (it.kind === "quiz" && it.quiz) return { verb, sub: copy.quiz[it.quiz].ko, subKo: true };
    if (it.kind === "say" && it.say) return { verb, sub: copy.say[it.say].name };
    // A named friend is called by name once met; before that, by who they are.
    if (it.kind === "chat" && it.chat) return { verb, sub: CHATS[lang][it.chat][saved.met.includes(chatMetKey(it.chat)) ? "name" : "role"] };
    if (it.kind === "info" && it.info) return { verb, sub: copy.info[it.info].title };
    if (it.kind === "keepsake" && it.memory) return { verb, sub: memory(lang, it.memory).ko, subKo: true };
    if (it.kind === "tour" && it.tour) return { verb, sub: VILLAGE.tour.find((b) => b.id === it.tour)?.sign, subKo: true };
    if (it.kind === "link" && it.href) return { verb, sub: VILLAGE.tourLinks.find((l) => l.href === it.href)?.sign, subKo: true };
    if (it.kind === "talk" && it.who) return { verb, sub: it.who === "minsu" ? copy.names.minsu : copy.names[avatar === "lina" ? "adam" : "lina"] };
    if ((it.kind === "door" || it.kind === "locked") && it.to) return { verb, sub: copy.rooms[it.to]?.name };
    return { verb };
  };

  const promptLabel = !focus || (bubble && bubble.at === focus.id)
    ? null
    : copy.prompts[focus.kind === "word" && saved.breadSign ? "talk" : focus.action];
  // Standing still on a first visit: the objective gently asks for attention,
  // and on a touch screen the joystick pulses again.
  const nudge = idle && objective !== null && !card && !bubble;
  const speech: Speech | null = speechKey
    ? { name: copy.clubyName, ko: "ko" in copy.speech[speechKey] ? (copy.speech[speechKey] as { ko: string }).ko : undefined, text: copy.speech[speechKey].text }
    : null;

  return (
    <main
      id="main-content"
      aria-label={copy.seoTitle}
      className="fixed inset-0 z-[90] touch-manipulation overflow-hidden overscroll-none bg-charcoal"
    >
      <h1 className="sr-only">{copy.seoTitle}</h1>
      {!webgl ? (
        <Notice title={copy.noWebglTitle} line={copy.noWebglLine}>
          {backButton(copy.backToGames)}
        </Notice>
      ) : (
        <>
          <WorldBoundary
            fallback={(retry) => (
              <Notice title={copy.errorTitle} line={copy.errorLine}>
                <button
                  type="button"
                  onClick={() => {
                    setReady(false);
                    retry();
                  }}
                  className="min-h-11 rounded-full bg-klovers-yellow px-5 text-sm font-bold text-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  {copy.retry}
                </button>
                {backButton(copy.backToGames)}
              </Notice>
            )}
          >
            <Suspense fallback={null}>
              <World
                key={sceneNo}
                onLost={revive}
                onReady={() => {
                  setReady(true);
                  // First thing seen: the world's name, then where one stands
                  // (after the welcome card on a first visit).
                  if (savedRef.current.welcomed) arrive(sceneNo ? revivedIn.current : startRoom, !sceneNo);
                }}
                onFirstLook={() => setLooked(true)}
                onFirstMove={() => setMoved(true)}
                onIdle={setIdle}
                startRoom={sceneNo ? revivedIn.current : startRoom}
                avatar={avatar}
                access={access}
                clubyAwake={clubyAwake}
                eggStage={eggStage}
                saved={saved}
                onSave={(next) => patch({ hatchSeen: next.hatchSeen, greeted: next.greeted })}
                onApi={(a) => (api.current = a)}
                onFade={setFading}
                onRoomChange={arrive}
                onFocus={setFocus}
                onSpeech={setSpeechKey}
                onSequence={setSequence}
                gathering={gathering}
                paused={card !== null || welcoming || missionsOpen || mapOpen || gatherOpen || rushOpen || albumOpen}
                objective={objective}
                progress={progress}
                onDiscover={discover}
                onNearby={setNearby}
                beaconEls={beaconEls}
                onArrive={arrived}
                view={view}
                garden={garden.counts}
                marker={marker ?? (toGather && !gatherOpen && currentRoom === "courtyard" ? GATHER_SPOT : tourMarker)}
                lang={lang}
                onTourSeen={tourSeen}
                shopChosen={shopChosen}
                onShopPress={(item) => {
                  // Pressed in the scene: open the shop with that thing chosen.
                  if (card || sequence || welcoming) return;
                  if (document.pointerLockElement) document.exitPointerLock();
                  setBubble(null);
                  pickShop(item);
                  const shop = shopOf(item);
                  setCard({ kind: "shop", shop, shopPick: item, at: INTERACTABLES.find((i) => i.kind === "shop" && i.shop === shop)?.id });
                }}
              />
            </Suspense>
            {/* Guidance: a small sign over each thing nearby — tap (or click)
                to walk there and use it. The one already in reach has the
                round button instead. */}
            {ready && !card && !bubble && !sequence && !welcoming && !reading && !gatherOpen && !rushOpen && (
              <div
                className="pointer-events-none absolute inset-0 z-[6] overflow-hidden"
                dir="ltr"
                // A phone held upright: the top of the screen is the HUD's, so
                // signs never float over the buttons and chips there.
                style={isTouch && portrait ? { clipPath: "inset(15rem 0 0 0)" } : undefined}
              >
                {nearby
                  .filter((it) => it.id !== focus?.id)
                  .map((it) => {
                    const t = signText(it);
                    return (
                      <button
                        key={it.id}
                        type="button"
                        ref={(el) => {
                          if (el) beaconEls.current.set(it.id, el);
                          else beaconEls.current.delete(it.id);
                        }}
                        style={{ visibility: "hidden" }}
                        aria-label={`${copy.goTo} ${t.sub ?? t.verb}`}
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          e.currentTarget.blur();
                          api.current?.goTo(it);
                        }}
                        className="pointer-events-auto absolute left-0 top-0 flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-klovers-yellow bg-charcoal/85 py-1 pe-3 ps-1 text-xs font-bold text-ivory shadow-lg will-change-transform focus-visible:outline focus-visible:outline-2 focus-visible:outline-klovers-yellow"
                      >
                        <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full bg-klovers-yellow motion-safe:animate-pulse" style={{ margin: "0 0.25rem" }} />
                        <span dir={lang === "ar" ? "rtl" : "ltr"}>{t.verb}</span>
                        {t.sub && (
                          <span lang={t.subKo ? "ko" : undefined} dir={t.subKo ? "ltr" : lang === "ar" ? "rtl" : "ltr"} className={`font-normal text-ivory/80 ${t.subKo ? "font-ko" : ""}`}>
                            {t.sub}
                          </span>
                        )}
                      </button>
                    );
                  })}
              </div>
            )}
            {/* Draft watercolour preview (?style=wc / wcall): paper grain over the scene. */}
            {watercolorMode() !== "off" && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[5] opacity-20 mix-blend-multiply"
                style={{
                  backgroundImage:
                    "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.55  0 0 0 0 0.47  0 0 0 0 0.38  0 0 0 0.55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\"), radial-gradient(ellipse at center, rgba(255,250,240,0) 55%, rgba(170,140,110,0.22) 100%)",
                }}
              />
            )}
            {ready && (
              <WorldHud
                lang={lang}
                isTouch={isTouch}
                onExit={exit}
                avatar={avatar}
                onAvatar={chooseAvatar}
                view={view}
                onView={chooseView}
                banner={room ? { eyebrow: introBanner ? copy.worldTitle : undefined, number: ROOM_NUMBER[room], title: copy.rooms[room].name, line: copy.rooms[room].line } : null}
                notice={null}
                preview={access.preview}
                speech={speech}
                prompt={card ? null : promptLabel}
                onInteract={interact}
                showMoveHint={(saved.welcomed && tutorialStep === "move") || nudge}
                fold={isTouch && saved.tutorialDone}
                help={!showControls && <HelpButton lang={lang} onClick={() => setHelpOpen(true)} />}
                side={
                  saved.welcomed && !welcoming ? (
                    // On a short screen a word or a person's line takes the side
                    // column's place for a moment, so the two never overlap.
                    <div className={`flex flex-col items-start gap-2 ${bubble ? "max-sm:hidden [@media(max-height:500px)]:hidden" : ""}`}>
                      {/* On a phone held upright, clear of the controls on the other side. */}
                      <div className="max-sm:max-w-[calc(100vw-12.5rem)]">
                      {activeMission ? (
                        <MissionChip
                          lang={lang}
                          id={activeMission.id}
                          count={activeMission.steps.length - stepsLeft.size}
                          total={activeMission.steps.length}
                          timeLeft={timeLeft}
                          onOpen={() => setMissionsOpen(true)}
                        />
                      ) : toGather ? (
                        <GatherChip lang={lang} here={currentRoom === "courtyard"} onGo={() => api.current?.enter("courtyard", "fromVillage")} />
                      ) : !objective && !justDone ? (
                        <NextChip
                          lang={lang}
                          mission={nextUp}
                          more={MISSIONS.some((m) => !saved.missionsDone.includes(m.id))}
                          signedIn={access.signedIn}
                          onStart={startMission}
                          onLearn={() => navigate(access.signedIn ? "/dashboard" : "/hangul-starter")}
                        />
                      ) : (
                        <ObjectiveChip lang={lang} objective={objective} count={objectiveCount} justDone={justDone} nudge={nudge} />
                      )}
                      </div>
                      {/* The letters share the Missions row: on a landscape phone a row of its own ran across the street's first exhibit board. */}
                      <div className="flex flex-wrap items-center gap-2">
                        <MissionsButton lang={lang} onClick={() => setMissionsOpen(true)} />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.currentTarget.blur();
                            if (document.pointerLockElement) document.exitPointerLock();
                            setAlbumOpen(true);
                          }}
                          className="pointer-events-auto flex min-h-9 items-center gap-2 rounded-full border-2 border-klovers-yellow bg-charcoal/85 px-3 text-xs font-bold text-ivory focus-visible:outline focus-visible:outline-2 focus-visible:outline-klovers-yellow"
                        >
                          {ALBUM_UI[lang].button}
                          <span dir="ltr" className="text-ivory/70">
                            {albumCount(saved.words, album)}/{album.length}
                          </span>
                        </button>
                        <button
                          type="button"
                          aria-pressed={soundOn}
                          aria-label={soundOn ? copy.sound.off : copy.sound.on}
                          title={soundOn ? copy.sound.off : copy.sound.on}
                          onClick={(e) => {
                            e.currentTarget.blur();
                            toggleSound();
                          }}
                          className="pointer-events-auto grid min-h-9 min-w-9 place-items-center rounded-full border-2 border-klovers-yellow bg-charcoal/85 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-klovers-yellow"
                        >
                          <span aria-hidden="true">{soundOn ? "🔊" : "🔇"}</span>
                        </button>
                        {currentRoom === "hangul-village" && <LettersChip lang={lang} letters={VILLAGE_LETTERS} found={saved.letters} />}
                        {!showControls && !(isTouch && saved.tutorialDone) && <HelpButton lang={lang} onClick={() => setHelpOpen(true)} />}
                      </div>
                    </div>
                  ) : null
                }
                toast={
                  <>
                    {showControls && (
                      <ControlsCard
                        lang={lang}
                        isTouch={isTouch}
                        step={helpOpen ? "done" : tutorialStep}
                        replay={helpOpen}
                        onClose={() => {
                          setHelpOpen(false);
                          if (!saved.tutorialDone) {
                            setTutorialGone(true);
                            patch({ tutorialDone: true });
                          }
                        }}
                      />
                    )}
                    {bubble && !card && <DialogueBubble lang={lang} bubble={bubble} avatar={avatar} speaker={speakerOf(bubble)} clubyHere={clubyAwake && saved.hatchSeen} onClose={() => setBubble(null)} onOpenInfo={openInfo} />}
                    {found && !card && <FoundToast text={found.text} ko={found.ko} />}
                    {way && !card && !bubble && <WayHint lang={lang} ko="한글 마을" name={copy.rooms["hangul-village"].name} />}
                    {toast && !card && !bubble && <DiscoveryToast lang={lang} discovery={toast} />}
                  </>
                }
                pointerLocked={locked}
                sequence={sequence}
                cardOpen={card !== null || bubble !== null || welcoming || missionsOpen || mapOpen || gatherOpen || rushOpen || albumOpen}
                onSkip={() => api.current?.skip()}
                landscapeTip={isTouch && portrait && !tipDismissed && !showControls && !card && !bubble}
                onDismissTip={() => {
                  setTipDismissed(true);
                  try {
                    sessionStorage.setItem("klovers-world-landscape-tip", "1");
                  } catch {
                    /* fine: this visit only */
                  }
                }}
              />
            )}
            {/* The walking map: a round radar that turns with the view. On a
                phone it sits under the top-right controls (the joystick owns
                the bottom-left); on a computer, bottom-left. */}
            {ready && !welcoming && !card && !missionsOpen && !mapOpen && !albumOpen && !sequence && !(isTouch && portrait && showControls) && (
              <div
                // Phone: bottom right, above the round button (the joystick owns
                // the bottom left, the HUD the top). Computer: bottom left.
                className={`pointer-events-none absolute z-[11] transition-[bottom] ${
                  isTouch
                    ? portrait
                      ? "bottom-[calc(11.5rem+var(--slot-lift,0px))] end-4"
                      : "end-4 top-[7.4rem] [@media(max-height:500px)]:top-[4.4rem]"
                    : "bottom-5 left-5"
                }`}
                
              >
                <MiniMap lang={lang} showKey={!isTouch} size={isTouch ? (portrait ? 96 : 110) : 184} pose={pose} isOpen={isOpenRoom} steps={stepsLeft} target={() => targetRef.current} onOpen={() => setMapOpen(true)} />
              </div>
            )}
            {mapOpen && <FullMap lang={lang} pose={pose} isOpen={isOpenRoom} missionRoom={missionRoom} onClose={() => setMapOpen(false)} />}
            {missionsOpen && (
              <MissionsCard
                lang={lang}
                isOpen={isOpenRoom}
                active={activeMission?.id ?? null}
                done={saved.missionsDone}
                best={saved.bestTimes}
                remembered={saved.memories}
                met={saved.met}
                rushBest={saved.rushBest}
                onRush={rush}
                clubyHere={clubyAwake && saved.hatchSeen}
                onStart={startMission}
                onStop={() => {
                  stopMission();
                  setMissionsOpen(false);
                }}
                onClose={() => setMissionsOpen(false)}
              />
            )}
            {welcoming && (
              <WelcomeCard
                lang={lang}
                avatar={avatar}
                onAvatar={chooseAvatar}
                view={view}
                onView={chooseView}
                onStart={() => {
                  patch({ welcomed: true });
                  arrive(room ?? startRoom, true);
                }}
              />
            )}
            {card?.kind === "review" && (
              <GardenReview
                lang={lang}
                onClose={() => {
                  setCard(null);
                  garden.refresh();
                }}
              />
            )}
            {albumOpen && <WordAlbum lang={lang} met={saved.words} misheard={saved.misheard} onHeard={heard} onClose={() => setAlbumOpen(false)} />}
            {rushOpen && <RushCard lang={lang} best={saved.rushBest} onScore={rushed} onRight={() => currentRoom === "vocabulary-market" && api.current?.celebrate()} onClose={() => setRushOpen(false)} />}
            {gatherOpen && (
              <GatheringCard
                lang={lang}
                avatar={avatar}
                words={saved.words.length + saved.letters.length}
                people={chatsMet(saved.met) + ["friend", "minsu"].filter((w) => saved.met.includes(w)).length}
                memories={saved.memories.length}
                onTurn={(t) => api.current?.faceAt(t ? turnSpot(t) : { x: 1.2, z: -1.6 })}
                onRight={(t) => {
                  if (t.who !== "friend") cheer(t.who, 2200);
                  api.current?.celebrate();
                }}
                onEnd={() => patch({ gathered: true })}
                onClose={() => {
                  setGatherOpen(false);
                  api.current?.faceAt(null);
                }}
                onLearn={() => navigate("/dashboard")}
              />
            )}
            {card && card.kind !== "review" && (
              <InteractionCard
                lang={lang}
                kind={card.kind}
                eggStage={eggStage}
                memory={card.memory}
                memoryNumber={card.memory ? saved.memories.indexOf(card.memory) + 1 : 1}
                memoryAgain={card.again}
                notice={card.notice}
                quiz={card.quiz}
                chat={card.chat}
                chatMet={!!card.chat && saved.met.includes(chatMetKey(card.chat))}
                chatSecond={card.second}
                onChatDone={() => {
                  if (!card.chat) return;
                  const key = card.second ? chatAgainKey(card.chat) : chatMetKey(card.chat);
                  const cur = savedRef.current;
                  if (!cur.met.includes(key)) {
                    const met = [...cur.met, key];
                    patch({ met });
                    // A new friend is said once the card is put away (notes never sit under a card).
                    if (card.second) friendNote.current = { text: `${copy.chatUi.further} · ${CHATS[lang][card.chat].name}`, ko: chatNameKo(card.chat) };
                    else friendNote.current = { text: `${copy.chatUi.newFriend} · ${CHATS[lang][card.chat].name} · ${copy.chatUi.friends} ${chatsMet(met)}/${ALL_CHATS.length}`, ko: chatNameKo(card.chat) };
                  }
                  if (card.at) markStep(card.at);
                  if (card.npc) cheer(card.npc, 2200);
                  api.current?.celebrate();
                }}
                shop={card.shop}
                shopPick={card.shopPick}
                onRush={rush}
                onShopPick={pickShop}
                onShopPaid={() => {
                  if (card.at) markStep(card.at);
                  api.current?.celebrate();
                }}
                signedIn={access.signedIn}
                solved={saved.breadSign}
                onClose={() => {
                  const was = card.kind;
                  setCard(null);
                  if (was === "egg" && currentRoom === "courtyard") showWay();
                  if (friendNote.current) {
                    note(friendNote.current.text, friendNote.current.ko);
                    friendNote.current = null;
                  }
                }}
                onGo={(href) => navigate(href)}
                onWordSeen={learnWord}
                onWordRight={() => {
                  if (!savedRef.current.breadSign) complete("helpBaker", { breadSign: true });
                  cheer("m-keeper-1", 2200);
                  api.current?.celebrate();
                }}
                onQuizRight={() => {
                  if (card.at) markStep(card.at);
                  api.current?.celebrate();
                }}
              />
            )}
            {/* Room change: a short fade to ivory while the next room mounts. */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 z-[15] bg-ivory transition-opacity duration-300 ${fading ? "opacity-100" : "opacity-0"}`}
            />
          </WorldBoundary>
          <LoadingVeil lang={lang} visible={!ready} onExit={exit} />
        </>
      )}
    </main>
  );
};

export default WorldPage;
