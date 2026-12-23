import { useEffect } from "react";
import { useLoader } from "@react-three/fiber";
import { ClampToEdgeWrapping, SRGBColorSpace, Texture, type BufferGeometry, type Material, type Mesh, type MeshStandardMaterial } from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { isTouchFirst } from "../systems/webgl";

/**
 * The people's pictures, kept small in memory. There are 25 heads and 26
 * outfits: held at full size all at once they would be over a gigabyte, and
 * a phone that runs out reloads the page. So:
 *
 * – everyone arrives in a light copy (512² a head on phones, 1024² on computers);
 * – whoever stands close to the camera, a few people at most, gets a finer
 *   picture for as long as they stay close;
 * – leaving a place lets go of everyone who is not in the next one.
 */
const TOUCH = isTouchFirst();
/** The size everyone wears, and the size close up. */
export const LIGHT = TOUCH ? "s" : "m";
const FINE = TOUCH ? "m" : "l";
/** Close: metres from the camera; how many at once, the learner's own body not counted. */
const CLOSE = TOUCH ? 3.2 : 4.5;
const MOST = TOUCH ? 2 : 4;

/* ── Files: let go once nobody wears them ── */

const wearers = new Map<string, number>();

function drop(g: GLTF) {
  g.scene.traverse((o) => {
    const m = o as Mesh;
    if (!m.isMesh) return;
    (m.geometry as BufferGeometry).dispose();
    const mat = m.material as MeshStandardMaterial;
    for (const t of [mat.map, mat.normalMap]) {
      t?.dispose();
      (t?.image as ImageBitmap | undefined)?.close?.();
    }
    (mat as Material).dispose();
  });
}

/** Holds these files while the person is there; a moment after the last wearer leaves, they are freed. */
export function useWorn(files: readonly { url: string; gltf: GLTF }[]) {
  const key = files.map((f) => f.url).join("|");
  useEffect(() => {
    const held = files.map((f) => ({ ...f }));
    for (const f of held) wearers.set(f.url, (wearers.get(f.url) ?? 0) + 1);
    return () => {
      for (const f of held) wearers.set(f.url, (wearers.get(f.url) ?? 1) - 1);
      // The next place's people are mounted first: a file they share stays.
      window.setTimeout(() => {
        for (const f of held) {
          if ((wearers.get(f.url) ?? 0) > 0) continue;
          wearers.delete(f.url);
          useLoader.clear(GLTFLoader, f.url);
          drop(f.gltf);
        }
      }, 4000);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}

/* ── Fine pictures, for whoever is close ── */

interface Fine {
  users: number;
  texture: Texture | null;
  waiting: ((t: Texture) => void)[];
}
const fine = new Map<string, Fine>();

async function fetchPicture(url: string, like: Texture): Promise<Texture> {
  const blob = await (await fetch(url)).blob();
  // As the glTF loader does: the alpha says what each spot is, it must not darken it.
  const image = await createImageBitmap(blob, { premultiplyAlpha: "none", colorSpaceConversion: "none" });
  const t = new Texture(image);
  t.flipY = false;
  t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = ClampToEdgeWrapping;
  t.anisotropy = like.anisotropy;
  t.needsUpdate = true;
  return t;
}

function borrow(url: string, like: Texture, wear: (t: Texture) => void): () => void {
  let f = fine.get(url);
  if (!f) {
    const made: Fine = { users: 0, texture: null, waiting: [] };
    fine.set(url, (f = made));
    fetchPicture(url, like).then(
      (t) => {
        if (fine.get(url) !== made) return t.dispose();
        made.texture = t;
        for (const w of made.waiting.splice(0)) w(t);
      },
      // No network just now: the light picture stays, and the next time close tries again.
      () => fine.delete(url),
    );
  }
  const mine = f;
  mine.users++;
  let live = true;
  const take = (t: Texture) => live && wear(t);
  if (mine.texture) take(mine.texture);
  else mine.waiting.push(take);
  return () => {
    if (!live) return;
    live = false;
    mine.users--;
    window.setTimeout(() => {
      if (mine.users > 0 || fine.get(url) !== mine) return;
      fine.delete(url);
      mine.texture?.dispose();
      (mine.texture?.image as ImageBitmap | undefined)?.close?.();
    }, 3000);
  };
}

export interface CloseUp {
  /** Called now and then with how far the camera is. */
  at: (distance: number) => void;
  end: () => void;
}
interface Holder {
  distance: number;
  release: () => void;
}
const holders: Holder[] = [];

/**
 * One person's claim to finer pictures. `own`: the learner's body, always
 * in the middle of the screen, always fine.
 */
export function closeUp(parts: { material: MeshStandardMaterial; url: string }[], own: boolean): CloseUp {
  let me: Holder | null = null;
  const release = () => {
    if (!me) return;
    const i = holders.indexOf(me);
    if (i >= 0) holders.splice(i, 1);
    me.release();
    me = null;
  };
  const claim = (distance: number) => {
    const undo = parts.map(({ material, url }) => {
      const light = material.map!;
      const back = borrow(`${url}.${FINE}.webp`, light, (t) => (material.map = t));
      return () => {
        material.map = light;
        back();
      };
    });
    me = { distance, release: () => undo.forEach((u) => u()) };
    if (!own) holders.push(me);
  };
  return {
    at(distance) {
      if (me) {
        me.distance = distance;
        if (!own && distance > CLOSE + 1.5) release();
        return;
      }
      if (!own && distance > CLOSE) return;
      if (!own && holders.length >= MOST) {
        // Full: only the furthest of them gives way, and only to someone clearly nearer.
        const far = holders.reduce((a, b) => (b.distance > a.distance ? b : a));
        if (far.distance < distance + 0.8) return;
        far.distance = Infinity;
        holders.splice(holders.indexOf(far), 1);
        far.release();
      }
      claim(distance);
    },
    end: release,
  };
}
