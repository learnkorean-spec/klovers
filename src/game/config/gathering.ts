import { inWorldLanguage } from "./worldText";
import type { AvatarId } from "../player/characters";
import type { VoiceLine } from "../systems/voice";
import { CHAPTERS, chapterDone } from "./chapters";
import type { WorldLang } from "./copy";
import { MEMORY_OF } from "./memories";
import { FRIEND_SPOT, NPCS, type NpcPlacement } from "./npcs";
import type { RoomId } from "./rooms";

/**
 * The gathering: how the road ends (canon longTermStory.gathering; Re,
 * 23 Dec 2026). The people met along it come to the courtyard where the egg
 * was found. Each says the line the learner first heard from them, and this
 * time the learner answers.
 *
 * The six canon questions:
 * 1 what is learned: answering, in one breath, what was only listened to;
 * 2 why now: every chapter is finished, and the courtyard's own memory is back;
 * 3 whose moment: the other learner calls it, the Korean cast owns the lines;
 * 4 which world: the courtyard, where the road began;
 * 5 what real data: Cluby has hatched and every place is open, which only the
 *   learner's real course level does (the last is Level 6);
 * 6 what changes: they stay in the courtyard, and a first clover grows by the
 *   shell.
 *
 * It ends the road, not the mystery: nothing is said about the green light
 * except that it is still out there.
 */
export function gatheringReady(o: { clubyHere: boolean; done: readonly string[]; isOpen: (r: RoomId) => boolean }): boolean {
  return o.clubyHere && CHAPTERS.every((c) => o.isOpen(c.room) && chapterDone(c, o.done));
}
/** The courtyard's own memory returns first, if it has not yet: it is the one a learner may have walked past. */
export const mayBegin = (memories: readonly string[]): boolean => memories.includes(MEMORY_OF.egg);

/** Where the learner stands: on the path, between the village gate and the egg. */
export const GATHER_SPOT = { x: 0, z: -5.3 };

const from = (id: string, x: number, z: number, phase: number): NpcPlacement => {
  const n = NPCS.find((p) => p.id === id)!;
  return { ...n, room: "courtyard", pose: "stand", path: undefined, x, z, yaw: Math.atan2(GATHER_SPOT.x - x, GATHER_SPOT.z - z), phase };
};

/** The same people as along the road (same ids: same faces, same voices), standing in a half circle. */
export const GUESTS: NpcPlacement[] = [
  from("v-minsu", -1.55, -3.2, 0.2),
  from("k-table-1", 1.45, -3.1, 1.3),
  from("h-talk-2", 2.75, -4.35, 2.1),
  from("c-seller", -2.9, -4.4, 0.8),
  from("s-owner", 4.0, -5.4, 1.7),
];

export interface GatherTurn {
  /** Who speaks: an npc id, or "friend" (the other learner). */
  who: string;
  voice: VoiceLine;
  man: boolean;
  ko: string;
  gloss: string;
  /** What to do, said to the learner. */
  ask: string;
  replies: { ko: string; right: boolean; feedback: string }[];
}

export const turnSpot = (t: GatherTurn): { x: number; z: number } => (t.who === "friend" ? FRIEND_SPOT : GUESTS.find((g) => g.id === t.who)!);

type Line = Pick<GatherTurn, "who" | "voice" | "man" | "ko">;
const LINES: Line[] = [
  { who: "v-minsu", voice: "minsu", man: true, ko: "안녕하세요! 저는 민수예요. 반가워요!" },
  { who: "k-table-1", voice: "cafeA", man: true, ko: "커피 좋아해요?" },
  { who: "h-talk-2", voice: "hubFriend", man: true, ko: "어디 가요?" },
  { who: "c-seller", voice: "twoHands", man: true, ko: "여기 있습니다." },
  { who: "s-owner", voice: "owner", man: false, ko: "또 오세요!" },
  { who: "friend", voice: "friendNamsan", man: true, ko: "드디어 왔다!" },
];

type Words = Omit<GatherTurn, keyof Line>;
const EN: Words[] = [
  {
    gloss: "Hello! I'm Minsu. Nice to meet you!",
    ask: "The first person you met. Tell him it is mutual.",
    replies: [
      { ko: "안녕히 가세요!", right: false, feedback: "That is goodbye, to someone leaving. He is happy to see you: 저도 반가워요!" },
      { ko: "저도 반가워요!", right: true, feedback: "저도 = me too. Nice to meet you too!" },
      { ko: "저는 민수예요!", right: false, feedback: "That says you are Minsu. To return it: 저도 반가워요!" },
    ],
  },
  {
    gloss: "Do you like coffee?",
    ask: "Say that you do.",
    replies: [
      { ko: "네, 좋아해요!", right: true, feedback: "좋아해요 = I like it. His question, turned into your answer." },
      { ko: "아니요, 좋아해요!", right: false, feedback: "아니요 means no, but 좋아해요 says you like it. Start with 네." },
      { ko: "네, 커피예요!", right: false, feedback: "That says: yes, it is coffee. For liking it: 네, 좋아해요!" },
    ],
  },
  {
    gloss: "Where are you going?",
    ask: "You are going home (집).",
    replies: [
      { ko: "집에서 가요.", right: false, feedback: "에서 is where something happens or starts. The place you go to takes 에: 집에 가요." },
      { ko: "집이에요.", right: false, feedback: "That says: it is a house. For going there: 집에 가요." },
      { ko: "집에 가요.", right: true, feedback: "집 + 에 = to home. 가요 is his own word, given back." },
    ],
  },
  {
    gloss: "Here you are.",
    ask: "He holds something out with both hands. Thank him.",
    replies: [
      { ko: "괜찮습니다!", right: false, feedback: "That turns it down, politely. To accept it: 감사합니다!" },
      { ko: "감사합니다!", right: true, feedback: "And taken with two hands, the way he gives it." },
      { ko: "미안합니다!", right: false, feedback: "That is an apology. To thank him: 감사합니다!" },
    ],
  },
  {
    gloss: "Come again!",
    ask: "Promise her you will.",
    replies: [
      { ko: "네, 또 올게요!", right: true, feedback: "-ㄹ게요 = a promise. 또 = again, her word." },
      { ko: "네, 또 오세요!", right: false, feedback: "That invites her to come again. A promise of your own: 또 올게요!" },
      { ko: "네, 또 왔어요!", right: false, feedback: "That says you have come again. For next time: 또 올게요!" },
    ],
  },
  {
    gloss: "We finally made it!",
    ask: "Your friend from the first day. Between friends, without 요: we came together.",
    replies: [
      { ko: "응, 같이 갈까요?", right: false, feedback: "That asks: shall we go together? You are already here: 응, 같이 왔어!" },
      { ko: "아니, 혼자 왔어!", right: false, feedback: "혼자 = alone. Not this road: 응, 같이 왔어!" },
      { ko: "응, 같이 왔어!", right: true, feedback: "같이 = together. It was the word of one of Cluby's memories too." },
    ],
  },
];
const AR: Words[] = [
  {
    gloss: "مرحبًا! أنا مين سو. سعيد بلقائك!",
    ask: "أول شخص في الطريق. الرد: وأنا أيضًا سعيد باللقاء.",
    replies: [
      { ko: "안녕히 가세요!", right: false, feedback: "هذه «مع السلامة» لمن يغادر. هو سعيد باللقاء، والرد: 저도 반가워요!" },
      { ko: "저도 반가워요!", right: true, feedback: "저도 = وأنا أيضًا. سعيد باللقاء أيضًا!" },
      { ko: "저는 민수예요!", right: false, feedback: "معناها «أنا مين سو». الرد المناسب: 저도 반가워요!" },
    ],
  },
  {
    gloss: "هل تحب القهوة؟",
    ask: "الإجابة: نعم، أحبها.",
    replies: [
      { ko: "네, 좋아해요!", right: true, feedback: "좋아해요 = أحبها. السؤال نفسه صار جوابًا." },
      { ko: "아니요, 좋아해요!", right: false, feedback: "아니요 تعني لا، لكن 좋아해요 تعني أحبها. البداية بـ 네." },
      { ko: "네, 커피예요!", right: false, feedback: "معناها «نعم، إنها قهوة». للتعبير عن الحب: 네, 좋아해요!" },
    ],
  },
  {
    gloss: "إلى أين الوجهة؟",
    ask: "الوجهة: البيت (집).",
    replies: [
      { ko: "집에서 가요.", right: false, feedback: "에서 لمكان حدوث الشيء أو بدايته. أما الوجهة فمعها 에: 집에 가요." },
      { ko: "집이에요.", right: false, feedback: "معناها «إنه بيت». للذهاب إليه: 집에 가요." },
      { ko: "집에 가요.", right: true, feedback: "집 + 에 = إلى البيت. و가요 هي كلمته نفسها عادت إليه." },
    ],
  },
  {
    gloss: "تفضّلوا.",
    ask: "يمدّ شيئًا بكلتا يديه. المطلوب شكره.",
    replies: [
      { ko: "괜찮습니다!", right: false, feedback: "هذا اعتذار مهذّب عن القبول. للشكر: 감사합니다!" },
      { ko: "감사합니다!", right: true, feedback: "والأخذ بكلتا اليدين، كما يعطي هو." },
      { ko: "미안합니다!", right: false, feedback: "هذا اعتذار. للشكر: 감사합니다!" },
    ],
  },
  {
    gloss: "عودوا مرة أخرى!",
    ask: "المطلوب وعدٌ بالعودة.",
    replies: [
      { ko: "네, 또 올게요!", right: true, feedback: "-ㄹ게요 = وعد. و또 = مرة أخرى، وهي كلمتها." },
      { ko: "네, 또 오세요!", right: false, feedback: "هذه دعوة لها هي بأن تعود. أما الوعد: 또 올게요!" },
      { ko: "네, 또 왔어요!", right: false, feedback: "معناها «لقد عدت». أما الوعد للمرة القادمة: 또 올게요!" },
    ],
  },
  {
    gloss: "وصلنا أخيرًا!",
    ask: "صديق اليوم الأول. بين الأصدقاء، بلا 요: جئنا معًا.",
    replies: [
      { ko: "응, 같이 갈까요?", right: false, feedback: "معناها «هل نذهب معًا؟». الوصول تمّ: 응, 같이 왔어!" },
      { ko: "아니, 혼자 왔어!", right: false, feedback: "혼자 = وحيدًا. لم يكن الطريق كذلك: 응, 같이 왔어!" },
      { ko: "응, 같이 왔어!", right: true, feedback: "같이 = معًا. وهي أيضًا كلمة إحدى ذكريات كلوبي." },
    ],
  },
];

export function gatherTurns(lang: WorldLang, friend: AvatarId): GatherTurn[] {
  const words = lang === "ar" ? AR : inWorldLanguage(lang, EN);
  return LINES.map((l, i) => ({ ...l, ...words[i], man: l.who === "friend" ? friend === "adam" : l.man }));
}

export const GATHER_UI = {
  en: {
    chip: "Next",
    chipLine: "Everyone is waiting by the egg",
    go: "Go",
    label: "The gathering",
    title: "Everyone came",
    intro: "The people of the road are here, in the courtyard where the egg was found. Each has a line you know. The first time, you only listened. Today they are waiting for your answer.",
    begin: "Go to them",
    next: "Next",
    last: "One more thing",
    endLabel: "The road so far",
    endTitle: "First you listened. Now you answer.",
    end: "Beside the empty shell, a clover has pushed up between the stones. Cluby sits down next to it. They will all be here whenever you come back. And somewhere past the roofs, the green light is still out there.",
    words: "Korean words met",
    people: "people talked with",
    memories: "memories kept",
    stay: "Stay with them",
    learn: "My lessons",
  },
  ar: {
    chip: "التالي",
    chipLine: "الجميع في الانتظار عند البيضة",
    go: "الذهاب",
    label: "اللقاء",
    title: "حضر الجميع",
    intro: "أهل الطريق هنا، في الفناء الذي وُجدت فيه البيضة. لكل واحد منهم جملة معروفة. في المرة الأولى كان الاستماع فقط. اليوم هم في انتظار الجواب.",
    begin: "الذهاب إليهم",
    next: "التالي",
    last: "شيء أخير",
    endLabel: "الطريق حتى الآن",
    endTitle: "كان الاستماع أولًا، والآن الجواب.",
    end: "بجانب القشرة الفارغة نبتت برسيمة بين الحجارة. يجلس كلوبي إلى جوارها. سيبقى الجميع هنا عند كل عودة. وفي مكان ما خلف الأسطح، ما زال الضوء الأخضر هناك.",
    words: "كلمات كورية",
    people: "أشخاص في الحديث",
    memories: "ذكريات محفوظة",
    stay: "البقاء معهم",
    learn: "دروسي",
  },
} as const;
