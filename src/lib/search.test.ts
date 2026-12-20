import { describe, expect, it } from "vitest";
import type { ContentBundle } from "@/lib/content/schema";
import { buildSearchIndex, searchIndex } from "./search";

function makeBundle(): ContentBundle {
  return {
    strokeOrderRefs: [],
    kana: [
      {
        id: "kana-h-a",
        script: "hiragana",
        category: "basic",
        char: "あ",
        romaji: "a",
        row: "a",
        col: "a",
        strokeOrderRefIds: [],
        examples: [
          {
            word: "あさ",
            reading: "あさ",
            romaji: "asa",
            meaning: { id: "pagi", en: "morning" },
          },
        ],
        sourceType: "original",
      },
      {
        id: "kana-k-a",
        script: "katakana",
        category: "basic",
        char: "ア",
        romaji: "a",
        row: "a",
        col: "a",
        strokeOrderRefIds: [],
        examples: [
          {
            word: "アイス",
            reading: "あいす",
            romaji: "aisu",
            meaning: { id: "es krim", en: "ice cream" },
          },
        ],
        sourceType: "original",
      },
    ],
    kanji: [
      {
        id: "kanji-n5-nichi",
        char: "日",
        onyomi: ["ニチ", "ジツ"],
        kunyomi: ["ひ", "-び", "-か"],
        meaning: { id: "hari, matahari", en: "day, sun" },
        strokeCount: 4,
        strokeOrderRefIds: [],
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
        id: "kanji-n5-mizu",
        char: "水",
        onyomi: ["スイ"],
        kunyomi: ["みず"],
        meaning: { id: "air", en: "water" },
        strokeCount: 4,
        strokeOrderRefIds: [],
        examples: [
          {
            word: "水",
            reading: "みず",
            romaji: "mizu",
            meaning: { id: "air", en: "water" },
          },
        ],
        jlptLevel: "N5",
        sourceType: "original",
      },
    ],
    vocab: [
      {
        id: "vocab-n5-mizu",
        word: "水",
        reading: "みず",
        romaji: "mizu",
        meaning: { id: "air", en: "water" },
        partOfSpeech: "noun",
        jlptLevel: "N5",
        examples: [
          {
            segments: [{ surface: "水", reading: "みず", romaji: "mizu" }],
            translation: { id: "Air.", en: "Water." },
          },
        ],
        sourceType: "original",
      },
      {
        id: "vocab-n5-taberu",
        word: "食べる",
        reading: "たべる",
        romaji: "taberu",
        meaning: { id: "makan", en: "to eat" },
        partOfSpeech: "ichidan-verb",
        jlptLevel: "N5",
        examples: [
          {
            segments: [{ surface: "食べる", reading: "たべる", romaji: "taberu" }],
            translation: { id: "Makan.", en: "Eat." },
          },
        ],
        sourceType: "original",
      },
      {
        id: "vocab-n5-mizuumi",
        word: "湖",
        reading: "みずうみ",
        romaji: "mizuumi",
        meaning: { id: "danau (air luas)", en: "lake (large water)" },
        partOfSpeech: "noun",
        jlptLevel: "N5",
        examples: [
          {
            segments: [{ surface: "湖", reading: "みずうみ", romaji: "mizuumi" }],
            translation: { id: "Danau.", en: "Lake." },
          },
        ],
        sourceType: "original",
      },
    ],
    grammar: [
      {
        id: "grammar-n5-desu",
        pattern: "〜です",
        title: { id: "Kopula sopan (adalah)", en: "Polite copula (is/am/are)" },
        explanation: {
          id: "Dipakai untuk menutup kalimat sopan dengan kata benda atau kata sifat na.",
          en: "Used to end polite sentences with nouns or na-adjectives.",
        },
        examples: [
          {
            segments: [{ surface: "学生です", reading: "がくせいです", romaji: "gakusei desu" }],
            translation: { id: "Saya pelajar.", en: "I am a student." },
          },
        ],
        jlptLevel: "N5",
        sourceType: "original",
      },
      {
        id: "grammar-n5-wo",
        pattern: "〜を",
        title: { id: "Partikel objek langsung", en: "Direct object particle" },
        explanation: {
          id: "Menandai objek langsung dari kata kerja transitif.",
          en: "Marks the direct object of a transitive verb.",
        },
        examples: [
          {
            segments: [{ surface: "水を飲みます", reading: "みずをのみます", romaji: "mizu wo nomimasu" }],
            translation: { id: "Minum air.", en: "Drink water." },
          },
        ],
        jlptLevel: "N5",
        sourceType: "original",
      },
    ],
    dokkai: [],
    units: [],
    examPackages: [],
  };
}

describe("search index and matcher", () => {
  it("builds serializable index entries for kana, kanji, vocab, and grammar", () => {
    const index = buildSearchIndex(makeBundle());
    expect(index.version).toBe(1);
    expect(index.items.map((item) => item.id)).toEqual([
      "kana-h-a",
      "kana-k-a",
      "kanji-n5-nichi",
      "kanji-n5-mizu",
      "vocab-n5-mizu",
      "vocab-n5-taberu",
      "vocab-n5-mizuumi",
      "grammar-n5-desu",
      "grammar-n5-wo",
    ]);
  });

  it("matches by kanji character and ranks exact match above partial matches", () => {
    const index = buildSearchIndex(makeBundle());
    const results = searchIndex(index, "水");
    expect(results.length).toBeGreaterThanOrEqual(2);
    const topIds = results.slice(0, 2).map((r) => r.id);
    expect(topIds).toContain("kanji-n5-mizu");
    expect(topIds).toContain("vocab-n5-mizu");
  });

  it("matches by hiragana, katakana, and romaji with prefix ranking", () => {
    const index = buildSearchIndex(makeBundle());

    expect(searchIndex(index, "あ").map((r) => r.id)).toContain("kana-h-a");
    expect(searchIndex(index, "ア").map((r) => r.id)).toContain("kana-k-a");

    const mizuResults = searchIndex(index, "mizu");
    expect(mizuResults[0]?.id).toBe("vocab-n5-mizu");
    expect(mizuResults.map((r) => r.id)).toContain("kanji-n5-mizu");
    expect(mizuResults.map((r) => r.id)).toContain("vocab-n5-mizuumi");
  });

  it("matches Indonesian and English meanings case-insensitively and ranks exact above substring", () => {
    const index = buildSearchIndex(makeBundle());

    const idResults = searchIndex(index, "AIR");
    expect(idResults[0]?.id).toMatch(/mizu$/);
    expect(idResults.map((r) => r.id)).toContain("vocab-n5-mizuumi");

    const enResults = searchIndex(index, "water");
    expect(enResults[0]?.id).toMatch(/mizu$/);
    expect(enResults.map((r) => r.id)).toContain("vocab-n5-mizuumi");
  });

  it("matches bunpou grammar patterns with or without wave dash", () => {
    const index = buildSearchIndex(makeBundle());

    expect(searchIndex(index, "〜です")[0]?.id).toBe("grammar-n5-desu");
    expect(searchIndex(index, "です")[0]?.id).toBe("grammar-n5-desu");
    expect(searchIndex(index, "partikel")[0]?.id).toBe("grammar-n5-wo");
  });

  it("filters by kind and respects limit and empty query", () => {
    const index = buildSearchIndex(makeBundle());

    expect(searchIndex(index, "   ")).toEqual([]);
    expect(searchIndex(index, "mizu", { kind: "kanji" }).map((r) => r.id)).toEqual([
      "kanji-n5-mizu",
    ]);
    expect(searchIndex(index, "a", { limit: 2 }).length).toBeLessThanOrEqual(2);
  });
});
