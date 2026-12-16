import { describe, expect, it } from "vitest";
import { tokenize, transliterate } from "../src/translit/engine.js";
import { CONSONANTS, MODIFIERS, VOWELS } from "../src/translit/table.js";
import { PAIRS } from "./fixtures/pairs.js";

describe("transliterate", () => {
  it.each(PAIRS)("%s → %s", (input, expected) => {
    expect(transliterate(input)).toBe(expected);
  });

  it("covers every consonant with every vowel", () => {
    for (const [ck, c] of Object.entries(CONSONANTS)) {
      expect(transliterate(ck)).toBe(`${c}්`);
      for (const [vk, v] of Object.entries(VOWELS)) {
        expect(transliterate(ck + vk), ck + vk).toBe((c + v.sign).normalize("NFC"));
      }
    }
  });

  it("covers every independent vowel and modifier", () => {
    for (const [vk, v] of Object.entries(VOWELS)) expect(transliterate(vk)).toBe(v.letter);
    for (const [mk, m] of Object.entries(MODIFIERS)) expect(transliterate(`a${mk}`)).toBe(`අ${m}`);
  });

  it("uses the longest match", () => {
    expect(tokenize("aae").map((t) => t.kind)).toEqual(["vowel"]);
    expect(tokenize("kh").map((t) => t.kind)).toEqual(["consonant"]);
  });

  it("writes repaya only when asked", () => {
    expect(transliterate("kaaryaya")).toBe("කාර්යය");
    expect(transliterate("kaaryaya", { repaya: true })).toBe("කාර්\u200Dයය");
    expect(transliterate("arra", { repaya: true })).toBe("අර්ර");
  });

  it("joins rakaransaya and yansaya with a zero width joiner", () => {
    expect([...transliterate("kra")]).toEqual(["ක", "්", "\u200D", "ර"]);
    expect([...transliterate("kya")]).toEqual(["ක", "්", "\u200D", "ය"]);
    expect(transliterate("rya")).toBe("ර්ය");
    expect(transliterate("yya")).toBe("ය්ය");
  });

  it("keeps an unclosed escape to the end", () => {
    expect(transliterate("ma \\rest is english")).toBe("ම rest is english");
  });

  it("returns NFC text", () => {
    const out = transliterate("koo kau kee");
    expect(out).toBe(out.normalize("NFC"));
  });
});
