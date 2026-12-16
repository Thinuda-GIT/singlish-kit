import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { convertLegacy } from "../src/legacy/convert.js";
import { normalize } from "../src/normalize.js";
import { transliterate } from "../src/translit/engine.js";
import { slugify, toSinglish } from "../src/translit/reverse.js";

const singlishLike = fc
  .array(fc.constantFrom(..."aeiouAEIOUkgcjtdnpbmyrlwvshLNTDfzxH|. ,1"), { maxLength: 40 })
  .map((chars) => chars.join(""));

describe("properties", () => {
  it("never throws and always returns NFC", () => {
    fc.assert(
      fc.property(fc.string(), (s) => {
        const out = transliterate(s);
        expect(out).toBe(out.normalize("NFC"));
      }),
    );
  });

  it("round-trips anything transliterate produces", () => {
    fc.assert(
      fc.property(singlishLike, (s) => {
        const sinhala = transliterate(s);
        expect(transliterate(toSinglish(sinhala))).toBe(sinhala);
      }),
      { numRuns: 2000 },
    );
  });

  it("normalize is idempotent", () => {
    fc.assert(
      fc.property(fc.string({ unit: fc.constantFrom(..."කරය්\u200Dාෙිුංඅඑ \u200D") }), (s) => {
        expect(normalize(normalize(s))).toBe(normalize(s));
      }),
    );
  });

  it("slugs only contain safe characters", () => {
    fc.assert(
      fc.property(fc.string(), (s) => {
        expect(slugify(s)).toMatch(/^([a-z0-9]+(-[a-z0-9]+)*)?$/);
      }),
    );
  });

  it("legacy conversion never throws", () => {
    fc.assert(
      fc.property(fc.string(), (s) => {
        convertLegacy(s, "fm-abhaya");
        convertLegacy(s, "dl-manel");
      }),
    );
  });
});
