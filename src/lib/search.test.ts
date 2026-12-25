import { describe, expect, it } from "vitest";
import type { ChoukaiSlotItem } from "@/data/choukai-n5";
import { resolveContentHref } from "@/lib/content/routes";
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
    dokkai: [
      {
        id: "dokkai-n5-asa-seikatsu",
        title: { id: "Pagi di Rumah", en: "Morning at Home" },
        segments: [{ surface: "朝", reading: "あさ", romaji: "asa" }],
        translation: {
          id: "Saya bangun pagi setiap hari.",
          en: "I wake up early every morning.",
        },
        questions: [
          {
            id: "dokkai-n5-asa-seikatsu-q1",
            type: "reading",
            prompt: { id: "Kapan bangun?", en: "When wake up?" },
            options: [{ id: "a", label: { id: "Pagi", en: "Morning" } }],
            answerOptionId: "a",
            explanation: { id: "Dijelaskan di teks.", en: "Stated in text." },
          },
        ],
        jlptLevel: "N5",
        sourceType: "original",
      },
    ],
    units: [
      {
        id: "n5-u01-perkenalan-harian",
        slug: "perkenalan-harian",
        order: 1,
        level: "N5",
        title: {
          id: "Perkenalan & Rutinitas Pagi",
          en: "Introductions & Morning Routine",
        },
        summary: {
          id: "Sapaan dan kebiasaan pagi sederhana.",
          en: "Greetings and simple morning habits.",
        },
        estimatedMinutes: 18,
        kanjiIds: ["kanji-n5-nichi"],
        vocabIds: ["vocab-n5-mizu"],
        grammarIds: ["grammar-n5-desu"],
        dokkaiIds: ["dokkai-n5-asa-seikatsu"],
        miniCheck: [
          {
            id: "n5-u01-mini-q1",
            type: "vocab",
            prompt: { id: "Apa arti mizu?", en: "What does mizu mean?" },
            options: [{ id: "a", label: { id: "Air", en: "Water" } }],
            answerOptionId: "a",
            explanation: { id: "Air.", en: "Water." },
          },
        ],
        sourceType: "original",
      },
    ],
    examPackages: [
      {
        id: "exam-jlpt-n5-mini",
        examType: "jlpt",
        title: { id: "Simulasi Mini JLPT N5", en: "JLPT N5 Mini Mock" },
        description: {
          id: "Latihan ujian JLPT N5 ringkas.",
          en: "Short JLPT N5 mock exam.",
        },
        scaleMax: 180,
        passingScore: 80,
        lockSectionBackNavigation: true,
        sections: [
          {
            id: "exam-jlpt-n5-mini-sec-1",
            title: { id: "Kosakata", en: "Vocabulary" },
            kind: "vocab-kanji",
            timeLimitSec: 300,
            allowFlag: true,
            questions: [
              {
                id: "exam-jlpt-n5-mini-q1",
                type: "vocab",
                prompt: { id: "Soal 1", en: "Question 1" },
                options: [{ id: "a", label: { id: "A", en: "A" } }],
                answerOptionId: "a",
                explanation: { id: "Penjelasan", en: "Explanation" },
              },
            ],
          },
        ],
        sourceType: "original",
      },
    ],
  };
}

function makeChoukaiSlots(): readonly ChoukaiSlotItem[] {
  return [
    {
      id: "choukai-n5-greeting",
      title: { id: "Sapaan Pagi di Kelas", en: "Morning Greeting in Class" },
      context: {
        id: "Percakapan singkat antara pelajar dan guru.",
        en: "Short greeting between a student and teacher.",
      },
      jlptLevel: "N5",
      segments: [{ surface: "先生", reading: "せんせい", romaji: "sensei" }],
      audio: {
        durationSec: 12,
        transcript: {
          id: "Guru, selamat pagi.",
          en: "Teacher, good morning.",
        },
      },
      sourceType: "original",
    },
  ];
}

describe("search index and matcher", () => {
  it("builds serializable index entries for all content kinds including unit, dokkai, choukai, and exam", () => {
    const index = buildSearchIndex(makeBundle(), makeChoukaiSlots());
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
      "n5-u01-perkenalan-harian",
      "dokkai-n5-asa-seikatsu",
      "choukai-n5-greeting",
      "exam-jlpt-n5-mini",
    ]);
  });

  it("matches unit, dokkai, choukai, and exam packages by id/en titles and resolves locale routes", () => {
    const index = buildSearchIndex(makeBundle(), makeChoukaiSlots());

    const unitResults = searchIndex(index, "Rutinitas Pagi", { kind: "unit" });
    expect(unitResults.map((r) => r.id)).toEqual(["n5-u01-perkenalan-harian"]);
    expect(resolveContentHref(unitResults[0].id, "id")).toBe("/id/learn/perkenalan-harian");
    expect(resolveContentHref(unitResults[0].id, "en")).toBe("/en/learn/perkenalan-harian");

    const dokkaiResults = searchIndex(index, "Morning at Home", { kind: "dokkai" });
    expect(dokkaiResults.map((r) => r.id)).toEqual(["dokkai-n5-asa-seikatsu"]);
    expect(resolveContentHref(dokkaiResults[0].id, "id")).toBe("/id/dokkai/asa-seikatsu");

    const choukaiResults = searchIndex(index, "Sapaan Pagi di Kelas", { kind: "choukai" });
    expect(choukaiResults.map((r) => r.id)).toEqual(["choukai-n5-greeting"]);
    expect(resolveContentHref(choukaiResults[0].id, "en")).toBe("/en/choukai");

    const examResults = searchIndex(index, "JLPT N5 Mini Mock", { kind: "exam" });
    expect(examResults.map((r) => r.id)).toEqual(["exam-jlpt-n5-mini"]);
    expect(resolveContentHref(examResults[0].id, "id")).toBe("/id/exams/jlpt-n5-mini");
    expect(resolveContentHref(examResults[0].id, "en")).toBe("/en/exams/jlpt-n5-mini");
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

  it("indexes N4 items with N4 meta tags and canonical hrefs using unit slugs", () => {
    const bundle: ContentBundle = {
      ...makeBundle(),
      kanji: [
        {
          id: "kanji-n4-naosu",
          char: "直",
          onyomi: ["チョク"],
          kunyomi: ["なお.す"],
          meaning: { id: "memperbaiki", en: "to fix" },
          strokeCount: 8,
          strokeOrderRefIds: [],
          examples: [],
          jlptLevel: "N4",
          sourceType: "kanjidic2",
        },
      ],
      vocab: [
        {
          id: "vocab-n4-naosu",
          word: "直す",
          reading: "なおす",
          romaji: "naosu",
          meaning: { id: "memperbaiki", en: "to fix" },
          partOfSpeech: "godan-verb",
          jlptLevel: "N4",
          examples: [],
          sourceType: "jmdict",
        },
      ],
      grammar: [
        {
          id: "grammar-n4-potential-form",
          pattern: "可能形",
          title: { id: "Bentuk potensial", en: "Potential form" },
          explanation: { id: "Menyatakan kemampuan.", en: "Expresses ability." },
          examples: [],
          jlptLevel: "N4",
          sourceType: "original",
        },
      ],
      dokkai: [
        {
          id: "dokkai-n4-s1-u01-baito-memo",
          title: { id: "Memo Shift", en: "Shift Memo" },
          segments: [{ surface: "直", reading: "なお", romaji: "nao" }],
          translation: { id: "Memo", en: "Memo" },
          questions: [],
          jlptLevel: "N4",
          sourceType: "original",
        },
      ],
      choukai: [
        {
          id: "choukai-n4-s1-u01-baito-interview",
          title: { id: "Wawancara Baito", en: "Part-time Interview" },
          context: { id: "Kafe", en: "Cafe" },
          jlptLevel: "N4",
          segments: [{ surface: "直", reading: "なお", romaji: "nao" }],
          audio: { durationSec: 20, url: "/audio/n4/u01.mp3" },
          questions: [],
          sourceType: "original",
        },
      ],
      stages: [
        {
          id: "n4-s1",
          track: "jlpt-n4",
          level: "N4",
          order: 1,
          title: { id: "Stage 1 N4", en: "N4 Stage 1" },
          description: { id: "Kemampuan", en: "Ability" },
          defaultRomaji: false,
          defaultFuriganaMode: "beyond-n5",
          optionalSkip: false,
          unitIds: ["n4-s1-u01-potential-form"],
          reviewUnitId: "n4-s1-r01-s1-checkpoint",
        },
      ],
      units: [
        {
          ...makeBundle().units[0],
          id: "n4-s1-u01-potential-form",
          slug: "n4-s1-u01-potential-form",
          stageId: "n4-s1",
          level: "N4",
          order: 1,
        },
      ],
    };

    const index = buildSearchIndex(bundle);
    const byId = new Map(index.items.map((item) => [item.id, item]));

    expect(byId.get("kanji-n4-naosu")).toMatchObject({ meta: "N4", href: "/kanji/naosu" });
    expect(byId.get("vocab-n4-naosu")).toMatchObject({ meta: "N4", href: "/vocab/naosu" });
    expect(byId.get("grammar-n4-potential-form")).toMatchObject({
      meta: "N4",
      href: "/bunpou/potential-form",
    });
    expect(byId.get("dokkai-n4-s1-u01-baito-memo")).toMatchObject({
      meta: "N4",
      href: "/dokkai/s1-u01-baito-memo",
    });
    expect(byId.get("choukai-n4-s1-u01-baito-interview")).toMatchObject({
      meta: "N4",
      href: "/choukai",
    });
    expect(byId.get("n4-s1")).toMatchObject({
      meta: "N4 · Stage 1",
      href: "/n4#stage-1",
    });
    expect(byId.get("n4-s1-u01-potential-form")).toMatchObject({
      meta: "N4 · 18m",
      href: "/learn/n4-s1-u01-potential-form",
    });
  });
});
