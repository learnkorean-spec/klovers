import { isTouchFirst } from "./webgl";

/**
 * Quality tiers, chosen once. Phones and small machines skip real-time
 * shadows (the single biggest cost here) and the finish (systems/post.ts),
 * and render at a lower pixel ratio; strong phones get the still shadows;
 * everything else looks the same, so the world stays one world.
 */
export interface Quality {
  shadows: boolean;
  /**
   * Strong phones: the sun's shadows of the place itself (roofs, walls,
   * trees, benches) drawn once when a room opens and then kept, so they cost
   * a look-up and no redrawing. People keep their soft round shade.
   */
  stillShadows?: boolean;
  dpr: [number, number];
  /** The desktop finish: contact shade, sunbeams, glow (systems/post.ts). */
  post: boolean;
  /** Sun shadow map size (texels per side): sharper shadow edges on desktop. */
  shadowMap: number;
  /** Watch the frame rate and give back resolution, then extras, while it is too low. */
  adaptive?: boolean;
  /**
   * Largest texture side kept for the people (pixels). Their 2048² skin and
   * clothes maps cost ≈21 MB of graphics memory each once mipmapped — seven
   * of them ≈150 MB, half of a room's total on a phone (measured 25 Oct
   * 2026), where running out of memory reloads the page. 1024 on phones.
   */
  maxTexture: number;
  /** The same for their relief and shine maps (normal, roughness): 512 on phones. */
  maxDetail: number;
}

/** Checks only: ?post=0 turns the finish off, ?post=1 forces it on, ?post=ao shows the shade alone, ?post=beam the sunbeams. */
function postFlag(): boolean | null {
  if (typeof window === "undefined") return null;
  const v = new URLSearchParams(window.location.search).get("post");
  return v === "0" ? false : v === "1" || v === "ao" || v === "beam" ? true : null;
}

/** Checks only: ?still shows what a strong phone gets. */
function stillFlag(): boolean {
  return typeof window !== "undefined" && new URLSearchParams(window.location.search).has("still");
}

export function pickQuality(): Quality {
  // Checks only: ?hq forces the desktop tier (screenshots on slow machines).
  const forced = postFlag();
  if (typeof window !== "undefined" && new URLSearchParams(window.location.search).has("hq")) return { shadows: true, dpr: [1, 2], post: forced ?? true, shadowMap: 4096, maxTexture: 4096, maxDetail: 4096 };
  const nav = navigator as Navigator & { deviceMemory?: number };
  const touch = isTouchFirst();
  // iPhones and iPads report neither their memory nor (reliably) their
  // cores: read as "4 cores", every one of them was held at 1.25× and looked
  // soft. They start sharp and step down by themselves if they must.
  const apple = touch && /iPhone|iPad|Macintosh/.test(nav.userAgent);
  const small = !apple && ((nav.deviceMemory ?? 8) < 4 || (nav.hardwareConcurrency ?? 8) <= 4);
  // Strong enough for the sun's shadows: Android with 8 GB (the most a
  // browser will say) and eight cores; an iPhone of the 390-point screens
  // (12 and later) or an iPad.
  const side = typeof screen === "undefined" ? 0 : Math.min(screen.width, screen.height);
  const strong = touch && !small && (apple ? side >= 390 && side !== 414 : (nav.deviceMemory ?? 0) >= 8 && (nav.hardwareConcurrency ?? 0) >= 8);
  // Never more than about 2.6 million pixels on a touch screen (a tablet at 2× is twice that).
  const sharpest = typeof window === "undefined" ? 2 : Math.max(1.25, Math.min(2, Math.sqrt(2.6e6 / Math.max(1, window.innerWidth * window.innerHeight))));
  // Phones: sharp on their dense screens (up to 2×), but the world watches
  // its own frame rate and steps the resolution down if the phone can't
  // keep up (AdaptiveResolution in World.tsx). Small machines start low.
  if (strong || stillFlag()) return { shadows: true, stillShadows: true, dpr: [1, sharpest], post: forced ?? false, shadowMap: 2048, adaptive: !stillFlag(), maxTexture: 1024, maxDetail: 512 };
  if (touch || small) return { shadows: false, dpr: [1, small ? 1.25 : sharpest], post: forced ?? false, shadowMap: 1024, adaptive: true, maxTexture: 1024, maxDetail: 512 };
  // Desktop: render up to 2× on high-density screens (crisp text on the
  // signs, clean edges) and a finer sun shadow map.
  return { shadows: true, dpr: [1, 2], post: forced ?? true, shadowMap: 4096, adaptive: true, maxTexture: 4096, maxDetail: 4096 };
}
