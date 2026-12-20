import { describe, expect, it } from "vitest";
import type { ContentBundle } from "./schema";
import {
  buildCrossLinkMap,
  collectSegmentRefIds,
} from "./cross-link";

function makeBundle(): ContentBundle {
  return {
    strokeOrderRefs: [
      {
        id: "svg-065e5",
        char: "日",
        codepoint: "065e5",
        svgPath: "/kanjivg/065e5.svg",
        strokeCount: 4,
        sourceType: "kanjivg",
        license: "CC BY-SA 3.0",
      },
      {
        id: "svg-0672c",
        char: "本",
        codepoint: "0672c",
        svgPath: "/kanjivg/0672c.svg",
        strokeCount: 5,
        sourceType: "kanjivg",
        license: "CC BY-SA 3.0",
      },
    ],
    kana: [],
    kanji: [
      {
        id: "kanji-n5-nichi",
        char: "日",
        onyomi: ["ニチ"],
        kunyomi: ["ひ"],
        meaning: { id: "hari, matahari", en: "day, sun" },
        strokeCount: 4,
        strokeOrderRefIds: ["svg-065e5"],
        examples: [
          {
            word: "日本",
            reading: "にほん",
            romaji: "nihon",
            meaning: { id: "Jepang", en: "Japan" },
          },
        ],
        jlptLevel: "N5",
        sourceType: "original",
      },
      {
        id: "kanji-n5-hon",
        char: "本",
        onyomi: ["ホン"],
        kunyomi: ["もと"],
        meaning: { id: "buku, asal", en: "book, origin" },
        strokeCount: 5,
        strokeOrderRefIds: ["svg-0672c"],
        examples: [
          {
            word: "本",
            reading: "ほん",
            romaji: "hon",
            meaning: { id: "buku", en: "book" },
          },
        ],
        jlptLevel: "N5",
        sourceType: "original",
      },
    ],
    vocab: [
      {
        id: "vocab-n5-nihon",
        word: "日本",
        reading: "にほん",
        romaji: "nihon",
        meaning: { id: "Jepang", en: "Japan" },
        partOfSpeech: "noun",
        jlptLevel: "N5",
        examples: [
          {
            segments: [{ surface: "日本", reading: "にほん", romaji: "nihon" }],
            translation: { id: "Jepang.", en: "Japan." },
          },
        ],
        sourceType: "original",
      },
    ],
    grammar: [],
    dokkai: [],
    units: [],
    examPackages: [],
  };
}

describe("cross-link resolver", () => {
  it("resolves kanji refId with detail and stroke-order links", () => {
    const map = buildCrossLinkMap(makeBundle(), ["kanji-n5-nichi"], "id");
    expect(map["kanji-n5-nichi"]).toEqual({
      id: "kanji-n5-nichi",
      kind: "kanji",
      term: "日",
      reading: "ニチ / ひ",
      meaning: { id: "hari, matahari", en: "day, sun" },
      href: "/id/kanji/nichi",
      strokeOrderHref: "/id/kanji/nichi",
      relatedKanji: [],
    });
  });

  it("resolves vocab refId and includes related kanji stroke-order links", () => {
    const map = buildCrossLinkMap(makeBundle(), ["vocab-n5-nihon"], "en");
    const entry = map["vocab-n5-nihon"];
    expect(entry).toBeDefined();
    expect(entry?.kind).toBe("vocab");
    expect(entry?.term).toBe("日本");
    expect(entry?.reading).toBe("にほん");
    expect(entry?.href).toBe("/en/vocab/nihon");
    expect(entry?.strokeOrderHref).toBe("/en/kanji/nichi");
    expect(entry?.relatedKanji).toEqual([
      { char: "日", href: "/en/kanji/nichi" },
      { char: "本", href: "/en/kanji/hon" },
    ]);
  });

  it("ignores unknown refIds and deduplicates segment refIds", () => {
    const refs = collectSegmentRefIds([
      { surface: "日本", refId: "vocab-n5-nihon" },
      { surface: "は" },
      { surface: "日本", refId: "vocab-n5-nihon" },
      { surface: "謎", refId: "vocab-n5-missing" },
    ]);
    expect(refs).toEqual(["vocab-n5-nihon", "vocab-n5-missing"]);

    const map = buildCrossLinkMap(makeBundle(), refs, "id");
    expect(Object.keys(map)).toEqual(["vocab-n5-nihon"]);
  });
});
