import { isSpeaking } from "../systems/reactions";
import { useEffect, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import type { PlayerState } from "../systems/state";
import type { AvatarId } from "./characters";
import { LEARNERS } from "../npc/looks";
import type { BodyControl } from "./bodyMotion";
import Person from "./Person";
import { learnerShown } from "../systems/arrival";

/**
 * The learners as real, rigged people, dressed to the canon (npc/looks.ts,
 * LEARNERS). Standing, walking and running blend by speed; a hop plays the
 * jump; the other learner waves when the player arrives, then talks while near.
 */
export default function RealAvatar({
  player,
  avatar,
  greet,
}: {
  player: MutableRefObject<PlayerState>;
  avatar: AvatarId;
  /** Someone to greet: wave when they arrive, then talk while they stay near. */
  greet?: MutableRefObject<PlayerState>;
}) {
  // Mounted only once the body has loaded (it suspends until then).
  useEffect(() => {
    if (!greet) learnerShown();
  }, [greet]);
  const control = useRef<BodyControl>({ clip: "idle", once: null, rate: 1 });
  const s = useRef({ greeted: false, wasAir: false });

  useFrame(() => {
    const p = player.current;
    const c = control.current;
    const speed = Math.hypot(p.velocity.x, p.velocity.z);
    let clip: BodyControl["clip"] = p.animation === "run" ? "run" : p.animation === "walk" ? "walk" : "idle";
    if (greet && clip === "idle") {
      const g = greet.current.position;
      const d = Math.hypot(g.x - p.position.x, g.z - p.position.z);
      if (d < 2.6 && !s.current.greeted) {
        s.current.greeted = true;
        c.once = "wave";
      } else if (d > 4) s.current.greeted = false;
      if (d < 2.6) clip = "talk";
    }
    const air = p.position.y > 0.02;
    if (air && !s.current.wasAir) c.once = "jump";
    s.current.wasAir = air;
    // Saying their line: the lips keep time with it.
    c.speaking = !!greet && isSpeaking("friend", performance.now());
    c.clip = c.speaking && clip === "idle" ? "talk" : clip;
    c.rate = clip === "walk" ? Math.min(1.5, Math.max(0.6, speed / 1.5)) : clip === "run" ? Math.min(1.3, Math.max(0.8, speed / 5.5)) : 1;
  });

  return (
    <group scale={LEARNERS[avatar].scale}>
      <Person look={LEARNERS[avatar]} control={control} watch={greet} own={!greet} />
    </group>
  );
}
