import { pickQuality } from "./quality";

/**
 * The address of a photographed texture in public/assets/world/tex. On phones
 * the six 2048 px photos come as 1024 px copies: about 1.5 MB less to
 * download, and about 16 MB less graphics memory each, where running out
 * reloads the page. Made by scripts/shrink-world-assets.py.
 */
const PHONE_COPIES = new Set(["paving_diff", "stone_detail", "planks_diff", "plaster_detail", "roof_detail", "grain_detail"]);

export const photoTexture = (name: string): string =>
  `/assets/world/tex/${PHONE_COPIES.has(name) && pickQuality().maxTexture <= 1024 ? "phone/" : ""}${name}.webp`;
