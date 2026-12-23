import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CONTENT_BUNDLE } from "@/data/bundle";
import { resolveStageScaffolding } from "@/lib/scaffolding";

describe("Stage 3 (n5-s3) — Selera, Sifat & Cerita Singkat", () => {
  const stage = (CONTENT_BUNDLE.stages ?? []).find((item) => item.id === "n5-s3");
  const expectedStudyIds = [
    "n5-s3-u01-i-na-adjectives",
    "n5-s3-u02-past-and-reasons",
    "n5-s3-u03-compare-and-rank",
    "n5-s3-u04-wants-and-invites",
  ];
  const expectedReviewId = "n5-s3-r01-description-check";
  const allStageIds = [...expectedStudyIds, expectedReviewId];

  it("defines Stage 3 with 4 study units, 1 review unit, romaji OFF, and free tier", () => {
    expect(stage).toBeDefined();
    expect(stage?.defaultRomaji).toBe(false);
    expect(stage?.unitIds).toEqual(expectedStudyIds);
    expect(stage?.reviewUnitId).toBe(expectedReviewId);

    for (const id of expectedStudyIds) {
      const unit = CONTENT_BUNDLE.units.find((item) => item.id === id);
      expect(unit, `missing unit ${id}`).toBeDefined();
      expect(unit?.stageId).toBe("n5-s3");
      expect(unit?.unitKind).toBe("study");
      expect(unit?.tier).toBe("free");
      expect(unit?.canDo?.id.trim().length).toBeGreaterThan(0);
      expect(unit?.storyOpener?.id.trim().length).toBeGreaterThan(0);
      expect(unit?.coreVocabIds?.length ?? 0).toBeGreaterThanOrEqual(18);
      expect(unit?.coreVocabIds?.length ?? 0).toBeLessThanOrEqual(22);
      expect(unit?.dialogues?.length ?? 0).toBeGreaterThanOrEqual(1);
      expect(unit?.dokkaiIds.length).toBeGreaterThanOrEqual(1);
      expect(unit?.choukaiIds?.length ?? 0).toBeGreaterThanOrEqual(1);
      expect(unit?.cultureNote?.id.trim().length).toBeGreaterThan(0);
      expect(unit?.miniCheck.length).toBeGreaterThanOrEqual(8);
      expect(unit?.miniCheck.length).toBeLessThanOrEqual(10);
      expect(unit?.miniCheck.some((q) => Boolean(q.starOrder))).toBe(true);
      expect(unit?.miniCheck.some((q) => Boolean(q.audio?.url))).toBe(true);
    }

    const reviewUnit = CONTENT_BUNDLE.units.find((item) => item.id === expectedReviewId);
    expect(reviewUnit).toBeDefined();
    expect(reviewUnit?.unitKind).toBe("review");
    expect(reviewUnit?.tier).toBe("free");
    expect(reviewUnit?.miniCheck.length).toBeGreaterThanOrEqual(10);
    expect(reviewUnit?.miniCheck.length).toBeLessThanOrEqual(12);
    expect(reviewUnit?.reviewSummary?.patternMap.length).toBeGreaterThanOrEqual(4);
    expect(reviewUnit?.reviewSummary?.confusedPairs.length).toBeGreaterThanOrEqual(4);
  });

  it("curates all linked Stage 3 vocab to reviewed with zero templates, no S0-S2 core duplication, and intact provenance", () => {
    const vocabMap = new Map(CONTENT_BUNDLE.vocab.map((item) => [item.id, item]));
    const priorCore = new Set<string>();
    for (const unit of CONTENT_BUNDLE.units) {
      if (unit.stageId && ["n5-s0", "n5-s1", "n5-s2"].includes(unit.stageId)) {
        for (const id of unit.coreVocabIds ?? []) priorCore.add(id);
      }
    }

    const s3Core = new Set<string>();
    const linkedIds = new Set<string>();

    for (const id of allStageIds) {
      const unit = CONTENT_BUNDLE.units.find((item) => item.id === id);
      for (const vocabId of unit?.coreVocabIds ?? []) {
        expect(priorCore.has(vocabId), `duplicate core vocab from S0-S2: ${vocabId}`).toBe(false);
        expect(s3Core.has(vocabId), `duplicate core vocab inside S3: ${vocabId}`).toBe(false);
        s3Core.add(vocabId);
        linkedIds.add(vocabId);
      }
      for (const vocabId of unit?.bonusVocabIds ?? []) linkedIds.add(vocabId);
    }

    expect(s3Core.size).toBe(80);

    for (const vocabId of linkedIds) {
      const entry = vocabMap.get(vocabId);
      expect(entry, `missing vocab ${vocabId}`).toBeDefined();
      expect(entry?.reading.trim().length).toBeGreaterThan(0);
      expect(entry?.romaji.trim().length).toBeGreaterThan(0);
      expect(entry?.meaning.en?.trim().length).toBeGreaterThan(0);
      expect(entry?.tier).toBe("free");

      if (entry?.sourceType !== "original") {
        expect(entry?.translationStatus?.id, `draft id on ${vocabId}`).toBe("reviewed");
        expect(entry?.provenance?.source, `missing provenance on ${vocabId}`).toBeTruthy();
      }

      for (const ex of entry?.examples ?? []) {
        expect(ex.translation.id.toLowerCase()).not.toContain("ini adalah");
      }
    }
  });

  it("enriches all Stage 3 grammar entries with formation, >=2 examples, and commonMistakes", () => {
    const grammarMap = new Map(CONTENT_BUNDLE.grammar.map((item) => [item.id, item]));
    const grammarIds = new Set<string>();
    for (const id of allStageIds) {
      const unit = CONTENT_BUNDLE.units.find((item) => item.id === id);
      for (const gId of unit?.grammarIds ?? []) grammarIds.add(gId);
    }

    for (const gId of grammarIds) {
      const entry = grammarMap.get(gId);
      expect(entry, `missing grammar ${gId}`).toBeDefined();
      expect(entry?.formation?.id.trim().length, `missing formation on ${gId}`).toBeGreaterThan(0);
      expect(entry?.examples.length ?? 0, `too few examples on ${gId}`).toBeGreaterThanOrEqual(2);
      expect(entry?.commonMistakes?.length ?? 0, `missing commonMistakes on ${gId}`).toBeGreaterThanOrEqual(1);
    }
  });

  it("links Stage 3 kanji with valid KanjiVG SVGs on disk", () => {
    const kanjiMap = new Map(CONTENT_BUNDLE.kanji.map((item) => [item.id, item]));
    const refMap = new Map(CONTENT_BUNDLE.strokeOrderRefs.map((item) => [item.id, item]));

    for (const id of expectedStudyIds) {
      const unit = CONTENT_BUNDLE.units.find((item) => item.id === id);
      for (const kId of unit?.kanjiIds ?? []) {
        const kanji = kanjiMap.get(kId);
        expect(kanji, `missing kanji ${kId}`).toBeDefined();
        expect(kanji?.strokeOrderRefIds.length ?? 0, `no SVG ref on ${kId}`).toBeGreaterThanOrEqual(1);
        for (const refId of kanji?.strokeOrderRefIds ?? []) {
          const ref = refMap.get(refId);
          expect(ref, `missing strokeOrderRef ${refId}`).toBeDefined();
          const svgPath = path.join(process.cwd(), "public", ref!.svgPath.replace(/^\//, ""));
          expect(fs.existsSync(svgPath), `missing SVG file ${svgPath}`).toBe(true);
        }
      }
    }
  });

  it("bundles MP3-backed Stage 3 choukai files that exist on disk", () => {
    const choukaiList = (CONTENT_BUNDLE.choukai ?? []).filter((item) =>
      item.id.startsWith("choukai-n5-s3-"),
    );
    expect(choukaiList.length).toBe(5);

    for (const item of choukaiList) {
      expect(item.audio.url).toMatch(/^\/audio\/choukai-n5\/.+\.mp3$/);
      const diskPath = path.join(process.cwd(), "public", item.audio.url!.replace(/^\//, ""));
      expect(fs.existsSync(diskPath), `missing audio file ${diskPath}`).toBe(true);
      expect(item.questions?.length ?? 0).toBeGreaterThanOrEqual(1);
    }
  });

  it("defaults romaji OFF via scaffolding policy and allows manual override", () => {
    expect(resolveStageScaffolding(stage).showRomaji).toBe(false);
    expect(resolveStageScaffolding(stage, { showRomaji: true }).showRomaji).toBe(true);
  });
});
