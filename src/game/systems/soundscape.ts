/**
 * The sound of each place, made in the browser (Web Audio): no files to
 * download. Quiet by design, under the recorded voices: a bed of filtered
 * noise (wind, a room, a street), a few small events now and then (birds,
 * cups, water), footsteps, and two short chimes.
 */
import type { RoomId } from "../config/rooms";

export type Event = "bird" | "cup" | "drip" | "horn" | "chime" | "cricket";

export interface Scene {
  /** The bed: low-pass cut-off (Hz) and level of the noise. */
  cutoff: number;
  level: number;
  /** A second, narrow band for voices far off (market, café); 0: none. */
  murmur: number;
  /** What happens now and then, and how often (mean seconds between). */
  events: { kind: Event; every: number }[];
  /** Footsteps sound on wood (indoors) or stone. */
  floor: "stone" | "wood" | "grass";
}

const OUTDOORS: Scene = { cutoff: 520, level: 0.05, murmur: 0, events: [{ kind: "bird", every: 4 }], floor: "stone" };

export const SCENES: Record<RoomId, Scene> = {
  courtyard: { ...OUTDOORS, events: [{ kind: "bird", every: 3.5 }, { kind: "chime", every: 14 }] },
  "hangul-village": OUTDOORS,
  hub: { ...OUTDOORS, murmur: 0.008 },
  "klovers-house": { cutoff: 260, level: 0.035, murmur: 0.01, events: [], floor: "wood" },
  "vocabulary-market": { cutoff: 700, level: 0.04, murmur: 0.03, events: [{ kind: "bird", every: 9 }, { kind: "cup", every: 7 }], floor: "stone" },
  "conversation-cafe": { cutoff: 240, level: 0.03, murmur: 0.022, events: [{ kind: "cup", every: 3.5 }], floor: "wood" },
  "culture-street": { ...OUTDOORS, murmur: 0.012, events: [{ kind: "bird", every: 6 }, { kind: "chime", every: 9 }] },
  "seoul-journey": { cutoff: 340, level: 0.06, murmur: 0.012, events: [{ kind: "horn", every: 16 }, { kind: "bird", every: 12 }], floor: "stone" },
  "seoul-market": { cutoff: 600, level: 0.045, murmur: 0.034, events: [{ kind: "cup", every: 6 }], floor: "stone" },
  "seoul-namsan": { cutoff: 800, level: 0.07, murmur: 0, events: [{ kind: "cricket", every: 2.5 }], floor: "stone" },
  "memory-garden": { cutoff: 420, level: 0.04, murmur: 0, events: [{ kind: "bird", every: 4 }, { kind: "drip", every: 1.6 }], floor: "grass" },
};

/** Two seconds of soft (brown-leaning) noise, looped by the beds. */
export function noiseBuffer(ctx: BaseAudioContext, random: () => number = Math.random): AudioBuffer {
  const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < d.length; i++) {
    last = (last + 0.04 * (random() * 2 - 1)) / 1.02;
    d[i] = last * 6;
  }
  return buf;
}

/** One short tone with a soft start and end. */
function tone(ctx: BaseAudioContext, out: AudioNode, at: number, from: number, to: number, seconds: number, level: number, type: OscillatorType = "sine") {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, at);
  o.frequency.exponentialRampToValueAtTime(to, at + seconds);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(level, at + Math.min(0.02, seconds / 4));
  g.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
  o.connect(g).connect(out);
  o.start(at);
  o.stop(at + seconds + 0.02);
}

/** A burst of filtered noise: a footstep. */
export function step(ctx: BaseAudioContext, out: AudioNode, noise: AudioBuffer, floor: Scene["floor"], at: number, random: () => number = Math.random) {
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const f = ctx.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = (floor === "wood" ? 380 : floor === "grass" ? 2400 : 1200) * (0.85 + random() * 0.3);
  f.Q.value = floor === "wood" ? 2 : 0.9;
  const g = ctx.createGain();
  g.gain.setValueAtTime(floor === "grass" ? 0.11 : 0.2, at);
  g.gain.exponentialRampToValueAtTime(0.0001, at + 0.09);
  src.connect(f).connect(g).connect(out);
  src.start(at, random() * 1.8, 0.1);
}

export function playEvent(ctx: BaseAudioContext, out: AudioNode, kind: Event, at: number, random: () => number = Math.random) {
  const r = (a: number, b: number) => a + random() * (b - a);
  if (kind === "bird") {
    const base = r(2400, 3600);
    const n = 2 + Math.floor(random() * 3);
    for (let i = 0; i < n; i++) tone(ctx, out, at + i * 0.13, base * r(0.95, 1.1), base * r(1.15, 1.4), 0.08, 0.025);
  } else if (kind === "cup") {
    const base = r(2100, 2700);
    tone(ctx, out, at, base, base * 0.99, 0.18, 0.02);
    tone(ctx, out, at, base * 2.4, base * 2.38, 0.09, 0.008);
  } else if (kind === "drip") {
    const base = r(700, 1300);
    tone(ctx, out, at, base, base * 1.9, 0.07, 0.03);
  } else if (kind === "horn") {
    tone(ctx, out, at, 392, 390, 0.35, 0.012, "triangle");
    tone(ctx, out, at, 494, 492, 0.35, 0.01, "triangle");
  } else if (kind === "cricket") {
    for (let i = 0; i < 6; i++) tone(ctx, out, at + i * 0.06, 4300, 4300, 0.035, 0.008);
  } else {
    // A wind chime under an eave: three soft notes.
    [1318, 1568, 1976].forEach((n, i) => tone(ctx, out, at + i * r(0.18, 0.4), n, n * 0.995, 1.4, 0.014));
  }
}

/** The two small rewards: a word met, and something finished. */
export function reward(ctx: BaseAudioContext, out: AudioNode, kind: "word" | "done", at: number) {
  const notes = kind === "word" ? [784, 1175] : [523, 659, 784, 1047];
  notes.forEach((n, i) => tone(ctx, out, at + i * 0.09, n, n, kind === "word" ? 0.22 : 0.45, 0.07, "triangle"));
}

/** The running sound of the world: one per page. */
export class Soundscape {
  private ctx: AudioContext;
  private master: GainNode;
  private bed: GainNode;
  private low: BiquadFilterNode;
  private murmur: GainNode;
  private noise: AudioBuffer;
  private scene: Scene = SCENES.courtyard;
  private muted = false;

  constructor(ctx: AudioContext) {
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.connect(ctx.destination);
    this.noise = noiseBuffer(ctx);
    this.low = ctx.createBiquadFilter();
    this.low.type = "lowpass";
    this.bed = ctx.createGain();
    this.murmur = ctx.createGain();
    const band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 480;
    band.Q.value = 1.4;
    // The murmur swells and falls, like talk across a room.
    const swell = ctx.createOscillator();
    const depth = ctx.createGain();
    swell.frequency.value = 0.7;
    depth.gain.value = 140;
    swell.connect(depth).connect(band.frequency);
    swell.start();
    for (const [filter, gain] of [[this.low, this.bed], [band, this.murmur]] as const) {
      const src = ctx.createBufferSource();
      src.buffer = this.noise;
      src.loop = true;
      src.connect(filter).connect(gain).connect(this.master);
      src.start(0, Math.random() * 1.5);
    }
    this.setRoom("courtyard");
  }

  setRoom(room: RoomId): void {
    this.scene = SCENES[room];
    const t = this.ctx.currentTime;
    this.low.frequency.setTargetAtTime(this.scene.cutoff, t, 0.5);
    this.bed.gain.setTargetAtTime(this.scene.level, t, 0.5);
    this.murmur.gain.setTargetAtTime(this.scene.murmur, t, 0.5);
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) void this.ctx.suspend();
    else void this.ctx.resume();
  }

  /** Call often: plays this place's small events, `dt` seconds after the last call. */
  tick(dt: number): void {
    if (this.muted) return;
    for (const e of this.scene.events) if (Math.random() < dt / e.every) playEvent(this.ctx, this.master, e.kind, this.ctx.currentTime + Math.random() * 0.2);
  }

  footstep(): void {
    if (!this.muted) step(this.ctx, this.master, this.noise, this.scene.floor, this.ctx.currentTime);
  }

  reward(kind: "word" | "done"): void {
    if (!this.muted) reward(this.ctx, this.master, kind, this.ctx.currentTime);
  }

  /** The page is hidden or shown again. */
  setHidden(hidden: boolean): void {
    if (this.muted) return;
    if (hidden) void this.ctx.suspend();
    else void this.ctx.resume();
  }

  close(): void {
    void this.ctx.close();
  }
}
