/**
 * Language Exchange — shared constants.
 *
 * Kept as plain data (not a DB-backed taxonomy) so the picker lists can grow
 * without a migration. Labels are bilingual inline, matching how most
 * feature-local pages in this repo keep their own copy rather than growing
 * src/i18n/translations.ts for a single page.
 */

import { de } from "@/i18n/deRuntime";
import { ALL_AVATAR_DEFS, EXCHANGE_AVATAR_DEFS } from "@/components/exchange/AvatarArt";

export interface LanguageOption {
  code: string;
  en: string;
  ar: string;
  id: string;
}

// Korean and the sibling-brand languages (maktub/Voca/Buda) first, then the
// most commonly requested exchange languages.
export const EXCHANGE_LANGUAGES: LanguageOption[] = [
  { code: "ko", en: "Korean", ar: "الكورية", id: "Bahasa Korea" },
  { code: "ar", en: "Arabic", ar: "العربية", id: "Bahasa Arab" },
  { code: "en", en: "English", ar: "الإنجليزية", id: "Bahasa Inggris" },
  { code: "hu", en: "Hungarian", ar: "المجرية", id: "Bahasa Hungaria" },
  { code: "fr", en: "French", ar: "الفرنسية", id: "Bahasa Prancis" },
  { code: "es", en: "Spanish", ar: "الإسبانية", id: "Bahasa Spanyol" },
  { code: "de", en: "German", ar: "الألمانية", id: "Bahasa Jerman" },
  { code: "ja", en: "Japanese", ar: "اليابانية", id: "Bahasa Jepang" },
  { code: "zh", en: "Chinese", ar: "الصينية", id: "Bahasa Mandarin" },
  { code: "tr", en: "Turkish", ar: "التركية", id: "Bahasa Turki" },
  { code: "it", en: "Italian", ar: "الإيطالية", id: "Bahasa Italia" },
  { code: "ru", en: "Russian", ar: "الروسية", id: "Bahasa Rusia" },
];

export const languageLabel = (code: string, lang: "en" | "ar" | "id"): string =>
  de(EXCHANGE_LANGUAGES.find((l) => l.code === code)?.[lang]) ?? code;

export interface InterestOption {
  key: string;
  en: string;
  ar: string;
  id: string;
}

export const EXCHANGE_INTERESTS: InterestOption[] = [
  { key: "kpop", en: "K-pop", ar: "كيبوب", id: "K-pop" },
  { key: "kdrama", en: "K-drama", ar: "دراما كورية", id: "K-drama" },
  { key: "cooking", en: "Cooking", ar: "الطبخ", id: "Memasak" },
  { key: "travel", en: "Travel", ar: "السفر", id: "Jalan-jalan" },
  { key: "gaming", en: "Gaming", ar: "الألعاب", id: "Gim" },
  { key: "movies", en: "Movies", ar: "الأفلام", id: "Film" },
  { key: "music", en: "Music", ar: "الموسيقى", id: "Musik" },
  { key: "anime", en: "Anime", ar: "الأنمي", id: "Anime" },
  { key: "sports", en: "Sports", ar: "الرياضة", id: "Olahraga" },
  { key: "reading", en: "Reading", ar: "القراءة", id: "Membaca" },
  { key: "photography", en: "Photography", ar: "التصوير", id: "Fotografi" },
  { key: "fitness", en: "Fitness", ar: "اللياقة", id: "Kebugaran" },
  { key: "tech", en: "Technology", ar: "التقنية", id: "Teknologi" },
  { key: "art", en: "Art", ar: "الفن", id: "Seni" },
  { key: "culture", en: "Culture", ar: "الثقافة", id: "Budaya" },
  { key: "history", en: "History", ar: "التاريخ", id: "Sejarah" },
  { key: "fashion", en: "Fashion", ar: "الموضة", id: "Mode" },
  { key: "pets", en: "Pets", ar: "الحيوانات الأليفة", id: "Hewan peliharaan" },
];

export const interestLabel = (key: string, lang: "en" | "ar" | "id"): string =>
  de(EXCHANGE_INTERESTS.find((i) => i.key === key)?.[lang]) ?? key;

export const EXCHANGE_MIN_AGE = 16;
export const EXCHANGE_MAX_AGE = 100;

/**
 * What a profile is looking for in a partner — required so a match knows
 * what the other person actually wants before reaching out (Re's request,
 * 4 Nov 2026: too many people were matching with no shared expectation).
 * Fixed catalogue, enforced server-side too (see
 * supabase/migrations/20261104020000_exchange_goals_and_availability.sql).
 */
export interface GoalOption {
  key: string;
  en: string;
  ar: string;
  id: string;
}

export const EXCHANGE_GOALS: GoalOption[] = [
  { key: "study_partner", en: "Study partner", ar: "شريك دراسة", id: "Teman belajar" },
  { key: "culture_friend", en: "Culture friend", ar: "صديق ثقافي", id: "Teman budaya" },
  { key: "topik_prep", en: "TOPIK prep", ar: "تحضير اختبار TOPIK", id: "Persiapan TOPIK" },
  { key: "native_practice", en: "Practice with a native speaker", ar: "ممارسة مع متحدث أصلي", id: "Berlatih dengan penutur asli" },
  { key: "casual_chat", en: "Casual chat", ar: "دردشة ودّية", id: "Obrolan santai" },
  { key: "travel_prep", en: "Travel prep", ar: "تحضير للسفر", id: "Persiapan jalan-jalan" },
];

export const goalLabel = (key: string, lang: "en" | "ar" | "id"): string =>
  de(EXCHANGE_GOALS.find((g) => g.key === key)?.[lang]) ?? key;

export const EXCHANGE_MAX_GOALS = 3;
/**
 * Availability slots: require at least MIN, offer up to MAX pickers.
 * Was a fixed EXCHANGE_AVAILABILITY_COUNT = 2 (exactly 2, no more) — raised
 * to a 2-4 range on 2026-11-09 since requiring exactly 2 and only 2 was
 * unnecessarily tight for scheduling a match. Server-side cap is
 * supabase/migrations/20261104020000_exchange_goals_and_availability.sql's
 * `cardinality(availability_slots) <= N` check, raised to match in
 * 20261109000000_raise_exchange_availability_slots_cap.sql.
 */
export const EXCHANGE_AVAILABILITY_MIN = 2;
export const EXCHANGE_AVAILABILITY_MAX = 4;

/**
 * Own gender and who a profile wants to practice with (Re's request,
 * 4 Nov 2026). Both enforced server-side with the same fixed-catalogue CHECK
 * pattern as goals (see
 * supabase/migrations/20261104030000_exchange_gender_and_notifications.sql).
 * `looking_for_gender` defaults to "any" so existing profiles aren't broken.
 */
export interface GenderOption {
  key: string;
  en: string;
  ar: string;
  id: string;
}

export const EXCHANGE_GENDERS: GenderOption[] = [
  { key: "male", en: "Male", ar: "ذكر", id: "Pria" },
  { key: "female", en: "Female", ar: "أنثى", id: "Wanita" },
];

export const EXCHANGE_LOOKING_FOR_GENDERS: GenderOption[] = [
  { key: "male", en: "Male", ar: "ذكر", id: "Pria" },
  { key: "female", en: "Female", ar: "أنثى", id: "Wanita" },
  { key: "any", en: "Either", ar: "الاثنان", id: "Keduanya" },
];

export const genderLabel = (key: string | null | undefined, lang: "en" | "ar" | "id"): string =>
  de(EXCHANGE_GENDERS.find((g) => g.key === key)?.[lang]) ?? (key ?? "");

export const lookingForGenderLabel = (key: string, lang: "en" | "ar" | "id"): string =>
  de(EXCHANGE_LOOKING_FOR_GENDERS.find((g) => g.key === key)?.[lang]) ?? key;

/** Days and time-of-day buckets used to build an availability slot token
 *  ("Monday:evening"). Day names in English/Arabic mirror MySchedulePage's
 *  DAY_NAMES_EN/DAY_NAMES_AR so a day reads the same everywhere in the app. */
export const EXCHANGE_DAYS = [
  { en: "Sunday", ar: "الأحد", id: "Minggu" },
  { en: "Monday", ar: "الإثنين", id: "Senin" },
  { en: "Tuesday", ar: "الثلاثاء", id: "Selasa" },
  { en: "Wednesday", ar: "الأربعاء", id: "Rabu" },
  { en: "Thursday", ar: "الخميس", id: "Kamis" },
  { en: "Friday", ar: "الجمعة", id: "Jumat" },
  { en: "Saturday", ar: "السبت", id: "Sabtu" },
];

export const EXCHANGE_TIME_BUCKETS: { key: string; en: string; ar: string; id: string }[] = [
  { key: "morning", en: "Morning", ar: "صباحًا", id: "Pagi" },
  { key: "afternoon", en: "Afternoon", ar: "ظهرًا", id: "Siang" },
  { key: "evening", en: "Evening", ar: "مساءً", id: "Sore" },
  { key: "night", en: "Night", ar: "ليلًا", id: "Malam" },
];

/** "Monday:evening" -> "Monday evenings" / "الإثنين مساءً" / "Senin sore".
 *  Unknown or malformed tokens fall back to the raw string rather than
 *  throwing. */
export function formatAvailabilitySlot(token: string, lang: "en" | "ar" | "id"): string {
  const [dayEn, bucketKey] = token.split(":");
  const day = EXCHANGE_DAYS.find((d) => d.en === dayEn);
  const bucket = EXCHANGE_TIME_BUCKETS.find((b) => b.key === bucketKey);
  if (!day || !bucket) return token;
  if (lang === "ar") return `${day.ar} ${bucket.ar}`;
  if (lang === "id") return `${day.id} ${bucket.id}`;
  const time = de(bucket.en);
  // German writes the time of day in lower case after the weekday.
  return `${de(day.en)} ${time === bucket.en ? time : time.toLowerCase()}`;
}

/** Short, friendly timezone label ("Bangkok", "Cairo") for display next to an
 *  availability slot, so a match in another timezone isn't left guessing. */
export function shortTimezoneLabel(tz: string | null | undefined): string {
  if (!tz) return "";
  return tz.split("/").pop()?.replace(/_/g, " ") ?? tz;
}

/**
 * Avatars only, never real photos (Re's request, 4 Nov 2026 — this is a
 * study-partner feature, not a dating app, and a real photo is the single
 * biggest catfishing/harassment surface a swipe-based feature can have).
 *
 * No upload exists for this feature at all: a profile picks one of a fixed
 * set of avatars (src/components/exchange/AvatarArt.tsx): since 18 Nov 2026
 * the KLOVERS cast itself (Lina, Adam, Cluby), before that flat cartoon faces,
 * stored as "avatar://<key>" in the existing `avatar_url` column (no schema
 * change needed — it was already free text). The character set deliberately
 * excludes anything romantic (no hearts, no couple poses, no flirtatious
 * expressions) — the same "friends and study companions, not a romantic
 * couple" line this repo's own CLAUDE.md draws for the in-game characters —
 * and includes a hijab-wearing option alongside the rest of the cast, given
 * Klovers' Arabic-speaking / Egyptian audience.
 *
 * Any `avatar_url` that is NOT in this "avatar://" form (e.g. a leftover
 * real upload from before this change) is deliberately never rendered as an
 * image — see isBuiltInAvatarValue — so this holds even retroactively.
 */
export const AVATAR_ICON_PREFIX = "avatar://";

export type { AvatarDef as AvatarStyleOption } from "@/components/exchange/AvatarArt";
export const EXCHANGE_AVATAR_STYLES = EXCHANGE_AVATAR_DEFS;

export const isBuiltInAvatarValue = (v: string | null | undefined): boolean =>
  !!v && v.startsWith(AVATAR_ICON_PREFIX);

export const avatarStyleFromValue = (v: string | null | undefined) => {
  if (!isBuiltInAvatarValue(v)) return null;
  const key = v!.slice(AVATAR_ICON_PREFIX.length);
  return ALL_AVATAR_DEFS.find((a) => a.key === key) ?? null;
};

export const REPORT_REASONS: { key: string; en: string; ar: string; id: string }[] = [
  { key: "harassment", en: "Harassment or abuse", ar: "مضايقة أو إساءة", id: "Pelecehan atau penyalahgunaan" },
  { key: "inappropriate", en: "Inappropriate content", ar: "محتوى غير لائق", id: "Konten tidak pantas" },
  { key: "fake", en: "Fake profile", ar: "حساب وهمي", id: "Profil palsu" },
  { key: "spam", en: "Spam or scam", ar: "رسائل مزعجة أو احتيال", id: "Spam atau penipuan" },
  { key: "underage", en: "Appears underage", ar: "يبدو قاصرًا", id: "Tampak di bawah umur" },
  { key: "other", en: "Other", ar: "سبب آخر", id: "Lainnya" },
];
