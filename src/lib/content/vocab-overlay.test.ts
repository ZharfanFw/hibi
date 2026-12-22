import { describe, expect, it } from "vitest";
import type { VocabEntry } from "./schema";
import { applyVocabOverlay } from "./vocab-overlay";

function makeImportedVocab(overrides: Partial<VocabEntry> = {}): VocabEntry {
  return {
    id: "vocab-n5-ichi",
    word: "一",
    reading: "いち",
    romaji: "ichi",
    meaning: { id: "satu (draft)", en: "one" },
    partOfSpeech: "noun",
    jlptLevel: "N5",
    examples: [
      {
        segments: [{ surface: "一です。" }],
        translation: { id: "Ini adalah satu.", en: "This is one." },
      },
    ],
    sourceType: "jmdict",
    provenance: {
      source: "jmdict",
      sourceId: "1163770",
      license: "CC BY-SA 4.0",
      importedAt: "2026-01-01T00:00:00.000Z",
    },
    translationStatus: { id: "draft", en: "reviewed" },
    ...overrides,
  };
}

describe("applyVocabOverlay", () => {
  it("applies curated overrides while preserving JMdict provenance and immutability", () => {
    const raw = [makeImportedVocab()];
    const merged = applyVocabOverlay(raw, {
      "vocab-n5-ichi": {
        meaning: { id: "satu", en: "one" },
        examples: [
          {
            segments: [{ surface: "一人です。" }],
            translation: { id: "Saya sendirian.", en: "I am alone." },
          },
        ],
        translationStatus: { id: "reviewed", en: "reviewed" },
        partOfSpeech: "counter",
        tier: "free",
      },
    });

    expect(merged[0].meaning.id).toBe("satu");
    expect(merged[0].examples[0].translation.id).toBe("Saya sendirian.");
    expect(merged[0].translationStatus?.id).toBe("reviewed");
    expect(merged[0].partOfSpeech).toBe("counter");
    expect(merged[0].tier).toBe("free");
    expect(merged[0].sourceType).toBe("jmdict");
    expect(merged[0].provenance).toEqual(raw[0].provenance);
    // Original raw array entry remains unmutated
    expect(raw[0].meaning.id).toBe("satu (draft)");
    expect(raw[0].translationStatus?.id).toBe("draft");
  });

  it("returns untouched entries when no overlay exists", () => {
    const raw = [makeImportedVocab()];
    const merged = applyVocabOverlay(raw, {});
    expect(merged[0]).toBe(raw[0]);
  });
});
