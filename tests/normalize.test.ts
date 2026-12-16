import { describe, expect, it } from "vitest";
import { normalize } from "../src/normalize.js";

describe("normalize", () => {
  it.each([
    ["ක්්", "ක්"],
    ["කාා", "කා"],
    ["ෙක", "ක"],
    ["අා", "ආ"],
    ["එ්", "ඒ"],
    ["කෙෙ", "කෛ"],
    ["කො", "කො"],
    ["\u200Dක", "ක"],
    ["ක\u200D", "ක"],
    ["ක්\u200D\u200Dර", "ක්\u200Dර"],
    [" ි", " "],
    ["ශ්\u200Dරී", "ශ්\u200Dරී"],
  ])("%s → %s", (input, expected) => {
    expect(normalize(input)).toBe(expected);
  });

  it("does not change clean text", () => {
    const text = "ශ්\u200Dරී ලංකා ප්\u200Dරජාතාන්ත්\u200Dරික සමාජවාදී ජනරජය";
    expect(normalize(text)).toBe(text);
  });
});
