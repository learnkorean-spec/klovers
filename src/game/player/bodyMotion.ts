import { useEffect, useMemo, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { AnimationMixer, Frustum, LoopOnce, LoopRepeat, Matrix4, Quaternion, Sphere, Vector3, type AnimationAction, type AnimationClip, type Bone, type Camera, type Group, type SkinnedMesh } from "three";
import type { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { pickQuality } from "../systems/quality";

/**
 * How a rigged person moves: the shared motions, blended, the head turning
 * to whoever comes near. The same for everyone, whatever body they wear:
 * Adam, Lina and the world's people (Person.tsx).
 */
export const PEOPLE = "/assets/world/people/";

/** Every person's file is meshopt-packed. */
export const extend = (loader: GLTFLoader) => {
  loader.setMeshoptDecoder(MeshoptDecoder);
};

export type Clip = "idle" | "walk" | "run" | "talk" | "wave" | "jump" | "sit" | "look";
export const CLIPS: Clip[] = ["idle", "walk", "run", "talk", "wave", "jump", "sit", "look"];
const ONCE = new Set<Clip>(["wave", "jump"]);

/** Motions that carry the body up and down; the others keep the hips where they are. */
export const KEEPS_HEIGHT = new Set<Clip>(["idle", "walk", "run", "talk", "sit", "look"]);
export const clipUrls = (female: boolean): string[] => CLIPS.map((n) => `${PEOPLE}anim-${n === "walk" ? (female ? "walk-f" : "walk-m") : n}.glb`);
export function named(clip: AnimationClip, name: Clip): AnimationClip {
  clip.name = name;
  return clip;
}

/** Hips travel is the world's job: keep only the up-and-down (or nothing). */
export function inPlace(clip: AnimationClip, keepHeight: boolean): AnimationClip {
  const c = clip.clone();
  c.tracks = c.tracks.filter((t) => keepHeight || !/Hips\.position$/.test(t.name));
  for (const t of c.tracks) {
    if (!/Hips\.position$/.test(t.name)) continue;
    const v = t.values;
    for (let i = 0; i < v.length; i += 3) {
      v[i] = v[0];
      v[i + 2] = v[2];
    }
  }
  return c;
}

export interface BodyControl {
  /** The looping motion to show now. */
  clip: Clip;
  /** A one-off to play once (cleared by the body when it starts). */
  once: Clip | null;
  /** Playback speed for walk / run (feet keep pace with the ground). */
  rate: number;
  /** Saying a line now: the lips move (people in a conversation set this). */
  speaking?: boolean;
}

/** Where a person may look: someone's position (the learner), or nobody. */
export type LookTarget = MutableRefObject<{ position: { x: number; y: number; z: number } }> | undefined;

const UP = new Vector3(0, 1, 0);
const _fwd = new Vector3();
const _pos = new Vector3();
const _q = new Quaternion();
const _qw = new Quaternion();
const _qp = new Quaternion();

/**
 * Turn the head (and a little of the neck) toward `target` after the
 * motion has posed the body: people notice the learner walking past, follow
 * them with their eyes while near, then look back to what they were doing.
 */
function lookToward(bone: Bone, yaw: number, pitch: number) {
  if (!bone.parent) return;
  bone.getWorldQuaternion(_qw);
  _q.setFromAxisAngle(UP, yaw);
  _qw.premultiply(_q);
  if (pitch) {
    // Nod about the bone's own sideways axis (its local x).
    _q.setFromAxisAngle(new Vector3(1, 0, 0), pitch);
    _qw.multiply(_q);
  }
  bone.parent.getWorldQuaternion(_qp).invert();
  bone.quaternion.copy(_qp.multiply(_qw));
}

/** Shared per frame: the camera's view, to tell who is on screen. */
const _frustum = new Frustum();
const _vp = new Matrix4();
const _sphere = new Sphere();
const _at = new Vector3();
/** The frame the view above was taken for (the clock's time: the same for every person in one frame). */
let frustumFrame = -1;
/** Room around a person still counted as on screen: with shadows, theirs reaches in from beyond the edge. */
const VIEW_MARGIN = typeof window !== "undefined" && pickQuality().shadows ? 4 : 1.6;

function onScreen(camera: Camera, frame: number, at: Vector3): boolean {
  if (frame !== frustumFrame) {
    frustumFrame = frame;
    _vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    _frustum.setFromProjectionMatrix(_vp);
  }
  _sphere.center.set(at.x, at.y + 0.9, at.z);
  _sphere.radius = VIEW_MARGIN;
  return _frustum.intersectsSphere(_sphere);
}

/**
 * How far the lips are from rest at this moment of a line, −1…1: syllables
 * at about five a second, uneven like speech (two rates beating), never a
 * steady pulse.
 */
export function lipBeat(t: number): number {
  return Math.sin(t * 31) * 0.6 + Math.sin(t * 19.3 + 1.1) * 0.4;
}

/** What a kind of body adds of its own. */
export interface BodyExtra {
  /** Their own pace when standing or talking, and where in the motion they begin (0…1). */
  manner?: { pace: number; start: number };
  /** Too far away for every frame to matter: posed every other one. */
  rest?: (at: Vector3, camera: Camera) => boolean;
  /** Lips, eyes, lids: after the motion has posed the body (d: seconds since the last frame, t: seconds in all). */
  face?: (c: BodyControl, d: number, t: number) => void;
}

export function useBodyMotion(root: Group, clips: AnimationClip[], control: MutableRefObject<BodyControl>, look: LookTarget, extra: BodyExtra) {
  const { mixer, actions } = useMemo(() => {
    const mx = new AnimationMixer(root);
    const acts = {} as Record<Clip, AnimationAction>;
    CLIPS.forEach((n, i) => {
      const a = mx.clipAction(clips[i]);
      if (ONCE.has(n)) {
        a.setLoop(LoopOnce, 1);
        a.clampWhenFinished = false;
      } else a.setLoop(LoopRepeat, Infinity);
      if (extra.manner && (n === "idle" || n === "talk" || n === "look")) a.timeScale = extra.manner.pace;
      acts[n] = a;
    });
    return { mixer: mx, actions: acts };
  }, [root, clips, extra.manner]);

  // Leaving a room frees this person's GPU state. Each clone has skeletons
  // of its own, and every skeleton uploads a bone texture; <primitive> is
  // never disposed by React Three Fiber, so these piled up visit after visit
  // (≈30 small float textures per room on a phone, measured 25 Oct 2026).
  useEffect(
    () => () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(root);
      const seen = new Set<unknown>();
      root.traverse((o) => {
        const sk = (o as SkinnedMesh).skeleton;
        if ((o as SkinnedMesh).isSkinnedMesh && sk && !seen.has(sk)) {
          seen.add(sk);
          sk.dispose();
        }
      });
    },
    [mixer, root],
  );

  // Tied to `root` (not a one-time []): when `model` changes at runtime
  // (World2's Adam/Lina swap) `root`/`mixer`/`actions` are rebuilt for the
  // new body, but a `st` surviving from the old one would still say
  // `base === c.clip` ("idle" === "idle") and skip ever calling .play() on
  // the new mixer's actions — the new skeleton would sit in its raw bind
  // pose (a T-pose) forever, since nothing had started a clip on it. A
  // fresh `st` per `root` forces that first .play() every time the body
  // underneath changes.
  const st = useMemo(() => ({ base: null as Clip | null, once: null as Clip | null, onceEnd: 0, t: 0, yaw: 0, pitch: 0, pending: 0, odd: false }), [root]);
  const bones = useMemo(() => {
    let head: Bone | null = null;
    let neck: Bone | null = null;
    root.traverse((o) => {
      if (!(o as Bone).isBone) return;
      if (/Head$/.test(o.name)) head = o as Bone;
      else if (/Neck$/.test(o.name)) neck = o as Bone;
    });
    return { head: head as Bone | null, neck: neck as Bone | null };
  }, [root]);

  useEffect(
    () => () => {
      mixer.stopAllAction();
    },
    [mixer],
  );

  useFrame(({ camera, clock }, dt) => {
    const c = control.current;
    const d = Math.min(dt, 0.1);
    st.t += d;
    // A one-off: fade it in over the loop, then hand back.
    if (c.once) {
      const a = actions[c.once];
      a.reset().setEffectiveWeight(1).fadeIn(0.15).play();
      if (st.base) actions[st.base].fadeOut(0.15);
      st.once = c.once;
      st.onceEnd = st.t + a.getClip().duration - 0.25;
      c.once = null;
    }
    if (st.once && st.t >= st.onceEnd) {
      actions[st.once].fadeOut(0.25);
      st.once = null;
      if (st.base) actions[st.base].reset().fadeIn(0.25).play();
    }
    if (!st.once && st.base !== c.clip) {
      const to = actions[c.clip];
      to.reset().setEffectiveWeight(1).fadeIn(st.base ? 0.3 : 0).play();
      if (extra.manner && ONCE.has(c.clip) === false) to.time = extra.manner.start * to.getClip().duration;
      if (st.base) actions[st.base].fadeOut(0.3);
      st.base = c.clip;
    } else if (st.once) st.base = c.clip;
    actions.walk.timeScale = c.clip === "walk" ? c.rate : 1;
    actions.run.timeScale = c.clip === "run" ? c.rate : 1;
    // Posing a skeleton is the people's main cost on the processor. Nobody
    // sees a pose off screen: it waits there. Far off (a few dozen pixels
    // tall), every other frame is plenty.
    st.pending = Math.min(st.pending + d, 0.1);
    if (!onScreen(camera, clock.elapsedTime, root.getWorldPosition(_at))) return;
    st.odd = !st.odd;
    if (st.odd && extra.rest?.(_at, camera)) return;
    mixer.update(st.pending);
    st.pending = 0;
    extra.face?.(c, d, st.t);

    // Look at the learner when they are near and in front; otherwise back.
    const { head, neck } = bones;
    if (!head || !look) return;
    let yaw = 0;
    let pitch = 0;
    const tgt = look.current.position;
    root.updateWorldMatrix(true, false);
    head.getWorldPosition(_pos);
    const dx = tgt.x - _pos.x;
    const dz = tgt.z - _pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 5 && dist > 0.35 && !st.once) {
      root.getWorldDirection(_fwd);
      const facing = Math.atan2(_fwd.x, _fwd.z);
      let delta = Math.atan2(dx, dz) - facing;
      delta = Math.atan2(Math.sin(delta), Math.cos(delta));
      // Only what is in front: nobody turns their head right round.
      if (Math.abs(delta) < 1.9) {
        yaw = Math.max(-1.05, Math.min(1.05, delta));
        // Eyes at about 1.55 m: a small nod up or down toward them.
        pitch = Math.max(-0.35, Math.min(0.3, -Math.atan2((tgt.y ?? 0) + 1.55 - _pos.y, dist)));
      }
    }
    const k = 1 - Math.exp(-d * 4);
    st.yaw += (yaw - st.yaw) * k;
    st.pitch += (pitch - st.pitch) * k;
    if (Math.abs(st.yaw) < 0.002 && Math.abs(st.pitch) < 0.002) return;
    if (neck) lookToward(neck, st.yaw * 0.4, st.pitch * 0.3);
    lookToward(head, st.yaw * 0.6, st.pitch * 0.7);
  });
}
