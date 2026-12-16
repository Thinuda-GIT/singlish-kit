/**
 * The Singlish → Sinhala mapping. This file is data only; the rules that use it
 * live in engine.ts. The same table is shown in the README and on the web app,
 * so keep the comments short and accurate.
 */

/** A vowel has an independent letter (used at the start of a syllable) and a sign (used after a consonant). */
export interface Vowel {
  letter: string;
  /** Empty for the inherent "a". */
  sign: string;
}

export const VOWELS: Record<string, Vowel> = {
  a: { letter: "අ", sign: "" },
  aa: { letter: "ආ", sign: "ා" },
  ae: { letter: "ඇ", sign: "ැ" },
  aae: { letter: "ඈ", sign: "ෑ" },
  i: { letter: "ඉ", sign: "ි" },
  ii: { letter: "ඊ", sign: "ී" },
  u: { letter: "උ", sign: "ු" },
  uu: { letter: "ඌ", sign: "ූ" },
  e: { letter: "එ", sign: "ෙ" },
  ee: { letter: "ඒ", sign: "ේ" },
  ai: { letter: "ඓ", sign: "ෛ" },
  o: { letter: "ඔ", sign: "ො" },
  oo: { letter: "ඕ", sign: "ෝ" },
  au: { letter: "ඖ", sign: "ෞ" },
  Ru: { letter: "ඍ", sign: "ෘ" },
  Ruu: { letter: "ඎ", sign: "ෲ" },
};

export const CONSONANTS: Record<string, string> = {
  k: "ක",
  kh: "ඛ",
  g: "ග",
  gh: "ඝ",
  ch: "ච",
  Ch: "ඡ",
  chh: "ඡ",
  j: "ජ",
  jh: "ඣ",
  kn: "ඤ",
  GN: "ඥ",
  t: "ට",
  T: "ඨ",
  D: "ඩ",
  Dh: "ඪ",
  N: "ණ",
  th: "ත",
  Th: "ථ",
  d: "ද",
  dh: "ධ",
  n: "න",
  p: "ප",
  ph: "ඵ",
  b: "බ",
  bh: "භ",
  m: "ම",
  y: "ය",
  r: "ර",
  l: "ල",
  w: "ව",
  v: "ව",
  sh: "ශ",
  Sh: "ෂ",
  s: "ස",
  h: "හ",
  L: "ළ",
  f: "ෆ",
  // Prenasalised ("sanyaka") letters use a z prefix.
  zg: "ඟ",
  zj: "ඦ",
  zD: "ඬ",
  zd: "ඳ",
  zb: "ඹ",
  // The velar nasal on its own, mostly used in Pali and Sanskrit words.
  Ng: "ඞ",
};

/** Signs that follow a syllable. */
export const MODIFIERS: Record<string, string> = {
  x: "ං", // anusvara (binduva)
  H: "ඃ", // visarga
};

/** Characters with special meaning in Sinhala text. */
export const HAL = "්"; // ් al-lakuna (virama)
export const ZWJ = "\u200D"; // zero width joiner, used for rakaransaya, yansaya and repaya

/** Letters before which a bare "n" becomes the anusvara ං, as in "lanka" → ලංකා and "sinhala" → සිංහල. */
export const ANUSVARA_BEFORE = new Set(["k", "kh", "g", "gh", "h"]);

/** All keys, longest first, so that "aae" wins over "aa" + "e". */
export const KEYS: string[] = [
  ...Object.keys(VOWELS),
  ...Object.keys(CONSONANTS),
  ...Object.keys(MODIFIERS),
].sort((a, b) => b.length - a.length);

/** Typed between two letters to stop them combining, e.g. "n|ka" → න්ක, "k|ra" → ක්ර, "a|i" → අඉ. */
export const SEPARATOR = "|";

/** Text between two backslashes is copied as it is, e.g. "mama \\Google\\ use karanawa". */
export const ESCAPE = "\\";
