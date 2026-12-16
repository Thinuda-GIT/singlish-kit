import {
  ANUSVARA_BEFORE,
  CONSONANTS,
  ESCAPE,
  HAL,
  KEYS,
  MODIFIERS,
  SEPARATOR,
  VOWELS,
  type Vowel,
  ZWJ,
} from "./table.js";

export type Token =
  | { kind: "consonant"; key: string; char: string }
  | { kind: "vowel"; key: string; vowel: Vowel }
  | { kind: "modifier"; key: string; char: string }
  | { kind: "separator" }
  | { kind: "raw"; text: string };

export interface TransliterateOptions {
  /**
   * Write "r" before a consonant as a repaya (ර්\u200D + consonant) instead of ර් + consonant.
   * Both are correct Sinhala; repaya is the traditional form, e.g. කාර්\u200Dයය.
   */
  repaya?: boolean;
}

function matchKey(input: string, i: number): string | undefined {
  for (const key of KEYS) {
    if (input.startsWith(key, i)) return key;
  }
  return undefined;
}

function tokenFor(key: string): Token {
  if (key in VOWELS) return { kind: "vowel", key, vowel: VOWELS[key] as Vowel };
  if (key in CONSONANTS) return { kind: "consonant", key, char: CONSONANTS[key] as string };
  return { kind: "modifier", key, char: MODIFIERS[key] as string };
}

/** Split Singlish input into tokens using longest match. */
export function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  const pushRaw = (text: string) => {
    const last = tokens[tokens.length - 1];
    if (last?.kind === "raw") last.text += text;
    else tokens.push({ kind: "raw", text });
  };
  let i = 0;
  while (i < input.length) {
    const ch = input[i] as string;
    if (ch === ESCAPE) {
      if (input[i + 1] === ESCAPE) {
        pushRaw(ESCAPE);
        i += 2;
        continue;
      }
      const end = input.indexOf(ESCAPE, i + 1);
      const stop = end === -1 ? input.length : end;
      pushRaw(input.slice(i + 1, stop));
      i = stop + 1;
      continue;
    }
    if (ch === SEPARATOR) {
      tokens.push({ kind: "separator" });
      i += 1;
      continue;
    }
    let key = matchKey(input, i);
    if (!key && /[A-Z]/.test(ch)) {
      // Capital letters without their own meaning work like small letters: "Mama" → මම.
      const lowered = ch.toLowerCase() + input.slice(i + 1, i + 4);
      key = matchKey(lowered, 0);
    }
    if (key) {
      tokens.push(tokenFor(key));
      i += key.length;
    } else {
      pushRaw(ch);
      i += 1;
    }
  }
  return tokens;
}

/** Render tokens as Sinhala Unicode text. */
export function render(tokens: Token[], options: TransliterateOptions = {}): string {
  let out = "";
  for (let idx = 0; idx < tokens.length; idx++) {
    const t = tokens[idx] as Token;
    const next = tokens[idx + 1];
    switch (t.kind) {
      case "consonant": {
        if (t.key === "n" && next?.kind === "consonant" && ANUSVARA_BEFORE.has(next.key)) {
          out += "ං";
          break;
        }
        out += t.char;
        if (next?.kind === "vowel") {
          out += next.vowel.sign;
          idx++;
        } else if (next?.kind === "consonant" && next.char === "ර" && t.char !== "ර") {
          out += HAL + ZWJ; // rakaransaya: ක්\u200Dර
        } else if (
          next?.kind === "consonant" &&
          next.char === "ය" &&
          t.char !== "ය" &&
          t.char !== "ර"
        ) {
          out += HAL + ZWJ; // yansaya: ක්\u200Dය
        } else if (
          options.repaya &&
          t.char === "ර" &&
          next?.kind === "consonant" &&
          next.char !== "ර"
        ) {
          out += HAL + ZWJ; // repaya: ර්\u200Dය
        } else {
          out += HAL;
        }
        break;
      }
      case "vowel":
        out += t.vowel.letter;
        break;
      case "modifier":
        out += t.char;
        break;
      case "raw":
        out += t.text;
        break;
      case "separator":
        break;
    }
  }
  return out;
}

/**
 * Convert Singlish (Sinhala typed with English letters) to Sinhala Unicode.
 *
 * @example transliterate("shrii lankaawa") // "ශ්\u200Dරී ලංකාව"
 */
export function transliterate(input: string, options: TransliterateOptions = {}): string {
  return render(tokenize(input), options).normalize("NFC");
}
