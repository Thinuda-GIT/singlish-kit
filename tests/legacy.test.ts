import { describe, expect, it } from "vitest";
import { convertLegacy, LEGACY_FONTS } from "../src/legacy/convert.js";
import dl from "../src/legacy/fonts/dl-manel.json" with { type: "json" };
import fm from "../src/legacy/fonts/fm-abhaya.json" with { type: "json" };

// These samples were typed by hand in the FM / DL layout (Wijesekara key positions).
const FM: [string, string][] = [
  ["Y%S ,xld", "ශ්\u200Dරී ලංකා"],
  ["isxy, NdIdj", "සිංහල භාෂාව"],
  ["uu f.or hkjd", "මම ගෙදර යනවා"],
  ["wïud", "අම්මා"],
  [";d;a;d", "තාත්තා"],
  ["fmd;", "පොත"],
  ["fmd;a", "පොත්"],
  ["fla", "කේ"],
  ["flda", "කෝ"],
  ["ffl", "කෛ"],
  ["fl!", "කෞ"],
  ["fl%da", "ක්\u200Dරෝ"],
  ["fm%d", "ප්\u200Dරො"],
  ["fYa%IaG", "ශේ්\u200Dරෂ්ඨ"],
  ["úoHdj", "විද්\u200Dයාව"],
  ["l%uh", "ක්\u200Dරමය"],
  ["ixf.dms", "සංගොපි"],
  ["wd", "අා"],
  ["wd`y", "අාඟ"],
  ["re", "රු"],
  ["rE", "රූ"],
  ["CIu", "ක්\u200Dෂම"],
  ["COdk", "ඣාන"],
  ["tA", "ඒ"],
  ["ta", "ඒ"],
  ["T!", "ඖ"],
  ["W!", "ඌ"],
  ["2026 j¾Ih'", "2026 වර්ෂය."],
  ["wOHdmkh", "අධ්\u200Dයාපනය"],
];

describe("FM Abhaya", () => {
  it.each(FM)("%s → %s", (input, expected) => {
    expect(convertLegacy(input, "fm-abhaya")).toBe(expected.normalize("NFC").replace("අා", "ආ"));
  });

  it("keeps new lines, digits and unknown characters", () => {
    expect(convertLegacy("uu\n12\t€", "fm-abhaya")).toBe("මම\n12\t€");
  });

  it("converts FM punctuation keys", () => {
    expect(convertLegacy("wh\" uu'", "fm-abhaya")).toBe("අය, මම.");
  });
});

describe("DL-Manel", () => {
  it("shares the core layout", () => {
    expect(convertLegacy("Y%S ,xld", "dl-manel")).toBe("ශ්\u200Dරී ලංකා");
    expect(convertLegacy("fmd;a", "dl-manel")).toBe("පොත්");
    expect(convertLegacy("µ", "dl-manel")).toBe("ද්\u200Dය");
    expect(convertLegacy("uu'", "dl-manel")).toBe("මම.");
  });
});

describe("font tables", () => {
  it("lists the supported fonts", () => {
    expect(LEGACY_FONTS.map((f) => f.id)).toEqual(["fm-abhaya", "dl-manel"]);
  });

  it("only produces Sinhala, joiners or ASCII punctuation", () => {
    for (const table of [fm, dl]) {
      for (const [key, value] of Object.entries(table.glyphs)) {
        // eslint-disable-next-line no-misleading-character-class
        expect(value, key).toMatch(/^([඀-෿\u200D\uE000]+|[\p{P}\p{S}]+)$/u);
      }
    }
  });

  it("rejects unknown fonts", () => {
    // @ts-expect-error testing a bad value
    expect(() => convertLegacy("x", "comic-sans")).toThrow(/Unknown font/);
  });
});
