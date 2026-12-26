import { AVATARS } from "../player/characters";
import { ALBUM_UI } from "./album";
import { CHATS, CHATS2 } from "./chats";
import { WORLD_COPY } from "./copy";
import { GATHER_UI } from "./gathering";
import { RUSH_UI } from "./rush";
import { inWorldLanguage, setWorldText } from "./worldText";

/** Every table that is read as TABLE[lang]. */
const TABLES = [WORLD_COPY, CHATS, CHATS2, ALBUM_UI, GATHER_UI, RUSH_UI, ...Object.values(AVATARS).map((a) => a.name)] as { en: unknown }[];

const loaders = { zh: () => import("@/i18n/world.zh.json"), de: () => import("@/i18n/world.de.json") };

/** Downloads a language and adds it beside "en" and "ar" in every table. */
export async function loadWorldLanguage(lang: "zh" | "de"): Promise<void> {
  setWorldText(lang, (await loaders[lang]()).default as Record<string, string>);
  for (const table of TABLES) (table as Record<string, unknown>)[lang] = inWorldLanguage(lang, table.en);
}
