// The Telegram group of an English, Arabic or Hungarian class: once it has
// enough students, each one gets a single-use invite (Re, 22 Dec 2026).

import { courseOf, type HuSlot } from "./huGroup.ts";

const COURSE_EN = { hungarian: "Hungarian", english: "English", arabic: "Arabic" } as const;
const DAYS_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** "English Group Tuesday 12:00"; never starts with FREE. */
export const huGroupTitle = (slot: HuSlot) =>
  `${COURSE_EN[courseOf(slot)]} Group ${DAYS_EN[slot.day_of_week]} ${slot.start_time.slice(0, 5)}`;

export function huInviteText(name: string, slot: HuSlot, invite: string): string {
  const who = name.trim().split(/\s+/)[0] || "";
  return courseOf(slot) === "arabic"
    ? `Hi ${who} 🌸\nThis is your class group on Telegram. Join here (the link works once):\n${invite}`
    : `أهلاً ${who} 🌸\nهذا جروب مجموعتك على تيليجرام. ادخل من هنا (الرابط يعمل مرة واحدة):\n${invite}`;
}
