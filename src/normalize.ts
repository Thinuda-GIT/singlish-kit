const HAL = "්";
const ZWJ = "\u200D";
const CONSONANT = "[\\u0D9A-\\u0DC6]";
const SIGN_CHARS = "\\u0DCF-\\u0DDF\\u0DF2\\u0DF3";
const SIGNS = `[${SIGN_CHARS}]`;

/** Independent vowel + sign pairs that legacy text often uses instead of the single letter. */
const VOWEL_PAIRS: [string, string][] = [
  ["අා", "ආ"], // අ + ා → ආ
  ["අැ", "ඇ"], // අ + ැ → ඇ
  ["අෑ", "ඈ"], // අ + ෑ → ඈ
  ["උෟ", "ඌ"], // උ + ෟ → ඌ
  ["ඍෘ", "ඎ"], // ඍ + ෘ → ඎ
  ["එ්", "ඒ"], // එ + ් → ඒ
  ["ඔ්", "ඕ"], // ඔ + ් → ඕ
  ["ඔෟ", "ඖ"], // ඔ + ෟ → ඖ
];

const RULES: [RegExp, string][] = [
  // Doubled al-lakuna or identical doubled vowel signs.
  [new RegExp(`${HAL}+`, "g"), HAL],
  [new RegExp(`(${SIGNS})\\1+`, "gu"), "$1"],
  // A joiner is only meaningful as consonant + ් + ZWJ + consonant.
  [new RegExp(`${ZWJ}+`, "g"), ZWJ],
  [new RegExp(`(?<!${HAL})${ZWJ}|${ZWJ}(?!${CONSONANT})`, "gu"), ""],
  // A vowel sign or al-lakuna needs a consonant (or another sign) before it.
  // The class deliberately lists combining marks and the joiner one by one.
  // eslint-disable-next-line no-misleading-character-class
  [new RegExp(`(^|[^\\u0D9A-\\u0DC6${SIGN_CHARS}${ZWJ}])((?:${SIGNS}|${HAL})+)`, "gu"), "$1"],
];

/**
 * Clean up Sinhala text: NFC, no stray joiners, no doubled al-lakuna or vowel signs,
 * two-part vowels joined, and vowel signs with no consonant removed.
 */
export function normalize(input: string): string {
  let s = input.normalize("NFC");
  // ෙ + ෙ is ෛ (it has no Unicode decomposition, so NFC does not join it).
  s = s.replace(/ෙෙ/g, "ෛ");
  for (const [from, to] of VOWEL_PAIRS) s = s.split(from).join(to);
  // Each rule can expose work for another, so repeat until nothing changes.
  for (let previous = ""; previous !== s;) {
    previous = s;
    for (const [pattern, replacement] of RULES) s = s.replace(pattern, replacement);
  }
  return s.normalize("NFC");
}
