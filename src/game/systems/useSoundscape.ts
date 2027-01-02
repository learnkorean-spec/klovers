import { useCallback, useEffect, useRef, useState } from "react";
import type { RoomId } from "../config/rooms";
import { Soundscape } from "./soundscape";
import { SOUND_KEY, stopVoice } from "./voice";

const KEY = SOUND_KEY;
/** Metres between two footsteps. */
const STRIDE = 0.72;

/**
 * Starts the world's sound on the first tap or key (browsers allow sound only
 * from one), follows the room and the learner's feet, and remembers "off".
 */
export function useSoundscape(room: RoomId, pose: () => { x: number; z: number } | null) {
  const sound = useRef<Soundscape | null>(null);
  const [on, setOn] = useState(() => {
    try {
      return localStorage.getItem(KEY) !== "off";
    } catch {
      return true;
    }
  });
  const onRef = useRef(on);
  onRef.current = on;
  const roomRef = useRef(room);
  roomRef.current = room;

  const start = useCallback(() => {
    if (sound.current || !onRef.current || typeof AudioContext === "undefined") return;
    sound.current = new Soundscape(new AudioContext());
    sound.current.setRoom(roomRef.current);
  }, []);

  useEffect(() => {
    window.addEventListener("pointerdown", start);
    window.addEventListener("keydown", start);
    const hidden = () => sound.current?.setHidden(document.hidden);
    document.addEventListener("visibilitychange", hidden);
    let last: { x: number; z: number } | null = null;
    let walked = 0;
    const timer = window.setInterval(() => {
      const s = sound.current;
      if (!s || document.hidden) return;
      s.tick(0.1);
      const p = pose();
      if (p && last) {
        const d = Math.hypot(p.x - last.x, p.z - last.z);
        // A jump (a new room) is not walking.
        if (d < 1) walked += d;
        if (walked >= STRIDE) {
          walked = 0;
          s.footstep();
        }
      }
      last = p;
    }, 100);
    return () => {
      window.removeEventListener("pointerdown", start);
      window.removeEventListener("keydown", start);
      document.removeEventListener("visibilitychange", hidden);
      window.clearInterval(timer);
      sound.current?.close();
      sound.current = null;
    };
  }, [start, pose]);

  useEffect(() => sound.current?.setRoom(room), [room]);

  const toggle = useCallback(() => {
    const next = !onRef.current;
    onRef.current = next;
    setOn(next);
    try {
      localStorage.setItem(KEY, next ? "on" : "off");
    } catch {
      /* private mode: this visit only */
    }
    if (next) start();
    else {
      stopVoice(); // a line already being said stops at once
      try {
        window.speechSynthesis?.cancel();
      } catch {
        /* no browser voice here */
      }
    }
    sound.current?.setMuted(!next);
  }, [start]);

  const reward = useCallback((kind: "word" | "done") => sound.current?.reward(kind), []);
  return { on, toggle, reward };
}
