import { describe, expect, it } from "vitest";
import type { ContentBundle } from "./schema";
import { validateContentBundle } from "./validator";

function makeValidBundle(): ContentBundle {
  return {
    strokeOrderRefs: [
      {
        id: "svg-03042",
        char: "あ",
        codepoint: "03042",
        svgPath: "/kanjivg/03042.svg",
        strokeCount: 3,
        sourceType: "kanjivg",
        license: "CC BY-SA 3.0",
      },
      {
        id: "svg-065e5",
        char: "日",
        codepoint: "065e5",
        svgPath: "/kanjivg/065e5.svg",
        strokeCount: 4,
        sourceType: "kanjivg",
        license: "CC BY-SA 3.0",
      },
    ],
    kana: [
      {
        id: "kana-hira-a",
        script: "hiragana",
        category: "basic",
        char: "あ",
        romaji: "a",
        row: "a",
        col: "a",
        strokeOrderRefIds: ["svg-03042"],
        examples: [
          {
            word: "あさ",
            reading: "あさ",
            romaji: "asa",
            meaning: { id: "pagi", en: "morning" },
            refId: "vocab-asa",
          },
        ],
        audio: {
          url: "https://cdn.example.com/audio/a.mp3",
          durationSec: 1.2,
        },
        tier: "free",
        sourceType: "original",
      },
    ],
    kanji: [
      {
        id: "kanji-nichi",
        char: "日",
        onyomi: ["ニチ", "ジツ"],
        kunyomi: ["ひ", "か"],
        meaning: { id: "hari; matahari", en: "day; sun" },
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
        tier: "free",
        sourceType: "original",
      },
    ],
    vocab: [
      {
        id: "vocab-asa",
        word: "朝",
        reading: "あさ",
        romaji: "asa",
        meaning: { id: "pagi", en: "morning" },
        partOfSpeech: "noun",
        jlptLevel: "N5",
        examples: [
          {
            segments: [
              {
                surface: "朝",
                reading: "あさ",
                romaji: "asa",
                refId: "vocab-asa",
              },
            ],
            translation: { id: "Pagi hari.", en: "Morning." },
          },
        ],
        audio: {
          url: "https://cdn.example.com/audio/asa.mp3",
        },
        tier: "free",
        sourceType: "original",
      },
    ],
    grammar: [
      {
        id: "grammar-wa",
        pattern: "〜は〜です",
        title: { id: "Partikel Topik は", en: "Topic particle wa" },
        explanation: { id: "Menandai topik kalimat.", en: "Marks the sentence topic." },
        examples: [
          {
            segments: [
              {
                surface: "朝",
                reading: "あさ",
                romaji: "asa",
                refId: "vocab-asa",
              },
            ],
            translation: { id: "Ini pagi.", en: "It is morning." },
          },
        ],
        jlptLevel: "N5",
        tier: "free",
        sourceType: "original",
      },
    ],
    dokkai: [
      {
        id: "dokkai-morning",
        title: { id: "Pagi di Rumah", en: "Morning at Home" },
        segments: [
          {
            surface: "朝",
            reading: "あさ",
            romaji: "asa",
            refId: "kanji-nichi",
          },
        ],
        translation: { id: "Pagi yang tenang.", en: "A calm morning." },
        questions: [
          {
            id: "q-dokkai-1",
            type: "reading",
            prompt: { id: "Kapan waktunya?", en: "What time is it?" },
            options: [
              { id: "opt-a", label: { id: "Pagi", en: "Morning" } },
              { id: "opt-b", label: { id: "Malam", en: "Night" } },
            ],
            answerOptionId: "opt-a",
            explanation: { id: "Teks menyebut pagi.", en: "The text says morning." },
            refIds: ["vocab-asa"],
          },
        ],
        jlptLevel: "N5",
        tier: "free",
        sourceType: "original",
      },
    ],
    examPackages: [
      {
        id: "exam-jlpt-n5-mini",
        examType: "jlpt",
        title: { id: "Simulasi Mini JLPT N5", en: "JLPT N5 Mini Mock Exam" },
        description: { id: "Latihan singkat.", en: "Short practice." },
        scaleMax: 180,
        passingScore: 80,
        lockSectionBackNavigation: true,
        sections: [
          {
            id: "sec-vocab",
            title: { id: "Kosakata", en: "Vocabulary" },
            kind: "vocab-kanji",
            timeLimitSec: 300,
            allowFlag: false,
            questions: [
              {
                id: "q-exam-1",
                type: "vocab",
                prompt: { id: "Arti あさ?", en: "Meaning of asa?" },
                options: [
                  { id: "a", label: { id: "Pagi", en: "Morning" } },
                  { id: "b", label: { id: "Sore", en: "Afternoon" } },
                ],
                answerOptionId: "a",
                explanation: { id: "あさ berarti pagi.", en: "asa means morning." },
              },
            ],
          },
        ],
        tier: "free",
        sourceType: "original",
      },
    ],
  };
}

const VALID_SVGS = new Set(["/kanjivg/03042.svg", "/kanjivg/065e5.svg"]);

describe("validateContentBundle", () => {
  it("accepts a valid bundle with no errors or warnings", () => {
    const result = validateContentBundle(makeValidBundle(), {
      availableSvgPaths: VALID_SVGS,
    });

    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
  });

  it("rejects duplicate IDs within and across collections", () => {
    const bundle = makeValidBundle();
    bundle.vocab[0].id = bundle.kana[0].id;
    bundle.kana.push({ ...bundle.kana[0] });

    const result = validateContentBundle(bundle, {
      availableSvgPaths: VALID_SVGS,
    });

    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.code === "duplicate_id")).toBe(true);
  });

  it("rejects empty or whitespace-only Indonesian text", () => {
    const bundle = makeValidBundle();
    bundle.kana[0].examples[0].meaning.id = "   ";

    const result = validateContentBundle(bundle, {
      availableSvgPaths: VALID_SVGS,
    });

    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.code === "empty_id_text")).toBe(true);
  });

  it("rejects missing cross-link references", () => {
    const bundle = makeValidBundle();
    bundle.dokkai[0].segments[0].refId = "vocab-does-not-exist";
    bundle.grammar[0].examples[0].segments[0].refId = "kanji-does-not-exist";

    const result = validateContentBundle(bundle, {
      availableSvgPaths: VALID_SVGS,
    });

    expect(result.valid).toBe(false);
    expect(
      result.errors.some(
        (e) =>
          e.code === "missing_cross_link" &&
          e.message.includes("vocab-does-not-exist"),
      ),
    ).toBe(true);
    expect(
      result.errors.some(
        (e) =>
          e.code === "missing_cross_link" &&
          e.message.includes("kanji-does-not-exist"),
      ),
    ).toBe(true);
  });

  it("rejects characters without stroke order refs or missing SVG files on disk", () => {
    const bundle = makeValidBundle();
    bundle.kanji[0].strokeOrderRefIds = ["svg-missing"];

    const result = validateContentBundle(bundle, {
      availableSvgPaths: new Set(["/kanjivg/03042.svg"]),
    });

    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.code === "missing_stroke_order")).toBe(
      true,
    );
  });

  it("rejects mismatched stroke order codepoint and SVG path", () => {
    const bundle = makeValidBundle();
    bundle.strokeOrderRefs[0].codepoint = "03044";

    const result = validateContentBundle(bundle, {
      availableSvgPaths: VALID_SVGS,
    });

    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.code === "missing_stroke_order")).toBe(
      true,
    );
  });

  it("rejects mismatched stroke order char and kanji strokeCount totals", () => {
    const bundle = makeValidBundle();
    bundle.strokeOrderRefs[0].char = "い";
    bundle.kanji[0].strokeCount = 99;

    const result = validateContentBundle(bundle, {
      availableSvgPaths: VALID_SVGS,
    });

    expect(result.valid).toBe(false);
    expect(
      result.errors.filter((e) => e.code === "missing_stroke_order").length,
    ).toBeGreaterThanOrEqual(2);
  });

  it("rejects invalid answer keys and duplicate option IDs", () => {
    const bundle = makeValidBundle();
    bundle.examPackages[0].sections[0].questions[0].answerOptionId = "z";
    bundle.dokkai[0].questions[0].options[1].id = "opt-a";

    const result = validateContentBundle(bundle, {
      availableSvgPaths: VALID_SVGS,
    });

    expect(result.valid).toBe(false);
    expect(
      result.errors.filter((e) => e.code === "invalid_answer_key").length,
    ).toBeGreaterThanOrEqual(2);
  });

  it("rejects invalid schema enum or numeric values", () => {
    const bundle = makeValidBundle();
    (bundle.kana[0] as { script: string }).script = "latin";
    bundle.strokeOrderRefs[0].strokeCount = 0;

    const result = validateContentBundle(bundle, {
      availableSvgPaths: VALID_SVGS,
    });

    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.code === "schema_error")).toBe(true);
  });

  it("emits non-blocking warnings for missing English translations and missing audio URLs", () => {
    const bundle = makeValidBundle();
    delete bundle.vocab[0].meaning.en;
    bundle.grammar[0].title.en = "   ";
    delete bundle.kana[0].audio?.url;
    bundle.examPackages[0].sections.push({
      id: "sec-listening",
      title: { id: "Listening", en: "Listening" },
      kind: "listening",
      timeLimitSec: 180,
      allowFlag: false,
      questions: [
        {
          id: "q-listen-1",
          type: "listening",
          prompt: { id: "Dengarkan.", en: "Listen." },
          options: [
            { id: "l-a", label: { id: "A", en: "A" } },
            { id: "l-b", label: { id: "B", en: "B" } },
          ],
          answerOptionId: "l-a",
          explanation: { id: "Pembahasan.", en: "Explanation." },
        },
      ],
    });

    const result = validateContentBundle(bundle, {
      availableSvgPaths: VALID_SVGS,
    });

    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(
      result.warnings.filter((w) => w.code === "missing_en_translation").length,
    ).toBe(2);
    expect(
      result.warnings.filter((w) => w.code === "missing_audio_url").length,
    ).toBe(2);
  });
});
