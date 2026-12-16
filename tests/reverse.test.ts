import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { transliterate } from "../src/translit/engine.js";
import { slugify, toSinglish } from "../src/translit/reverse.js";

const WORDS = readFileSync(new URL("./fixtures/words.txt", import.meta.url), "utf8")
  .split("\n")
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith("#"));

describe("toSinglish", () => {
  it("has a big word list", () => {
    expect(WORDS.length).toBeGreaterThanOrEqual(300);
  });

  it.each(WORDS)("round-trips %s", (word) => {
    expect(transliterate(toSinglish(word))).toBe(word.normalize("NFC"));
  });

  it("writes natural Singlish", () => {
    expect(toSinglish("ශ්\u200Dරී ලංකාව")).toBe("shrii lankaawa");
    expect(toSinglish("සිංහල")).toBe("sinhala");
    expect(toSinglish("මම ගෙදර යනවා")).toBe("mama gedara yanawaa");
  });

  it("adds separators only where needed", () => {
    expect(toSinglish("න්ක")).toBe("n|ka");
    expect(toSinglish("ක්ර")).toBe("k|ra");
    expect(toSinglish("අඉ")).toBe("a|i");
    expect(toSinglish("කඉ")).toBe("ka|i");
    expect(toSinglish("ර්ය")).toBe("rya");
  });

  it("escapes English text so it survives a round trip", () => {
    const text = "මම Google use කරනවා \\ ok";
    expect(transliterate(toSinglish(text))).toBe(text);
  });

  it("makes readable spellings", () => {
    expect(toSinglish("ශ්\u200Dරී ලංකාව", { mode: "readable" })).toBe("shri lankawa");
    expect(toSinglish("ඥානය", { mode: "readable" })).toBe("gnanaya");
  });

  it("ignores stray marks", () => {
    expect(toSinglish("ා\u200Dක")).toBe("ka");
  });
});

describe("slugify", () => {
  it("makes URL-safe slugs", () => {
    expect(slugify("සිංහල භාෂාව")).toBe("sinhala-bhashawa");
    expect(slugify("ශ්\u200Dරී ලංකාව 2026!")).toBe("shri-lankawa-2026");
    expect(slugify("  Café — නගරය  ")).toBe("cafe-nagaraya");
    expect(slugify("")).toBe("");
  });
});
