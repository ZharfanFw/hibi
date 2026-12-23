import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CONTENT_BUNDLE } from "@/data/bundle";
import { resolveStageScaffolding } from "@/lib/scaffolding";

describe("Stage 4B (n5-s4) — Izin/Larangan, Keluarga/Tubuh & Review Stage 4", () => {
  const stage = (CONTENT_BUNDLE.stages ?? []).find((item) => item.id === "n5-s4");
  const allStudyIds = [
    "n5-s4-u01-te-form-engine",
    "n5-s4-u02-directions-town",
    "n5-s4-u03-ongoing-and-states",
    "n5-s4-u04-permission-rules",
    "n5-s4-u05-family-health-giving",
  ];
  const stage4bStudyIds = [
    "n5-s4-u04-permission-rules",
    "n5-s4-u05-family-health-giving",
  ];
  const reviewId = "n5-s4-r01-te-form-check";

  it("completes Stage 4 with 5 study units and 1 review unit, romaji OFF, and free tier", () => {
    expect(stage).toBeDefined();
    expect(stage?.defaultRomaji).toBe(false);
    expect(stage?.unitIds).toEqual(allStudyIds);
    expect(stage?.reviewUnitId).toBe(reviewId);

    for (const id of stage4bStudyIds) {
      const unit = CONTENT_BUNDLE.units.find((item) => item.id === id);
      expect(unit, `missing unit ${id}`).toBeDefined();
      expect(unit?.stageId).toBe("n5-s4");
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

    const review = CONTENT_BUNDLE.units.find((item) => item.id === reviewId);
    expect(review).toBeDefined();
    expect(review?.unitKind).toBe("review");
    expect(review?.tier).toBe("free");
    expect(review?.reviewSummary?.patternMap.length ?? 0).toBeGreaterThanOrEqual(4);
    expect(review?.reviewSummary?.confusedPairs.length ?? 0).toBeGreaterThanOrEqual(4);
    expect(review?.miniCheck.length).toBeGreaterThanOrEqual(10);
    expect(review?.miniCheck.length).toBeLessThanOrEqual(12);
  });

  it("curates all linked Stage 4B vocab to reviewed with zero templates, no S0-S4A core duplication, and intact provenance", () => {
    const vocabMap = new Map(CONTENT_BUNDLE.vocab.map((item) => [item.id, item]));
    const priorCore = new Set<string>();
    for (const unit of CONTENT_BUNDLE.units) {
      if (
        (unit.stageId && ["n5-s0", "n5-s1", "n5-s2", "n5-s3"].includes(unit.stageId)) ||
        ["n5-s4-u01-te-form-engine", "n5-s4-u02-directions-town", "n5-s4-u03-ongoing-and-states"].includes(unit.id)
      ) {
        for (const id of unit.coreVocabIds ?? []) priorCore.add(id);
      }
    }

    const s4bCore = new Set<string>();
    const linkedIds = new Set<string>();

    for (const id of stage4bStudyIds) {
      const unit = CONTENT_BUNDLE.units.find((item) => item.id === id);
      for (const vocabId of unit?.coreVocabIds ?? []) {
        expect(priorCore.has(vocabId), `duplicate core vocab from S0-S4A: ${vocabId}`).toBe(false);
        expect(s4bCore.has(vocabId), `duplicate core vocab inside S4B: ${vocabId}`).toBe(false);
        s4bCore.add(vocabId);
        linkedIds.add(vocabId);
      }
      for (const vocabId of unit?.bonusVocabIds ?? []) linkedIds.add(vocabId);
    }

    expect(s4bCore.size).toBe(40);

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

  it("includes and enriches あげる/もらう/くれる and all Stage 4B grammar entries", () => {
    const grammarMap = new Map(CONTENT_BUNDLE.grammar.map((item) => [item.id, item]));
    expect(grammarMap.get("grammar-n5-ageru-morau-kureru")).toBeDefined();

    const grammarIds = new Set<string>();
    for (const id of [...stage4bStudyIds, reviewId]) {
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

  it("links Stage 4B kanji with valid KanjiVG SVGs on disk", () => {
    const kanjiMap = new Map(CONTENT_BUNDLE.kanji.map((item) => [item.id, item]));
    const refMap = new Map(CONTENT_BUNDLE.strokeOrderRefs.map((item) => [item.id, item]));

    for (const id of [...stage4bStudyIds, reviewId]) {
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

  it("bundles MP3-backed Stage 4 choukai files (6 total) that exist on disk", () => {
    const choukaiList = (CONTENT_BUNDLE.choukai ?? []).filter((item) =>
      item.id.startsWith("choukai-n5-s4-"),
    );
    expect(choukaiList.length).toBe(6);

    for (const item of choukaiList) {
      expect(item.audio.url).toMatch(/^\/audio\/choukai-n5\/.+\.mp3$/);
      const diskPath = path.join(process.cwd(), "public", item.audio.url!.replace(/^\//, ""));
      expect(fs.existsSync(diskPath), `missing audio file ${diskPath}`).toBe(true);
      expect(item.questions?.length ?? 0).toBeGreaterThanOrEqual(1);
    }
  });

  it("defaults romaji OFF via scaffolding policy", () => {
    expect(resolveStageScaffolding(stage).showRomaji).toBe(false);
  });
});
