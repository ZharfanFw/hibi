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
    units: [],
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
    const bundle = makeValidBundle();
    bundle.units = [
      {
        id: "n5-s1-u01-fixture",
        slug: "fixture",
        order: 1,
        level: "N5",
        title: { id: "Unit Uji", en: "Fixture Unit" },
        summary: { id: "Ringkasan unit uji.", en: "Fixture unit summary." },
        estimatedMinutes: 15,
        kanjiIds: bundle.kanji.map((item) => item.id),
        vocabIds: bundle.vocab.map((item) => item.id),
        grammarIds: bundle.grammar.map((item) => item.id),
        dokkaiIds: bundle.dokkai.map((item) => item.id),
        miniCheck: [
          {
            id: "q-fixture-1",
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
        sourceType: "original",
      },
    ];
    const result = validateContentBundle(bundle, {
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

    bundle.units = [
      {
        id: "n5-s1-u01-fixture",
        slug: "fixture",
        order: 1,
        level: "N5",
        title: { id: "Unit Uji", en: "Fixture Unit" },
        summary: { id: "Ringkasan.", en: "Summary." },
        estimatedMinutes: 15,
        kanjiIds: bundle.kanji.map((item) => item.id),
        vocabIds: bundle.vocab.map((item) => item.id),
        grammarIds: bundle.grammar.map((item) => item.id),
        dokkaiIds: bundle.dokkai.map((item) => item.id),
        miniCheck: [
          {
            id: "q-fixture-warn-1",
            type: "vocab",
            prompt: { id: "Pilih.", en: "Choose." },
            options: [
              { id: "a", label: { id: "A", en: "A" } },
              { id: "b", label: { id: "B", en: "B" } },
            ],
            answerOptionId: "a",
            explanation: { id: "A.", en: "A." },
          },
        ],
        sourceType: "original",
      },
    ];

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

  it("rejects missing Unit references across all four content collections", () => {
    const bundle = makeValidBundle();
    const baseUnit = {
      id: "unit-1",
      slug: "unit-1",
      order: 1,
      level: "N5" as const,
      title: { id: "Unit 1", en: "Unit 1" },
      summary: { id: "Ringkasan.", en: "Summary." },
      estimatedMinutes: 15,
      kanjiIds: ["kanji-missing"],
      vocabIds: ["vocab-missing"],
      grammarIds: ["grammar-missing"],
      dokkaiIds: ["dokkai-missing"],
      miniCheck: [
        {
          id: "unit-q1",
          type: "vocab" as const,
          prompt: { id: "Apa arti 朝?", en: "What does 朝 mean?" },
          options: [
            { id: "a", label: { id: "Pagi", en: "Morning" } },
            { id: "b", label: { id: "Malam", en: "Night" } },
          ],
          answerOptionId: "a",
          explanation: { id: "朝 berarti pagi.", en: "朝 means morning." },
        },
      ],
      sourceType: "original" as const,
    };
    bundle.units.push(baseUnit);

    const result = validateContentBundle(bundle, {
      availableSvgPaths: VALID_SVGS,
    });

    expect(result.valid).toBe(false);
    const missingRefs = result.errors.filter(
      (e) => e.code === "missing_unit_reference",
    );
    expect(missingRefs).toHaveLength(4);
    expect(missingRefs.map((e) => e.message).join(" ")).toContain(
      "kanji-missing",
    );
    expect(missingRefs.map((e) => e.message).join(" ")).toContain(
      "vocab-missing",
    );
    expect(missingRefs.map((e) => e.message).join(" ")).toContain(
      "grammar-missing",
    );
    expect(missingRefs.map((e) => e.message).join(" ")).toContain(
      "dokkai-missing",
    );
  });

  it("rejects invalid miniCheck questions with fewer than two options or mismatched answerOptionId", () => {
    const bundle = makeValidBundle();
    bundle.units.push({
      id: "unit-1",
      slug: "unit-1",
      order: 1,
      level: "N5",
      title: { id: "Unit 1", en: "Unit 1" },
      summary: { id: "Ringkasan.", en: "Summary." },
      estimatedMinutes: 15,
      kanjiIds: ["kanji-nichi"],
      vocabIds: ["vocab-asa"],
      grammarIds: ["grammar-wa"],
      dokkaiIds: ["dokkai-morning"],
      miniCheck: [
        {
          id: "unit-q1",
          type: "vocab",
          prompt: { id: "Apa arti 朝?", en: "What does 朝 mean?" },
          options: [
            { id: "a", label: { id: "Pagi", en: "Morning" } },
            { id: "b", label: { id: "Malam", en: "Night" } },
          ],
          answerOptionId: "z",
          explanation: { id: "朝 berarti pagi.", en: "朝 means morning." },
        },
        {
          id: "unit-q2",
          type: "vocab",
          prompt: { id: "Apa arti 夜?", en: "What does 夜 mean?" },
          options: [{ id: "a", label: { id: "Malam", en: "Night" } }],
          answerOptionId: "a",
          explanation: { id: "夜 berarti malam.", en: "夜 means night." },
        },
      ],
      sourceType: "original",
    });

    const result = validateContentBundle(bundle, {
      availableSvgPaths: VALID_SVGS,
    });

    expect(result.valid).toBe(false);
    expect(
      result.errors.filter((e) => e.code === "invalid_answer_key").length,
    ).toBeGreaterThanOrEqual(2);
  });

  it("rejects duplicate Unit and miniCheck IDs", () => {
    const bundle = makeValidBundle();
    const unit = {
      id: "unit-1",
      slug: "unit-1",
      order: 1,
      level: "N5" as const,
      title: { id: "Unit 1", en: "Unit 1" },
      summary: { id: "Ringkasan.", en: "Summary." },
      estimatedMinutes: 15,
      kanjiIds: [],
      vocabIds: [],
      grammarIds: [],
      dokkaiIds: [],
      miniCheck: [
        {
          id: "kana-hira-a",
          type: "vocab" as const,
          prompt: { id: "Pertanyaan?", en: "Question?" },
          options: [
            { id: "a", label: { id: "A", en: "A" } },
            { id: "b", label: { id: "B", en: "B" } },
          ],
          answerOptionId: "a",
          explanation: { id: "Penjelasan.", en: "Explanation." },
        },
      ],
      sourceType: "original" as const,
    };
    bundle.units.push(unit, { ...unit, slug: "unit-1-dup", order: 2 });

    const result = validateContentBundle(bundle, {
      availableSvgPaths: VALID_SVGS,
    });

    expect(result.valid).toBe(false);
    expect(
      result.errors.filter((e) => e.code === "duplicate_id").length,
    ).toBeGreaterThanOrEqual(2);
  });

  it("rejects duplicate Unit slugs", () => {
    const bundle = makeValidBundle();
    const baseUnit = {
      slug: "shared-slug",
      order: 1,
      level: "N5" as const,
      title: { id: "Unit", en: "Unit" },
      summary: { id: "Ringkasan.", en: "Summary." },
      estimatedMinutes: 15,
      kanjiIds: [],
      vocabIds: [],
      grammarIds: [],
      dokkaiIds: [],
      miniCheck: [
        {
          id: "unit-slug-q1",
          type: "vocab" as const,
          prompt: { id: "Pertanyaan?", en: "Question?" },
          options: [
            { id: "a", label: { id: "A", en: "A" } },
            { id: "b", label: { id: "B", en: "B" } },
          ],
          answerOptionId: "a",
          explanation: { id: "Penjelasan.", en: "Explanation." },
        },
      ],
      sourceType: "original" as const,
    };
    bundle.units.push(
      { ...baseUnit, id: "unit-slug-1" },
      {
        ...baseUnit,
        id: "unit-slug-2",
        order: 2,
        miniCheck: [{ ...baseUnit.miniCheck[0], id: "unit-slug-q2" }],
      },
    );

    const result = validateContentBundle(bundle, {
      availableSvgPaths: VALID_SVGS,
    });

    expect(result.valid).toBe(false);
    expect(
      result.errors.some(
        (e) => e.code === "duplicate_slug" && e.path === "units[1].slug",
      ),
    ).toBe(true);
  });

  it("accepts a valid Unit and complete non-original provenance", () => {
    const bundle = makeValidBundle();
    bundle.vocab[0].sourceType = "jmdict";
    bundle.vocab[0].provenance = {
      source: "jmdict",
      sourceId: "1358280",
      license: "CC BY-SA 4.0",
      importedAt: "2026-12-21T00:00:00.000Z",
    };
    bundle.units.push({
      id: "n5-u01-valid",
      slug: "valid",
      order: 1,
      level: "N5",
      title: { id: "Unit Valid", en: "Valid Unit" },
      summary: { id: "Ringkasan.", en: "Summary." },
      estimatedMinutes: 15,
      kanjiIds: ["kanji-nichi"],
      vocabIds: ["vocab-asa"],
      grammarIds: ["grammar-wa"],
      dokkaiIds: ["dokkai-morning"],
      miniCheck: [
        {
          id: "unit-valid-q1",
          type: "vocab",
          prompt: { id: "Apa arti 朝?", en: "What does 朝 mean?" },
          options: [
            { id: "a", label: { id: "Pagi", en: "Morning" } },
            { id: "b", label: { id: "Malam", en: "Night" } },
          ],
          answerOptionId: "a",
          explanation: { id: "朝 berarti pagi.", en: "朝 means morning." },
        },
      ],
      sourceType: "original",
    });

    const result = validateContentBundle(bundle, {
      availableSvgPaths: VALID_SVGS,
    });

    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it("rejects non-original entries without complete provenance", () => {
    const bundle = makeValidBundle();
    bundle.vocab[0].sourceType = "jmdict";
    bundle.kanji[0].sourceType = "kanjidic2";
    bundle.kanji[0].provenance = {
      source: "kanjidic2",
      sourceId: "1201",
      license: "CC BY-SA 4.0",
      importedAt: "2026-12-21T00:00:00.000Z",
    };
    bundle.dokkai[0].sourceType = "jmdict";
    bundle.dokkai[0].provenance = {
      source: "jmdict",
      sourceId: "12345",
      license: "   ",
      importedAt: "2026-12-21T00:00:00.000Z",
    };

    const result = validateContentBundle(bundle, {
      availableSvgPaths: VALID_SVGS,
    });

    expect(result.valid).toBe(false);
    const missingProvenance = result.errors.filter(
      (e) => e.code === "missing_provenance",
    );
    expect(missingProvenance).toHaveLength(2);
    expect(missingProvenance.map((e) => e.itemId).sort()).toEqual([
      "dokkai-morning",
      "vocab-asa",
    ]);
  });

  it("rejects empty Indonesian text in Unit and exam section titles", () => {
    const bundle = makeValidBundle();
    bundle.examPackages[0].sections[0].title.id = "   ";
    bundle.units.push({
      id: "unit-empty-title",
      slug: "empty-title",
      order: 1,
      level: "N5",
      title: { id: "  ", en: "Empty title" },
      summary: { id: "Ringkasan.", en: "Summary." },
      estimatedMinutes: 15,
      kanjiIds: [],
      vocabIds: [],
      grammarIds: [],
      dokkaiIds: [],
      miniCheck: [
        {
          id: "unit-empty-title-q1",
          type: "vocab",
          prompt: { id: "Pertanyaan?", en: "Question?" },
          options: [
            { id: "a", label: { id: "A", en: "A" } },
            { id: "b", label: { id: "B", en: "B" } },
          ],
          answerOptionId: "a",
          explanation: { id: "Penjelasan.", en: "Explanation." },
        },
      ],
      sourceType: "original",
    });

    const result = validateContentBundle(bundle, {
      availableSvgPaths: VALID_SVGS,
    });

    expect(result.valid).toBe(false);
    expect(
      result.errors.some(
        (e) =>
          e.code === "empty_id_text" &&
          e.path.includes("examPackages[0].sections[0].title.id"),
      ),
    ).toBe(true);
    expect(
      result.errors.some(
        (e) =>
          e.code === "empty_id_text" &&
          e.path.includes("units[0].title.id"),
      ),
    ).toBe(true);
  });

  it("rejects N5 draft Indonesian translations as blocking errors", () => {
    const bundle = makeValidBundle();
    bundle.vocab[0].translationStatus = { id: "draft", en: "draft" };
    bundle.units = [
      {
        id: "n5-s1-u01-fixture",
        slug: "fixture",
        order: 1,
        level: "N5",
        title: { id: "Unit Uji", en: "Fixture Unit" },
        summary: { id: "Ringkasan.", en: "Summary." },
        estimatedMinutes: 15,
        kanjiIds: bundle.kanji.map((item) => item.id),
        vocabIds: bundle.vocab.map((item) => item.id),
        grammarIds: bundle.grammar.map((item) => item.id),
        dokkaiIds: bundle.dokkai.map((item) => item.id),
        miniCheck: [
          {
            id: "q-fixture-draft-1",
            type: "vocab",
            prompt: { id: "Pilih.", en: "Choose." },
            options: [
              { id: "a", label: { id: "A", en: "A" } },
              { id: "b", label: { id: "B", en: "B" } },
            ],
            answerOptionId: "a",
            explanation: { id: "A.", en: "A." },
          },
        ],
        sourceType: "original",
      },
    ];

    const result = validateContentBundle(bundle, {
      availableSvgPaths: VALID_SVGS,
    });

    expect(result.valid).toBe(false);
    expect(
      result.errors.filter((e) => e.code === "draft_translation" && e.itemId === bundle.vocab[0].id),
    ).toHaveLength(1);
    expect(
      result.warnings.filter((w) => w.code === "draft_translation"),
    ).toEqual([]);
  });

  it("keeps N3 draft translations as non-blocking warnings and checks grammar example audio files on disk", () => {
    const bundle = makeValidBundle();
    bundle.vocab[0].jlptLevel = "N3";
    bundle.vocab[0].translationStatus = { id: "draft", en: "draft" };
    bundle.grammar[0].examples[0].audio = { url: "/audio/grammar/missing.mp3" };
    bundle.units = [
      {
        id: "n5-s1-u01-fixture",
        slug: "fixture",
        order: 1,
        level: "N5",
        title: { id: "Unit Uji", en: "Fixture Unit" },
        summary: { id: "Ringkasan.", en: "Summary." },
        estimatedMinutes: 15,
        kanjiIds: bundle.kanji.map((item) => item.id),
        vocabIds: bundle.vocab.map((item) => item.id),
        grammarIds: bundle.grammar.map((item) => item.id),
        dokkaiIds: bundle.dokkai.map((item) => item.id),
        miniCheck: [
          {
            id: "q-fixture-n3-1",
            type: "vocab",
            prompt: { id: "Pilih.", en: "Choose." },
            options: [
              { id: "a", label: { id: "A", en: "A" } },
              { id: "b", label: { id: "B", en: "B" } },
            ],
            answerOptionId: "a",
            explanation: { id: "A.", en: "A." },
          },
        ],
        sourceType: "original",
      },
    ];

    const result = validateContentBundle(bundle, {
      availableSvgPaths: VALID_SVGS,
      availableAudioPaths: new Set(["/audio/grammar/other.mp3"]),
    });

    expect(result.valid).toBe(false);
    expect(
      result.warnings.filter((w) => w.code === "draft_translation" && w.itemId === bundle.vocab[0].id),
    ).toHaveLength(1);
    expect(
      result.errors.filter((e) => e.code === "missing_audio_file" && e.itemId === bundle.grammar[0].id),
    ).toHaveLength(1);
  });

  it("reports missing stage, choukai, and local audio file errors", () => {
    const bundle = makeValidBundle();
    bundle.choukai = [
      {
        id: "choukai-n5-test",
        title: { id: "Tes Dengar", en: "Listening Test" },
        context: { id: "Konteks uji.", en: "Test context." },
        jlptLevel: "N5",
        segments: [{ surface: "おはよう。" }],
        audio: { url: "/audio/choukai-n5/missing.mp3" },
        sourceType: "original",
      },
    ];
    bundle.units = [
      {
        id: "n5-s0-u01-test",
        slug: "test-stage-unit",
        order: 1,
        level: "N5",
        stageId: "n5-s99",
        unitKind: "study",
        title: { id: "Unit Uji", en: "Test Unit" },
        summary: { id: "Ringkasan.", en: "Summary." },
        estimatedMinutes: 15,
        kanjiIds: [],
        vocabIds: [],
        grammarIds: [],
        dokkaiIds: [],
        choukaiIds: ["choukai-missing"],
        miniCheck: [
          {
            id: "q-stage-1",
            type: "vocab",
            prompt: { id: "Pilih.", en: "Choose." },
            options: [
              { id: "a", label: { id: "A", en: "A" } },
              { id: "b", label: { id: "B", en: "B" } },
            ],
            answerOptionId: "a",
            explanation: { id: "Karena A.", en: "Because A." },
          },
        ],
        sourceType: "original",
      },
    ];

    const result = validateContentBundle(bundle, {
      availableSvgPaths: VALID_SVGS,
      availableAudioPaths: new Set(["/audio/other.mp3"]),
    });

    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.code === "missing_stage_reference")).toBe(true);
    expect(result.errors.some((e) => e.code === "missing_choukai_reference")).toBe(true);
    expect(result.errors.some((e) => e.code === "missing_audio_file")).toBe(true);
  });

  it("warns on template examples, unmapped N5 items, and duplicate core vocab assignments", () => {
    const bundle = makeValidBundle();
    bundle.vocab[0].examples[0].translation.id = "Ini adalah pagi.";
    bundle.units = [
      {
        id: "n5-s1-u01-a",
        slug: "unit-a",
        order: 1,
        level: "N5",
        title: { id: "Unit A", en: "Unit A" },
        summary: { id: "Ringkasan A.", en: "Summary A." },
        estimatedMinutes: 15,
        kanjiIds: [],
        vocabIds: [],
        coreVocabIds: [bundle.vocab[0].id],
        grammarIds: [],
        dokkaiIds: [],
        miniCheck: [
          {
            id: "q-a-1",
            type: "vocab",
            prompt: { id: "Pilih.", en: "Choose." },
            options: [
              { id: "a", label: { id: "A", en: "A" } },
              { id: "b", label: { id: "B", en: "B" } },
            ],
            answerOptionId: "a",
            explanation: { id: "Karena A.", en: "Because A." },
          },
        ],
        sourceType: "original",
      },
      {
        id: "n5-s1-u02-b",
        slug: "unit-b",
        order: 2,
        level: "N5",
        title: { id: "Unit B", en: "Unit B" },
        summary: { id: "Ringkasan B.", en: "Summary B." },
        estimatedMinutes: 15,
        kanjiIds: [],
        vocabIds: [],
        coreVocabIds: [bundle.vocab[0].id],
        grammarIds: [],
        dokkaiIds: [],
        miniCheck: [
          {
            id: "q-b-1",
            type: "vocab",
            prompt: { id: "Pilih.", en: "Choose." },
            options: [
              { id: "a", label: { id: "A", en: "A" } },
              { id: "b", label: { id: "B", en: "B" } },
            ],
            answerOptionId: "a",
            explanation: { id: "Karena A.", en: "Because A." },
          },
        ],
        sourceType: "original",
      },
    ];

    const result = validateContentBundle(bundle, {
      availableSvgPaths: VALID_SVGS,
    });

    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.code === "template_example_detected")).toBe(true);
    expect(result.errors.some((e) => e.code === "unmapped_n5_item")).toBe(true);
    expect(result.warnings.some((w) => w.code === "duplicate_vocab_unit_assignment")).toBe(true);
  });

  it("rejects unmapped N4 items across kanji, vocab, grammar, dokkai, and choukai", () => {
    const bundle = makeValidBundle();
    bundle.kanji[0].jlptLevel = "N4";
    bundle.vocab[0].jlptLevel = "N4";
    bundle.grammar[0].jlptLevel = "N4";
    bundle.dokkai[0].jlptLevel = "N4";
    bundle.choukai = [
      {
        id: "choukai-n4-unmapped",
        title: { id: "Latihan Dengar N4", en: "N4 Listening Practice" },
        context: { id: "Konteks uji.", en: "Test context." },
        jlptLevel: "N4",
        segments: [{ surface: "食べられます。" }],
        audio: { url: "/audio/choukai-n4/test.mp3" },
        sourceType: "original",
      },
    ];

    const result = validateContentBundle(bundle, {
      availableSvgPaths: VALID_SVGS,
      availableAudioPaths: new Set(["/audio/choukai-n4/test.mp3"]),
    });

    expect(result.valid).toBe(false);
    const unmappedN4 = result.errors.filter((e) => e.code === "unmapped_n4_item");
    expect(unmappedN4.map((e) => e.path).sort()).toEqual([
      "choukai",
      "dokkai",
      "grammar",
      "kanji",
      "vocab",
    ]);
  });

  it("rejects cross-level flat slug collisions within the same Reference Bank domain while allowing same slug across domains", () => {
    const bundle = makeValidBundle();
    bundle.kanji.push(
      {
        ...bundle.kanji[0],
        id: "kanji-n5-mizu",
        jlptLevel: "N5",
      },
      {
        ...bundle.kanji[0],
        id: "kanji-n4-mizu",
        jlptLevel: "N4",
      },
    );
    bundle.vocab.push(
      {
        ...bundle.vocab[0],
        id: "vocab-n5-mizu",
        jlptLevel: "N5",
      },
      {
        ...bundle.vocab[0],
        id: "vocab-n4-taberu",
        jlptLevel: "N4",
      },
    );
    bundle.grammar.push(
      {
        ...bundle.grammar[0],
        id: "grammar-n5-you",
        jlptLevel: "N5",
      },
      {
        ...bundle.grammar[0],
        id: "grammar-n4-you",
        jlptLevel: "N4",
      },
    );
    bundle.dokkai.push(
      {
        ...bundle.dokkai[0],
        id: "dokkai-n5-station",
        jlptLevel: "N5",
        questions: [{ ...bundle.dokkai[0].questions[0], id: "q-dokkai-n5-station" }],
      },
      {
        ...bundle.dokkai[0],
        id: "dokkai-n4-station",
        jlptLevel: "N4",
        questions: [{ ...bundle.dokkai[0].questions[0], id: "q-dokkai-n4-station" }],
      },
    );
    bundle.units = [
      {
        id: "n5-s1-u01-fixture",
        slug: "fixture",
        order: 1,
        level: "N5",
        title: { id: "Unit N5", en: "N5 Unit" },
        summary: { id: "Ringkasan.", en: "Summary." },
        estimatedMinutes: 15,
        kanjiIds: [bundle.kanji[0].id, "kanji-n5-mizu", "kanji-n4-mizu"],
        vocabIds: [bundle.vocab[0].id, "vocab-n5-mizu", "vocab-n4-taberu"],
        grammarIds: [bundle.grammar[0].id, "grammar-n5-you", "grammar-n4-you"],
        dokkaiIds: [bundle.dokkai[0].id, "dokkai-n5-station", "dokkai-n4-station"],
        miniCheck: [
          {
            id: "q-fixture-slug-1",
            type: "vocab",
            prompt: { id: "Pilih.", en: "Choose." },
            options: [
              { id: "a", label: { id: "A", en: "A" } },
              { id: "b", label: { id: "B", en: "B" } },
            ],
            answerOptionId: "a",
            explanation: { id: "A.", en: "A." },
          },
        ],
        sourceType: "original",
      },
    ];

    const result = validateContentBundle(bundle, {
      availableSvgPaths: VALID_SVGS,
    });

    expect(result.valid).toBe(false);
    const slugErrors = result.errors.filter((e) => e.code === "duplicate_slug");
    expect(slugErrors.map((e) => e.itemId).sort()).toEqual([
      "dokkai-n4-station",
      "grammar-n4-you",
      "kanji-n4-mizu",
    ]);
  });

  it("validates N4 choukai and dialogue local audio paths on disk", () => {
    const bundle = makeValidBundle();
    bundle.choukai = [
      {
        id: "choukai-n4-ok",
        title: { id: "Dengar N4 Valid", en: "Valid N4 Listening" },
        context: { id: "Konteks.", en: "Context." },
        jlptLevel: "N4",
        segments: [{ surface: "行けます。" }],
        audio: { url: "/audio/choukai-n4/ok.mp3" },
        sourceType: "original",
      },
      {
        id: "choukai-n4-missing",
        title: { id: "Dengar N4 Hilang", en: "Missing N4 Listening" },
        context: { id: "Konteks.", en: "Context." },
        jlptLevel: "N4",
        segments: [{ surface: "行けません。" }],
        audio: { url: "/audio/choukai-n4/missing.mp3" },
        sourceType: "original",
      },
    ];
    bundle.units = [
      {
        id: "n4-s1-u01-test",
        slug: "n4-audio-test",
        order: 1,
        level: "N4",
        title: { id: "Unit N4", en: "N4 Unit" },
        summary: { id: "Ringkasan.", en: "Summary." },
        estimatedMinutes: 15,
        kanjiIds: bundle.kanji.map((item) => item.id),
        vocabIds: bundle.vocab.map((item) => item.id),
        grammarIds: bundle.grammar.map((item) => item.id),
        dokkaiIds: bundle.dokkai.map((item) => item.id),
        choukaiIds: ["choukai-n4-ok", "choukai-n4-missing"],
        dialogues: [
          {
            id: "dialogue-n4-ok",
            register: "polite",
            title: { id: "Dialog Valid", en: "Valid Dialogue" },
            context: { id: "Konteks.", en: "Context." },
            turns: [
              { speaker: "Raka", segments: [{ surface: "こんにちは。" }], translation: { id: "Halo.", en: "Hello." } },
              { speaker: "Haruka", segments: [{ surface: "こんにちは。" }], translation: { id: "Halo.", en: "Hello." } },
            ],
            audio: { url: "/audio/dialogues-n4/ok.mp3" },
          },
          {
            id: "dialogue-n4-missing",
            register: "casual",
            title: { id: "Dialog Hilang", en: "Missing Dialogue" },
            context: { id: "Konteks.", en: "Context." },
            turns: [
              { speaker: "Raka", segments: [{ surface: "やあ。" }], translation: { id: "Hai.", en: "Hey." } },
              { speaker: "Kenji", segments: [{ surface: "おう。" }], translation: { id: "Yo.", en: "Yo." } },
            ],
            audio: { url: "/audio/dialogues-n4/missing.mp3" },
          },
        ],
        miniCheck: [
          {
            id: "q-n4-audio-1",
            type: "vocab",
            prompt: { id: "Pilih.", en: "Choose." },
            options: [
              { id: "a", label: { id: "A", en: "A" } },
              { id: "b", label: { id: "B", en: "B" } },
            ],
            answerOptionId: "a",
            explanation: { id: "A.", en: "A." },
          },
        ],
        sourceType: "original",
      },
    ];

    const result = validateContentBundle(bundle, {
      availableSvgPaths: VALID_SVGS,
      availableAudioPaths: new Set([
        "/audio/choukai-n4/ok.mp3",
        "/audio/dialogues-n4/ok.mp3",
      ]),
    });

    const missingAudio = result.errors.filter((e) => e.code === "missing_audio_file");
    expect(missingAudio.map((e) => e.itemId).sort()).toEqual([
      "choukai-n4-missing",
      "dialogue-n4-missing",
    ]);
  });

  it("rejects N4 draft translations, templated examples, and duplicate core vocab assignments as blocking errors", () => {
    const bundle = makeValidBundle();
    bundle.vocab.push({
      ...bundle.vocab[0],
      id: "vocab-n4-test-item",
      word: "直す",
      reading: "なおす",
      romaji: "naosu",
      jlptLevel: "N4",
      translationStatus: { id: "draft", en: "reviewed" },
      examples: [
        {
          segments: [{ surface: "直します。", reading: "なおします。", romaji: "naoshimasu." }],
          translation: { id: "Ini adalah contoh template.", en: "Template example." },
        },
      ],
      provenance: {
        source: "jmdict",
        sourceId: "jmdict:1430950",
        license: "CC BY-SA 4.0",
        importedAt: "2026-12-25",
      },
    });
    const baseMc = [
      {
        id: "q-n4-gate-1",
        type: "vocab" as const,
        prompt: { id: "Pilih.", en: "Choose." },
        options: [
          { id: "a", label: { id: "A", en: "A" } },
          { id: "b", label: { id: "B", en: "B" } },
        ],
        answerOptionId: "a",
        explanation: { id: "A.", en: "A." },
      },
    ];
    bundle.units = [
      {
        id: "n4-s1-u01-fixture",
        slug: "n4-s1-u01-fixture",
        order: 1,
        level: "N4",
        title: { id: "Unit 1", en: "Unit 1" },
        summary: { id: "Ringkasan.", en: "Summary." },
        estimatedMinutes: 20,
        kanjiIds: [],
        vocabIds: ["vocab-n4-test-item"],
        coreVocabIds: ["vocab-n4-test-item"],
        grammarIds: [],
        dokkaiIds: [],
        miniCheck: baseMc,
        sourceType: "original",
      },
      {
        id: "n4-s1-u02-fixture",
        slug: "n4-s1-u02-fixture",
        order: 2,
        level: "N4",
        title: { id: "Unit 2", en: "Unit 2" },
        summary: { id: "Ringkasan.", en: "Summary." },
        estimatedMinutes: 20,
        kanjiIds: [],
        vocabIds: ["vocab-n4-test-item"],
        coreVocabIds: ["vocab-n4-test-item"],
        grammarIds: [],
        dokkaiIds: [],
        miniCheck: [{ ...baseMc[0], id: "q-n4-gate-2" }],
        sourceType: "original",
      },
    ];

    const result = validateContentBundle(bundle, {
      availableSvgPaths: VALID_SVGS,
    });

    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.code === "draft_translation" && e.itemId === "vocab-n4-test-item")).toBe(true);
    expect(result.errors.some((e) => e.code === "template_example_detected" && e.itemId === "vocab-n4-test-item")).toBe(true);
    expect(result.errors.some((e) => e.code === "duplicate_vocab_unit_assignment" && e.itemId === "vocab-n4-test-item")).toBe(true);
  });
});
