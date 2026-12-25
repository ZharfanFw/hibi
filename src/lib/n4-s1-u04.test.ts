import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CONTENT_BUNDLE } from "@/data/bundle";
import { CHOUKAI_N4_S1_U01 } from "@/data/choukai-n4-s1-u01";
import { CHOUKAI_N4_S1_U02 } from "@/data/choukai-n4-s1-u02";
import { CHOUKAI_N4_S1_U03 } from "@/data/choukai-n4-s1-u03";
import { CHOUKAI_N4_S1_U04 } from "@/data/choukai-n4-s1-u04";
import { DOKKAI_N4_S1_U01 } from "@/data/dokkai-n4-s1-u01";
import { DOKKAI_N4_S1_U02 } from "@/data/dokkai-n4-s1-u02";
import { DOKKAI_N4_S1_U03 } from "@/data/dokkai-n4-s1-u03";
import { DOKKAI_N4_S1_U04 } from "@/data/dokkai-n4-s1-u04";
import { GRAMMAR_N4_S1_U01 } from "@/data/grammar-n4-s1-u01";
import { GRAMMAR_N4_S1_U02 } from "@/data/grammar-n4-s1-u02";
import { GRAMMAR_N4_S1_U03 } from "@/data/grammar-n4-s1-u03";
import { GRAMMAR_N4_S1_U04 } from "@/data/grammar-n4-s1-u04";
import { IMPORTED_KANJI_N4_S1 } from "@/data/kanji-n4-s1-imported";
import {
  KANJI_N4_S1_ALL,
  KANJI_N4_S1_U01,
  KANJI_N4_S1_U02,
  KANJI_N4_S1_U03,
  KANJI_N4_S1_U04,
} from "@/data/kanji-n4-s1-overlay";
import { STROKE_ORDER_REFS_N4_S1 } from "@/data/stroke-order-refs-n4-s1";
import { UNIT_N4_S1_U01 } from "@/data/units-n4-s1-u01";
import { UNIT_N4_S1_U02 } from "@/data/units-n4-s1-u02";
import { UNIT_N4_S1_U03 } from "@/data/units-n4-s1-u03";
import { UNIT_N4_S1_U04 } from "@/data/units-n4-s1-u04";
import { IMPORTED_VOCAB_N4_S1 } from "@/data/vocab-n4-s1-imported";
import { VOCAB_N4_S1_OVERLAY_U01 } from "@/data/vocab-n4-s1-overlay-u01";
import { VOCAB_N4_S1_OVERLAY_U02 } from "@/data/vocab-n4-s1-overlay-u02";
import { VOCAB_N4_S1_OVERLAY_U03 } from "@/data/vocab-n4-s1-overlay-u03";
import { VOCAB_N4_S1_OVERLAY_U04 } from "@/data/vocab-n4-s1-overlay-u04";
import type {
  ContentBundle,
  LearningStage,
  TokenSegment,
} from "@/lib/content/schema";
import { validateContentBundle } from "@/lib/content/validator";
import { applyVocabOverlay } from "@/lib/content/vocab-overlay";
import { N5_KANJI_SET, shouldShowSegmentFurigana } from "@/lib/scaffolding";

const ATEJI_SURFACES = new Set(["今日", "明日", "昨日", "大人", "一人", "二人"]);
const STORY_CAST_NAMES = ["ラカ", "Raka", "ミキ", "Miki", "ケンジ", "Kenji", "シティ", "Siti", "ハルカ", "Haruka"];

const U01_VOCAB_IDS = [
  ...(UNIT_N4_S1_U01.coreVocabIds ?? []),
  ...(UNIT_N4_S1_U01.bonusVocabIds ?? []),
];
const U02_VOCAB_IDS = [
  ...(UNIT_N4_S1_U02.coreVocabIds ?? []),
  ...(UNIT_N4_S1_U02.bonusVocabIds ?? []),
];
const U03_VOCAB_IDS = [
  ...(UNIT_N4_S1_U03.coreVocabIds ?? []),
  ...(UNIT_N4_S1_U03.bonusVocabIds ?? []),
];
const U04_VOCAB_IDS = [
  ...(UNIT_N4_S1_U04.coreVocabIds ?? []),
  ...(UNIT_N4_S1_U04.bonusVocabIds ?? []),
];

const U01_VOCAB = applyVocabOverlay(
  IMPORTED_VOCAB_N4_S1.filter((entry) => U01_VOCAB_IDS.includes(entry.id)),
  VOCAB_N4_S1_OVERLAY_U01,
);
const U02_VOCAB = applyVocabOverlay(
  IMPORTED_VOCAB_N4_S1.filter((entry) => U02_VOCAB_IDS.includes(entry.id)),
  VOCAB_N4_S1_OVERLAY_U02,
);
const U03_VOCAB = applyVocabOverlay(
  IMPORTED_VOCAB_N4_S1.filter((entry) => U03_VOCAB_IDS.includes(entry.id)),
  VOCAB_N4_S1_OVERLAY_U03,
);
const U04_VOCAB = applyVocabOverlay(
  IMPORTED_VOCAB_N4_S1.filter((entry) => U04_VOCAB_IDS.includes(entry.id)),
  VOCAB_N4_S1_OVERLAY_U04,
);

const COMBINED_KANJI = [
  ...KANJI_N4_S1_U01,
  ...KANJI_N4_S1_U02,
  ...KANJI_N4_S1_U03,
  ...KANJI_N4_S1_U04,
];
const COMBINED_STROKE_REFS = STROKE_ORDER_REFS_N4_S1.filter((ref) =>
  COMBINED_KANJI.some((k) => k.strokeOrderRefIds.includes(ref.id)),
);

const MOCK_STAGE_N4_S1: LearningStage = {
  id: "n4-s1",
  track: "jlpt-n4",
  level: "N4",
  order: 1,
  title: {
    id: "Kemampuan, Persiapan & Rencana",
    en: "Ability, Preparation & Plans",
  },
  description: {
    id: "Stage mock khusus validasi standalone unit n4-s1-u01..u04.",
    en: "Synthetic stage used for standalone validation of n4-s1-u01..u04.",
  },
  defaultRomaji: false,
  defaultFuriganaMode: "beyond-n5",
  optionalSkip: false,
  unitIds: [
    UNIT_N4_S1_U01.id,
    UNIT_N4_S1_U02.id,
    UNIT_N4_S1_U03.id,
    UNIT_N4_S1_U04.id,
  ],
  reviewUnitId: UNIT_N4_S1_U04.id,
};

function collectPublicPaths(subDir: string, ext: string): Set<string> {
  const root = path.join(process.cwd(), "public", subDir);
  const paths = new Set<string>();
  if (!fs.existsSync(root)) return paths;

  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.name.endsWith(ext)) {
        const rel = path.relative(path.join(process.cwd(), "public"), full);
        paths.add(`/${rel.split(path.sep).join("/")}`);
      }
    }
  };
  walk(root);
  return paths;
}

function collectAllU04Segments(): Array<{ where: string; seg: TokenSegment }> {
  const out: Array<{ where: string; seg: TokenSegment }> = [];
  for (const v of U04_VOCAB) {
    v.examples.forEach((ex, i) =>
      ex.segments.forEach((seg) => out.push({ where: `${v.id}.ex[${i}]`, seg })),
    );
  }
  for (const g of GRAMMAR_N4_S1_U04) {
    g.examples.forEach((ex, i) =>
      ex.segments.forEach((seg) => out.push({ where: `${g.id}.ex[${i}]`, seg })),
    );
  }
  for (const d of DOKKAI_N4_S1_U04) {
    d.segments.forEach((seg) => out.push({ where: d.id, seg }));
  }
  for (const c of CHOUKAI_N4_S1_U04) {
    c.segments.forEach((seg) => out.push({ where: c.id, seg }));
  }
  for (const dlg of UNIT_N4_S1_U04.dialogues ?? []) {
    dlg.turns.forEach((t, ti) =>
      t.segments.forEach((seg) => out.push({ where: `${dlg.id}.t[${ti}]`, seg })),
    );
  }
  for (const q of UNIT_N4_S1_U04.miniCheck) {
    q.segments?.forEach((seg) => out.push({ where: q.id, seg }));
  }
  return out;
}

describe("n4-s1-u04 (Bentuk Ajakan & Rencana Lanjut)", () => {
  it("passes full validateContentBundle against N5 + u01..u03 with zero errors, slug collisions, unmapped N4 items, or N4 warnings", () => {
    const existingSvgIds = new Set(CONTENT_BUNDLE.strokeOrderRefs.map((r) => r.id));
    const mergedStrokeRefs = [
      ...CONTENT_BUNDLE.strokeOrderRefs,
      ...COMBINED_STROKE_REFS.filter((r) => !existingSvgIds.has(r.id)),
    ];

    const syntheticBundle: ContentBundle = {
      ...CONTENT_BUNDLE,
      strokeOrderRefs: mergedStrokeRefs,
      kanji: [...CONTENT_BUNDLE.kanji.filter((k) => k.jlptLevel === "N5"), ...COMBINED_KANJI],
      vocab: [
        ...CONTENT_BUNDLE.vocab.filter((v) => v.jlptLevel === "N5"),
        ...U01_VOCAB,
        ...U02_VOCAB,
        ...U03_VOCAB,
        ...U04_VOCAB,
      ],
      grammar: [
        ...CONTENT_BUNDLE.grammar.filter((g) => g.jlptLevel === "N5"),
        ...GRAMMAR_N4_S1_U01,
        ...GRAMMAR_N4_S1_U02,
        ...GRAMMAR_N4_S1_U03,
        ...GRAMMAR_N4_S1_U04,
      ],
      dokkai: [
        ...CONTENT_BUNDLE.dokkai.filter((d) => d.jlptLevel === "N5"),
        ...DOKKAI_N4_S1_U01,
        ...DOKKAI_N4_S1_U02,
        ...DOKKAI_N4_S1_U03,
        ...DOKKAI_N4_S1_U04,
      ],
      choukai: [
        ...(CONTENT_BUNDLE.choukai ?? []).filter((c) => c.jlptLevel === "N5"),
        ...CHOUKAI_N4_S1_U01,
        ...CHOUKAI_N4_S1_U02,
        ...CHOUKAI_N4_S1_U03,
        ...CHOUKAI_N4_S1_U04,
      ],
      stages: [
        ...(CONTENT_BUNDLE.stages ?? []).filter((s) => s.level === "N5"),
        MOCK_STAGE_N4_S1,
      ],
      units: [
        ...CONTENT_BUNDLE.units.filter((u) => u.level === "N5"),
        UNIT_N4_S1_U01,
        UNIT_N4_S1_U02,
        UNIT_N4_S1_U03,
        UNIT_N4_S1_U04,
      ],
    };

    const result = validateContentBundle(syntheticBundle, {
      availableSvgPaths: collectPublicPaths("kanjivg", ".svg"),
      availableAudioPaths: collectPublicPaths("audio", ".mp3"),
    });

    const slugCollisions = result.errors.filter((e) => e.code === "duplicate_slug");
    const unmappedN4 = result.errors.filter((e) => e.code === "unmapped_n4_item");
    const missingAudio = result.errors.filter((e) => e.code === "missing_audio_file");

    expect(slugCollisions, JSON.stringify(slugCollisions, null, 2)).toEqual([]);
    expect(unmappedN4, JSON.stringify(unmappedN4, null, 2)).toEqual([]);
    expect(missingAudio, JSON.stringify(missingAudio, null, 2)).toEqual([]);
    expect(result.errors, JSON.stringify(result.errors, null, 2)).toEqual([]);
    expect(result.valid).toBe(true);

    const n4Ids = new Set([
      ...COMBINED_KANJI.map((k) => k.id),
      ...U01_VOCAB.map((v) => v.id),
      ...U02_VOCAB.map((v) => v.id),
      ...U03_VOCAB.map((v) => v.id),
      ...U04_VOCAB.map((v) => v.id),
      ...GRAMMAR_N4_S1_U01.map((g) => g.id),
      ...GRAMMAR_N4_S1_U02.map((g) => g.id),
      ...GRAMMAR_N4_S1_U03.map((g) => g.id),
      ...GRAMMAR_N4_S1_U04.map((g) => g.id),
      ...DOKKAI_N4_S1_U01.map((d) => d.id),
      ...DOKKAI_N4_S1_U02.map((d) => d.id),
      ...DOKKAI_N4_S1_U03.map((d) => d.id),
      ...DOKKAI_N4_S1_U04.map((d) => d.id),
      ...CHOUKAI_N4_S1_U01.map((c) => c.id),
      ...CHOUKAI_N4_S1_U02.map((c) => c.id),
      ...CHOUKAI_N4_S1_U03.map((c) => c.id),
      ...CHOUKAI_N4_S1_U04.map((c) => c.id),
      UNIT_N4_S1_U01.id,
      UNIT_N4_S1_U02.id,
      UNIT_N4_S1_U03.id,
      UNIT_N4_S1_U04.id,
      ...UNIT_N4_S1_U01.miniCheck.map((q) => q.id),
      ...UNIT_N4_S1_U02.miniCheck.map((q) => q.id),
      ...UNIT_N4_S1_U03.miniCheck.map((q) => q.id),
      ...UNIT_N4_S1_U04.miniCheck.map((q) => q.id),
    ]);
    const n4Warnings = result.warnings.filter(
      (w) => w.itemId && n4Ids.has(w.itemId),
    );
    expect(n4Warnings, JSON.stringify(n4Warnings, null, 2)).toEqual([]);
  });

  it("curates all 21 core + 3 bonus u04 vocab entries with zero overlap across u01..u04/N5, reviewed status, provenance, and Story Cast examples", () => {
    expect(UNIT_N4_S1_U04.coreVocabIds?.length).toBe(21);
    expect(UNIT_N4_S1_U04.bonusVocabIds?.length).toBe(3);
    expect(U04_VOCAB.length).toBe(24);
    expect(Object.keys(VOCAB_N4_S1_OVERLAY_U04).length).toBe(24);

    const priorVocabSet = new Set([
      ...U01_VOCAB_IDS,
      ...U02_VOCAB_IDS,
      ...U03_VOCAB_IDS,
    ]);
    const n5IdSet = new Set(CONTENT_BUNDLE.vocab.filter((v) => v.jlptLevel === "N5").map((v) => v.id));
    for (const id of U04_VOCAB_IDS) {
      expect(priorVocabSet.has(id), `vocab overlap with u01..u03: ${id}`).toBe(false);
      expect(n5IdSet.has(id), `vocab ID collision with N5: ${id}`).toBe(false);
    }

    const allStageVocab = [
      ...U01_VOCAB_IDS,
      ...U02_VOCAB_IDS,
      ...U03_VOCAB_IDS,
      ...U04_VOCAB_IDS,
    ];
    expect(new Set(allStageVocab).size).toBe(96);

    for (const v of U04_VOCAB) {
      expect(v.jlptLevel).toBe("N4");
      expect(v.tier).toBe("free");
      expect(v.translationStatus?.id, `draft id on ${v.id}`).toBe("reviewed");
      expect(v.translationStatus?.en, `draft en on ${v.id}`).toBe("reviewed");
      expect(v.meaning.id.trim().length).toBeGreaterThan(0);
      expect(v.meaning.en?.trim().length).toBeGreaterThan(0);
      expect(v.provenance?.source).toBe("jmdict");
      expect(v.provenance?.sourceId).toMatch(/^jmdict:\d+$/);
      expect(v.provenance?.license).toBeTruthy();
      expect(v.provenance?.importedAt).toBeTruthy();
      expect(v.examples.length).toBeGreaterThanOrEqual(1);
      for (const ex of v.examples) {
        expect(ex.translation.id.toLowerCase()).not.toContain("ini adalah");
        expect(ex.translation.id).not.toContain("[DRAFT]");
        expect(ex.translation.en?.trim().length).toBeGreaterThan(0);
      }
    }

    const joinedExamples = U04_VOCAB.flatMap((v) =>
      v.examples.map((ex) => `${ex.translation.id} ${ex.translation.en ?? ""}`),
    ).join(" ");
    for (const cast of ["Raka", "Miki", "Kenji", "Siti", "Haruka"]) {
      expect(joinedExamples, `missing Story Cast member ${cast} in u04 vocab`).toContain(cast);
    }
  });

  it("maps all 30 n4-s1 kanji across u01..u04 and binds all 8 u04 kanji to core vocab and verified KanjiVG SVGs", () => {
    const coreSet = new Set(UNIT_N4_S1_U04.coreVocabIds ?? []);
    expect(KANJI_N4_S1_U04.map((k) => k.char)).toEqual([
      "予",
      "定",
      "決",
      "変",
      "相",
      "談",
      "参",
      "会",
    ]);

    expect(KANJI_N4_S1_ALL.length).toBe(30);
    expect(new Set(KANJI_N4_S1_ALL.map((k) => k.id)).size).toBe(30);
    expect(new Set(KANJI_N4_S1_ALL.map((k) => k.id))).toEqual(
      new Set(IMPORTED_KANJI_N4_S1.map((k) => k.id)),
    );

    const allStageKanji = [
      ...UNIT_N4_S1_U01.kanjiIds,
      ...UNIT_N4_S1_U02.kanjiIds,
      ...UNIT_N4_S1_U03.kanjiIds,
      ...UNIT_N4_S1_U04.kanjiIds,
    ];
    expect(new Set(allStageKanji).size).toBe(30);
    expect(new Set(allStageKanji)).toEqual(
      new Set(IMPORTED_KANJI_N4_S1.map((k) => k.id)),
    );

    for (const k of KANJI_N4_S1_ALL) {
      expect(k.jlptLevel).toBe("N4");
      expect(k.tier).toBe("free");
      expect(k.translationStatus?.id, `draft id on ${k.id}`).toBe("reviewed");
      expect(k.translationStatus?.en, `draft en on ${k.id}`).toBe("reviewed");
      expect(k.provenance?.source).toBe("kanjidic2");
      expect(k.provenance?.sourceId).toMatch(/^ucs:[0-9a-f]+$/);
      expect(k.strokeOrderRefIds.length).toBeGreaterThan(0);
      const ref = STROKE_ORDER_REFS_N4_S1.find((r) => r.id === k.strokeOrderRefIds[0]);
      expect(ref, `missing KanjiVG ref for ${k.char}`).toBeDefined();
      const svgDisk = path.join(process.cwd(), "public", ref!.svgPath.replace(/^\//, ""));
      expect(fs.existsSync(svgDisk), `missing SVG on disk ${svgDisk}`).toBe(true);
    }

    for (const k of KANJI_N4_S1_U04) {
      expect(
        k.examples.some((ex) => ex.refId && coreSet.has(ex.refId)),
        `${k.char} must link to at least one u04 core vocab`,
      ).toBe(true);
    }
  });

  it("provides 4 enriched grammar entries covering 意向形, 〜ようと思う, 〜予定だ, and 〜ことにする vs 〜ことになる cross-linked to N5/u01/u03", () => {
    expect(GRAMMAR_N4_S1_U04.map((g) => g.id)).toEqual([
      "grammar-n4-volitional-form",
      "grammar-n4-volitional-to-omou",
      "grammar-n4-yotei-da",
      "grammar-n4-koto-ni-suru-naru",
    ]);

    const n5GrammarIds = new Set(CONTENT_BUNDLE.grammar.map((g) => g.id));
    expect(n5GrammarIds.has("grammar-n5-tsumori")).toBe(true);
    expect(n5GrammarIds.has("grammar-n5-mashou")).toBe(true);

    let linksToTsumori = false;
    let linksToPotentialForm = false;
    let linksToYouNiSuru = false;
    let linksToYouNiNaru = false;
    for (const g of GRAMMAR_N4_S1_U04) {
      expect(g.jlptLevel).toBe("N4");
      expect(g.tier).toBe("free");
      expect(g.translationStatus?.id).toBe("reviewed");
      expect(g.translationStatus?.en).toBe("reviewed");
      expect(g.formation?.id.trim().length).toBeGreaterThan(0);
      expect(g.formation?.en?.trim().length).toBeGreaterThan(0);
      expect(g.examples.length).toBeGreaterThanOrEqual(3);
      expect(g.commonMistakes?.length ?? 0).toBeGreaterThanOrEqual(2);
      const links = [...(g.confusedWithIds ?? []), ...(g.relatedIds ?? [])];
      if (links.includes("grammar-n5-tsumori")) linksToTsumori = true;
      if (links.includes("grammar-n4-potential-form")) linksToPotentialForm = true;
      if (links.includes("grammar-n4-you-ni-suru")) linksToYouNiSuru = true;
      if (links.includes("grammar-n4-you-ni-naru")) linksToYouNiNaru = true;
      for (const m of g.commonMistakes ?? []) {
        expect(m.wrong.trim().length).toBeGreaterThan(0);
        expect(m.right.trim().length).toBeGreaterThan(0);
        expect(m.explanation.id.trim().length).toBeGreaterThan(0);
        expect(m.explanation.en?.trim().length).toBeGreaterThan(0);
      }
    }
    expect(linksToTsumori).toBe(true);
    expect(linksToPotentialForm).toBe(true);
    expect(linksToYouNiSuru).toBe(true);
    expect(linksToYouNiNaru).toBe(true);
  });

  it("preserves furigana on irregular N5-kanji ateji segments under beyond-n5 mode", () => {
    const allSegments = collectAllU04Segments();
    const seenAteji = new Set<string>();

    for (const { where, seg } of allSegments) {
      for (const word of ATEJI_SURFACES) {
        if (seg.surface.includes(word)) {
          seenAteji.add(word);
          expect(
            seg.preserveFurigana,
            `missing preserveFurigana: true on "${seg.surface}" at ${where}`,
          ).toBe(true);
          expect(
            shouldShowSegmentFurigana(
              seg,
              { showFurigana: true, furiganaMode: "beyond-n5" },
              N5_KANJI_SET,
            ),
            `furigana hidden for ateji "${seg.surface}" at ${where}`,
          ).toBe(true);
        }
      }
    }

    expect([...seenAteji].sort()).toEqual([...ATEJI_SURFACES].sort());
  });

  it("includes valid non-empty MP3 audio files, dual dialogues, Story Cast continuity, and 10 contextual miniCheck items", () => {
    expect(UNIT_N4_S1_U04.id).toBe("n4-s1-u04-plans-volitional");
    expect(UNIT_N4_S1_U04.slug).toBe("n4-s1-u04-plans-volitional");
    expect(UNIT_N4_S1_U04.level).toBe("N4");
    expect(UNIT_N4_S1_U04.stageId).toBe("n4-s1");
    expect(UNIT_N4_S1_U04.order).toBe(4);
    expect(UNIT_N4_S1_U04.tier).toBe("free");
    expect(UNIT_N4_S1_U04.prerequisiteUnitIds).toContain("n4-s1-u03-prep-and-habits");
    expect(UNIT_N4_S1_U04.canDo?.id.trim().length).toBeGreaterThan(0);
    expect(UNIT_N4_S1_U04.canDo?.en?.trim().length).toBeGreaterThan(0);
    expect(UNIT_N4_S1_U04.storyOpener?.id.trim().length).toBeGreaterThan(0);
    expect(UNIT_N4_S1_U04.storyOpener?.en?.trim().length).toBeGreaterThan(0);
    expect(UNIT_N4_S1_U04.cultureNote?.id.trim().length).toBeGreaterThan(0);
    expect(UNIT_N4_S1_U04.cultureNote?.en?.trim().length).toBeGreaterThan(0);

    const registers = new Set((UNIT_N4_S1_U04.dialogues ?? []).map((d) => d.register));
    expect(registers.has("polite")).toBe(true);
    expect(registers.has("casual")).toBe(true);

    const audioUrls = [
      ...(UNIT_N4_S1_U04.dialogues ?? []).map((d) => d.audio?.url),
      ...CHOUKAI_N4_S1_U04.map((c) => c.audio.url),
    ];
    for (const url of audioUrls) {
      expect(url).toMatch(/^\/audio\/(choukai|dialogues)-n4\/.+\.mp3$/);
      const diskPath = path.join(process.cwd(), "public", url!.replace(/^\//, ""));
      expect(fs.existsSync(diskPath), `missing MP3 ${diskPath}`).toBe(true);
      const stat = fs.statSync(diskPath);
      expect(stat.size, `empty MP3 ${diskPath}`).toBeGreaterThan(10_000);
    }

    expect(DOKKAI_N4_S1_U04.length).toBe(1);
    expect(DOKKAI_N4_S1_U04[0].questions.length).toBeGreaterThanOrEqual(2);
    expect(CHOUKAI_N4_S1_U04.length).toBe(1);
    expect(CHOUKAI_N4_S1_U04[0].ttsScript?.text.trim().length).toBeGreaterThan(0);
    expect(CHOUKAI_N4_S1_U04[0].ttsScript?.rate).toBeGreaterThanOrEqual(0.95);
    expect(CHOUKAI_N4_S1_U04[0].ttsScript?.rate).toBeLessThanOrEqual(1.0);

    const storyBlob = [
      UNIT_N4_S1_U04.storyOpener?.id ?? "",
      ...DOKKAI_N4_S1_U04.map((d) => d.translation.id),
      ...CHOUKAI_N4_S1_U04.map((c) => c.context.id),
    ].join(" ");
    expect(STORY_CAST_NAMES.some((n) => storyBlob.includes(n))).toBe(true);
    for (const cast of ["Raka", "Miki", "Kenji", "Siti", "Haruka"]) {
      expect(storyBlob, `missing ${cast} in unit story/dokkai/choukai`).toContain(cast);
    }

    expect(UNIT_N4_S1_U04.miniCheck.length).toBeGreaterThanOrEqual(8);
    expect(UNIT_N4_S1_U04.miniCheck.length).toBeLessThanOrEqual(10);
    expect(UNIT_N4_S1_U04.miniCheck.some((q) => Boolean(q.starOrder))).toBe(true);
    expect(UNIT_N4_S1_U04.miniCheck.some((q) => Boolean(q.audio?.url))).toBe(true);
    for (const q of UNIT_N4_S1_U04.miniCheck) {
      expect(q.explanation.id.length).toBeGreaterThan(30);
      expect(q.explanation.en?.length ?? 0).toBeGreaterThan(20);
      expect(q.prompt.id.toLowerCase()).not.toContain("digunakan untuk");
      if (q.starOrder) {
        const optIds = new Set(q.options.map((o) => o.id));
        expect(q.starOrder.correctOrderOptionIds.length).toBe(4);
        for (const id of q.starOrder.correctOrderOptionIds) {
          expect(optIds.has(id)).toBe(true);
        }
        expect(q.answerOptionId).toBe(
          q.starOrder.correctOrderOptionIds[q.starOrder.starSlotIndex],
        );
      }
    }
  });
});
