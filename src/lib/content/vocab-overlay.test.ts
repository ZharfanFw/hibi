import { describe, expect, it } from "vitest";
import { applyKanjiOverlay, type KanjiOverlayEntry } from "./kanji-overlay";
import type { KanjiEntry, VocabEntry } from "./schema";
import { applyVocabOverlay } from "./vocab-overlay";

function makeImportedKanji(overrides: Partial<KanjiEntry> = {}): KanjiEntry {
  return {
    id: "kanji-n4-naosu",
    char: "直",
    onyomi: ["チョク", "ジキ"],
    kunyomi: ["なお.す", "なお.る"],
    meaning: { id: "lurus (draft)", en: "straight" },
    strokeCount: 8,
    strokeOrderRefIds: ["svg-076f4"],
    examples: [
      {
        word: "直す",
        reading: "なおす",
        romaji: "naosu",
        meaning: { id: "memperbaiki (draft)", en: "to fix" },
      },
    ],
    jlptLevel: "N4",
    sourceType: "kanjidic2",
    provenance: {
      source: "kanjidic2",
      sourceId: "76f4",
      license: "CC BY-SA 4.0",
      importedAt: "2026-01-01T00:00:00.000Z",
    },
    translationStatus: { id: "draft", en: "reviewed" },
    ...overrides,
  };
}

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

describe("applyKanjiOverlay", () => {
  it("applies curated overrides while preserving KANJIDIC2 identity, provenance, and immutability", () => {
    const raw = [makeImportedKanji()];
    const rogueOverride = {
      meaning: { id: "memperbaiki, langsung", en: "fix, straight" },
      examples: [
        {
          word: "直す",
          reading: "なおす",
          romaji: "naosu",
          meaning: { id: "memperbaiki", en: "to fix" },
          refId: "vocab-n4-naosu",
        },
      ],
      translationStatus: { id: "reviewed", en: "reviewed" },
      tier: "free",
      id: "kanji-n4-hijacked",
      char: "悪",
      onyomi: ["アク"],
      kunyomi: ["わる.い"],
      strokeOrderRefIds: ["svg-060aa"],
      provenance: {
        source: "jmdict",
        sourceId: "hijacked",
        license: "none",
        importedAt: "1999-01-01",
      },
    } as unknown as KanjiOverlayEntry;

    const merged = applyKanjiOverlay(raw, { "kanji-n4-naosu": rogueOverride });

    expect(merged[0].id).toBe("kanji-n4-naosu");
    expect(merged[0].char).toBe("直");
    expect(merged[0].onyomi).toEqual(["チョク", "ジキ"]);
    expect(merged[0].kunyomi).toEqual(["なお.す", "なお.る"]);
    expect(merged[0].strokeOrderRefIds).toEqual(["svg-076f4"]);
    expect(merged[0].provenance).toEqual(raw[0].provenance);
    expect(merged[0].meaning.id).toBe("memperbaiki, langsung");
    expect(merged[0].translationStatus?.id).toBe("reviewed");
    expect(merged[0].tier).toBe("free");

    // Mutating cloned arrays/objects on merged entry must not affect source entry.
    merged[0].onyomi.push("MUTATED");
    merged[0].kunyomi.push("mutated");
    merged[0].strokeOrderRefIds.push("svg-mutated");
    if (merged[0].provenance) merged[0].provenance.license = "MUTATED";
    expect(raw[0].onyomi).toEqual(["チョク", "ジキ"]);
    expect(raw[0].kunyomi).toEqual(["なお.す", "なお.る"]);
    expect(raw[0].strokeOrderRefIds).toEqual(["svg-076f4"]);
    expect(raw[0].provenance?.license).toBe("CC BY-SA 4.0");
    expect(raw[0].meaning.id).toBe("lurus (draft)");
    expect(raw[0].translationStatus?.id).toBe("draft");
  });

  it("returns untouched entry references when no overlay exists", () => {
    const raw = [makeImportedKanji()];
    const merged = applyKanjiOverlay(raw, {});
    expect(merged[0]).toBe(raw[0]);
  });
});
