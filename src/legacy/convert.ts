import dlManel from "./fonts/dl-manel.json" with { type: "json" };
import fmAbhaya from "./fonts/fm-abhaya.json" with { type: "json" };
import { normalize } from "../normalize.js";

/** Legacy font encodings that can be converted. */
export type LegacyFont = "fm-abhaya" | "dl-manel";

interface FontTable {
  id: string;
  name: string;
  family: string;
  /** Placeholder used for the kombuva (ෙ), which legacy fonts type before the consonant. */
  kombuva: string;
  glyphs: Record<string, string>;
}

const FONTS: Record<LegacyFont, FontTable> = {
  "fm-abhaya": fmAbhaya as FontTable,
  "dl-manel": dlManel as FontTable,
};

/** Information about the supported legacy fonts, for menus and help text. */
export const LEGACY_FONTS: { id: LegacyFont; name: string; family: string }[] = Object.values(
  FONTS,
).map((f) => ({ id: f.id as LegacyFont, name: f.name, family: f.family }));

const keyCache = new Map<LegacyFont, string[]>();
function keysOf(font: LegacyFont): string[] {
  let keys = keyCache.get(font);
  if (!keys) {
    keys = Object.keys(FONTS[font].glyphs).sort((a, b) => b.length - a.length);
    keyCache.set(font, keys);
  }
  return keys;
}

const CONSONANT = "[ක-ෆ]";
const CLUSTER = `${CONSONANT}(?:්\u200D${CONSONANT})*`;

/** Move the kombuva after its consonant and join it with any following part of the vowel. */
function reorder(text: string, kombuva: string): string {
  const pattern = new RegExp(`(${kombuva}{1,2})(${CLUSTER})(ා)?(්)?(ෟ)?`, "gu");
  return text
    .replace(
      pattern,
      (_m, k: string, cluster: string, aa?: string, hal?: string, gayanu?: string) => {
        if (k.length === 2) return cluster + "ෛ" + (aa ?? "") + (hal ?? "") + (gayanu ?? ""); // ෛ
        if (aa && hal) return cluster + "ෝ" + (gayanu ?? ""); // ෝ
        if (aa) return cluster + "ො" + (hal ?? "") + (gayanu ?? ""); // ො
        if (hal) return cluster + "ේ" + (gayanu ?? ""); // ේ
        if (gayanu) return cluster + "ෞ"; // ෞ
        return cluster + "ෙ"; // ෙ
      },
    )
    .split(kombuva)
    .join("ෙ");
}

/**
 * Convert text typed in a legacy (non-Unicode) Sinhala font to Unicode.
 * Characters that are not part of the font's table (digits, spaces, new lines) are kept.
 *
 * @example convertLegacy("Y%S ,xld", "fm-abhaya") // "ශ්\u200Dරී ලංකා"
 */
export function convertLegacy(input: string, font: LegacyFont): string {
  const table = FONTS[font];
  if (!table) {
    throw new Error(
      `Unknown font "${String(font)}". Use one of: ${Object.keys(FONTS).join(", ")}.`,
    );
  }
  const keys = keysOf(font);
  let out = "";
  let i = 0;
  while (i < input.length) {
    const key = keys.find((k) => input.startsWith(k, i));
    if (key) {
      out += table.glyphs[key];
      i += key.length;
    } else {
      out += input[i];
      i += 1;
    }
  }
  return normalize(reorder(out, table.kombuva));
}
