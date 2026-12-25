import { existsSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ALL_CHATS, CHATS, chatClip, chatClips } from "../../config/chats";
import { MEMORY_ORDER } from "../../config/memories";

const DIR = "public/assets/world/voice/";

/**
 * The newFriends mission's fourth turn with each of the seven market friends
 * (added 25 Dec 2026, round 4 of the 900-push): real new dialogue, not yet
 * sent through OpenAI TTS (world-voice's recording step costs money, and
 * that round's rule was no spending). Until Re OKs recording them, these
 * lines use `speakFriend`'s existing, intentional fallback — the browser's
 * own Korean voice (InteractionCard.tsx) — the same path any line without a
 * file already takes. Remove an id here once its clips are recorded.
 */
const PENDING_VOICE = new Set([
  "chat/jihoon-3.mp3",
  "chat/jihoon-3-r0.mp3",
  "chat/park-3.mp3",
  "chat/kim-3.mp3",
  "chat/kim-3-r0.mp3",
  "chat/yuna-3.mp3",
  "chat/yuna-3-r0.mp3",
  "chat/seoyeon-3.mp3",
  "chat/seoyeon-3-r0.mp3",
  "chat/taeyang-3.mp3",
  "chat/taeyang-3-r0.mp3",
  "chat/hana-3.mp3",
  "chat/hana-3-r0.mp3",
  // The cafe mission's own fourth turn with Junho (round 5, 25 Dec 2026):
  // same reason, same fallback, same thing to remove once recorded.
  "chat/cafe-3.mp3",
  "chat/cafe-3-r0.mp3",
  // The neighbour's (Mrs. Yoon's) own fourth turn, reused by both hello and
  // consonants (round 7, 25 Dec 2026): same reason, same fallback.
  "chat/neighbour-3.mp3",
  "chat/neighbour-3-r0.mp3",
  // The sign painter's own fourth turn, reused by both consonants and vowels
  // (round 8, 25 Dec 2026): same reason, same fallback. No right-answer
  // reply this time (a reading turn, same as his other three), so no -r0.
  "chat/painter-3.mp3",
  // Grandpa Baek the gardener's own fourth turn (round 9, 25 Dec 2026): same
  // reason, same fallback. Added at the END of his turns (turn index 3),
  // after the existing goodbye turn, not in the middle — chatClip() keys a
  // recorded file to a turn's array position, so inserting a new turn
  // between two already-recorded ones would silently misalign every
  // recording after it with the wrong turn's text.
  "chat/gardener-3.mp3",
  "chat/gardener-3-r0.mp3",
]);

/** Every line a person says has its recording, and no recording is left over. */
describe("recorded voices of the conversations", () => {
  it("has a file for every line, answer and goodbye", () => {
    for (const id of ALL_CHATS)
      for (const clip of chatClips(id)) if (!PENDING_VOICE.has(clip)) expect(existsSync(DIR + clip), clip).toBe(true);
  });

  it("finds the same file in English and in Arabic", () => {
    for (const id of ALL_CHATS) {
      const ar = CHATS.ar[id];
      for (const t of ar.turns) expect(chatClip(id, t.ko), `${id}: ${t.ko}`).toBeDefined();
      expect(chatClip(id, ar.closing.ko)).toBeDefined();
    }
  });

  it("has a file for each of Cluby's words", () => {
    for (const m of MEMORY_ORDER) expect(existsSync(`${DIR}chat/memory-${m}.mp3`), m).toBe(true);
  });

  it("ships no file that nobody says", () => {
    const used = new Set([...ALL_CHATS.flatMap((id) => chatClips(id)), ...MEMORY_ORDER.map((m) => `chat/memory-${m}.mp3`)]);
    for (const f of readdirSync(DIR + "chat")) expect(used.has(`chat/${f}`), f).toBe(true);
  });
});
