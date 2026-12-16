import { tokenize } from "./engine.js";
import {
  ANUSVARA_BEFORE,
  CONSONANTS,
  ESCAPE,
  HAL,
  MODIFIERS,
  SEPARATOR,
  VOWELS,
  ZWJ,
} from "./table.js";

const CONSONANT_KEY = new Map<string, string>();
for (const [key, char] of Object.entries(CONSONANTS)) {
  if (!CONSONANT_KEY.has(char)) CONSONANT_KEY.set(char, key);
}
const LETTER_KEY = new Map<string, string>();
const SIGN_KEY = new Map<string, string>();
for (const [key, v] of Object.entries(VOWELS)) {
  LETTER_KEY.set(v.letter, key);
  if (v.sign) SIGN_KEY.set(v.sign, key);
}
const MODIFIER_KEY = new Map(Object.entries(MODIFIERS).map(([k, c]) => [c, k]));

/** Simpler spellings used when the result is for people to read, not to type back. */
const READABLE: Record<string, string> = {
  aa: "a",
  aae: "ae",
  ii: "i",
  uu: "u",
  ee: "e",
  oo: "o",
  Ru: "ru",
  Ruu: "ru",
  x: "n",
  H: "h",
  kn: "gn",
  GN: "gn",
  zg: "ng",
  zj: "nj",
  zD: "nd",
  zd: "nd",
  zb: "mb",
  Ng: "ng",
  Ch: "chh",
};

export interface ToSinglishOptions {
  /**
   * "exact" (default) produces Singlish that `transliterate` turns back into the same text.
   * "readable" produces simpler, lower-case spelling for search, URLs and file names.
   */
  mode?: "exact" | "readable";
}

interface Unit {
  text: string;
  /** Set for a consonant written with al-lakuna and no joiner, e.g. න් in න්ක. */
  halKey?: string;
  /** Set for a consonant that starts the unit. */
  consonantKey?: string;
  /** The vowel or modifier key of the unit, if any ("a" for a bare consonant). */
  vowelKey?: string;
}

/** Split Sinhala text into units that each map to one piece of Singlish. */
function units(input: string): Unit[] {
  const out: Unit[] = [];
  const chars = [...input];
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i] as string;
    const ck = CONSONANT_KEY.get(ch);
    if (ck) {
      const next = chars[i + 1];
      if (next === HAL) {
        const joined = chars[i + 2] === ZWJ;
        out.push({ text: ck, halKey: joined ? undefined : ck, consonantKey: ck });
        i += joined ? 2 : 1;
      } else if (next && SIGN_KEY.has(next)) {
        const vk = SIGN_KEY.get(next) as string;
        out.push({ text: ck + vk, consonantKey: ck, vowelKey: vk });
        i += 1;
      } else {
        out.push({ text: `${ck}a`, consonantKey: ck, vowelKey: "a" });
      }
      continue;
    }
    const lk = LETTER_KEY.get(ch);
    if (lk) {
      out.push({ text: lk, vowelKey: lk });
      continue;
    }
    const mk = MODIFIER_KEY.get(ch);
    if (mk) {
      out.push({ text: mk, vowelKey: mk });
      continue;
    }
    if (ch === ZWJ || ch === HAL || SIGN_KEY.has(ch)) continue; // stray marks
    out.push({ text: ch });
  }
  return out;
}

function escapeLiteral(text: string): string {
  // A backslash cannot appear inside an escaped run, so it is written as a doubled backslash between runs.
  return text
    .split(ESCAPE)
    .map((part) => (part ? ESCAPE + part + ESCAPE : ""))
    .join(ESCAPE + ESCAPE);
}

function needsSeparator(prev: Unit, next: Unit): boolean {
  // න් before ක/ග/හ would otherwise become ං.
  if (prev.halKey === "n" && next.consonantKey && ANUSVARA_BEFORE.has(next.consonantKey))
    return true;
  // A plain al-lakuna before ර or ය would otherwise become rakaransaya or yansaya.
  if (prev.halKey && (next.consonantKey === "r" || next.consonantKey === "y")) {
    if (
      !(prev.halKey === "r" && next.consonantKey === "r") &&
      !(prev.halKey === "y" && next.consonantKey === "y")
    ) {
      if (!(prev.halKey === "r" && next.consonantKey === "y")) return true;
    }
  }
  // A consonant with al-lakuna followed by a vowel letter would take the vowel as a sign.
  if (
    prev.halKey !== undefined &&
    !next.consonantKey &&
    next.vowelKey !== undefined &&
    next.vowelKey in VOWELS
  ) {
    return true;
  }
  // Pieces that would merge into a different key when written next to each other.
  const joined = tokenize(prev.text + next.text);
  const separate = [...tokenize(prev.text), ...tokenize(next.text)];
  return (
    joined.length !== separate.length ||
    joined.some((t, i) => JSON.stringify(t) !== JSON.stringify(separate[i]))
  );
}

/**
 * Convert Sinhala Unicode to Singlish.
 *
 * @example toSinglish("ශ්\u200Dරී ලංකාව") // "shrii lankaawa"
 */
export function toSinglish(input: string, options: ToSinglishOptions = {}): string {
  const list = units(input.normalize("NFC"));
  if (options.mode === "readable") {
    const readable = (key: string | undefined) => (key ? (READABLE[key] ?? key) : "");
    return list
      .map((u) =>
        u.consonantKey || u.vowelKey ? readable(u.consonantKey) + readable(u.vowelKey) : u.text,
      )
      .join("")
      .toLowerCase();
  }
  let out = "";
  let literal = "";
  const flush = () => {
    // Runs of non-Sinhala text that contain letters or special characters are escaped
    // so that transliterate() copies them back unchanged.
    if (literal) out += /[A-Za-z|\\]/.test(literal) ? escapeLiteral(literal) : literal;
    literal = "";
  };
  list.forEach((u, i) => {
    if (!u.consonantKey && !u.vowelKey) {
      literal += u.text;
      return;
    }
    flush();
    const prev = list[i - 1];
    if (prev && (prev.consonantKey || prev.vowelKey) && needsSeparator(prev, u)) out += SEPARATOR;
    const next = list[i + 1];
    // ං before ක, ග or හ can be typed as a plain "n" (as in "lanka" and "sinhala").
    if (
      u.vowelKey === "x" &&
      !u.consonantKey &&
      prev?.vowelKey !== undefined &&
      prev.vowelKey in VOWELS &&
      next?.consonantKey &&
      ANUSVARA_BEFORE.has(next.consonantKey)
    ) {
      out += "n";
    } else {
      out += u.text;
    }
  });
  flush();
  return out;
}

/**
 * Turn any text, including Sinhala, into a URL- and file-name-safe slug.
 *
 * @example slugify("සිංහල භාෂාව") // "sinhala-bhashawa"
 */
export function slugify(input: string): string {
  return toSinglish(input, { mode: "readable" })
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
