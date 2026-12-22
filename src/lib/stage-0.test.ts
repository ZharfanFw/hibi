import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CONTENT_BUNDLE } from "@/data/bundle";
import { resolveStageScaffolding } from "@/lib/scaffolding";

describe("Stage 0 (n5-s0) — Baca & Bunyi Dasar", () => {
  const stage = (CONTENT_BUNDLE.stages ?? []).find((item) => item.id === "n5-s0");
  const expectedStudyIds = [
    "n5-s0-u01-sounds-rhythm",
    "n5-s0-u02-hiragana-core",
    "n5-s0-u03-hiragana-combos",
    "n5-s0-u04-katakana-loanwords",
  ];
  const expectedReviewId = "n5-s0-r01-script-check";
  const allStageIds = [...expectedStudyIds, expectedReviewId];

  it("defines Stage 0 with 4 study units, 1 review unit, romaji ON, optionalSkip, and free tier", () => {
    expect(stage).toBeDefined();
    expect(stage?.defaultRomaji).toBe(true);
    expect(stage?.optionalSkip).toBe(true);
    expect(stage?.unitIds).toEqual(expectedStudyIds);
    expect(stage?.reviewUnitId).toBe(expectedReviewId);

    for (const id of allStageIds) {
      const unit = CONTENT_BUNDLE.units.find((item) => item.id === id);
      expect(unit, `missing unit ${id}`).toBeDefined();
      expect(unit?.stageId).toBe("n5-s0");
      expect(unit?.tier).toBe("free");
      expect(unit?.canDo?.id.trim().length).toBeGreaterThan(0);
      expect(unit?.canDo?.en?.trim().length).toBeGreaterThan(0);
      expect(unit?.storyOpener?.id.trim().length).toBeGreaterThan(0);
      expect(unit?.storyOpener?.en?.trim().length).toBeGreaterThan(0);
      expect(unit?.miniCheck.length).toBeGreaterThanOrEqual(8);
      expect(unit?.miniCheck.length).toBeLessThanOrEqual(10);
    }

    const reviewUnit = CONTENT_BUNDLE.units.find((item) => item.id === expectedReviewId);
    expect(reviewUnit?.unitKind).toBe("review");
    expect(reviewUnit?.reviewSummary?.patternMap.length).toBeGreaterThanOrEqual(4);
    expect(reviewUnit?.reviewSummary?.confusedPairs.length).toBeGreaterThanOrEqual(4);
  });

  it("curates all linked Stage 0 vocab to reviewed with zero templates and intact provenance", () => {
    const vocabMap = new Map(CONTENT_BUNDLE.vocab.map((item) => [item.id, item]));
    const linkedIds = new Set<string>();

    for (const id of allStageIds) {
      const unit = CONTENT_BUNDLE.units.find((item) => item.id === id);
      for (const vocabId of unit?.coreVocabIds ?? []) linkedIds.add(vocabId);
      for (const vocabId of unit?.bonusVocabIds ?? []) linkedIds.add(vocabId);
    }

    expect(linkedIds.size).toBeGreaterThanOrEqual(75);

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

  it("bundles MP3-backed Stage 0 choukai files that exist on disk", () => {
    const choukaiList = (CONTENT_BUNDLE.choukai ?? []).filter((item) =>
      item.id.startsWith("choukai-n5-s0-"),
    );
    expect(choukaiList.length).toBe(5);

    for (const item of choukaiList) {
      expect(item.audio.url).toMatch(/^\/audio\/choukai-n5\/.+\.mp3$/);
      const diskPath = path.join(process.cwd(), "public", item.audio.url!.replace(/^\//, ""));
      expect(fs.existsSync(diskPath), `missing audio file ${diskPath}`).toBe(true);
      expect(item.questions?.length ?? 0).toBeGreaterThanOrEqual(1);
    }
  });

  it("defaults romaji ON via scaffolding policy and allows manual override", () => {
    expect(resolveStageScaffolding(stage).showRomaji).toBe(true);
    expect(resolveStageScaffolding(stage, { showRomaji: false }).showRomaji).toBe(false);
  });
});
