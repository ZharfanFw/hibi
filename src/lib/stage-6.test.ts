import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CONTENT_BUNDLE } from "@/data/bundle";
import { resolveStageScaffolding } from "@/lib/scaffolding";

describe("Stage 6 (n5-s6) — Siap Ujian JLPT N5 & Capstone Review", () => {
  const stage = (CONTENT_BUNDLE.stages ?? []).find((item) => item.id === "n5-s6");
  const studyIds = [
    "n5-s6-u01-reading-listening-skills",
    "n5-s6-u02-grammar-star-strategy",
  ];
  const reviewId = "n5-s6-r01-n5-capstone";

  it("defines Stage 6 with 2 study units and 1 capstone review unit, romaji OFF, free tier, and zero new vocab overload", () => {
    expect(stage).toBeDefined();
    expect(stage?.order).toBe(6);
    expect(stage?.defaultRomaji).toBe(false);
    expect(stage?.defaultFuriganaMode).toBe("all");
    expect(stage?.optionalSkip).toBe(false);
    expect(stage?.unitIds).toEqual(studyIds);
    expect(stage?.reviewUnitId).toBe(reviewId);
    expect(resolveStageScaffolding(stage).showRomaji).toBe(false);

    for (const id of studyIds) {
      const unit = CONTENT_BUNDLE.units.find((item) => item.id === id);
      expect(unit, `missing unit ${id}`).toBeDefined();
      expect(unit?.stageId).toBe("n5-s6");
      expect(unit?.unitKind).toBe("study");
      expect(unit?.tier).toBe("free");
      expect(unit?.coreVocabIds?.length ?? 0).toBe(0);
      expect(unit?.bonusVocabIds?.length ?? 0).toBe(0);
      expect(unit?.dokkaiIds.length).toBeGreaterThanOrEqual(1);
      expect(unit?.choukaiIds?.length ?? 0).toBeGreaterThanOrEqual(1);
      expect(unit?.miniCheck.length).toBeGreaterThanOrEqual(8);
      expect(unit?.miniCheck.length).toBeLessThanOrEqual(12);
      expect(unit?.miniCheck.some((q) => Boolean(q.starOrder))).toBe(true);
      expect(unit?.miniCheck.some((q) => Boolean(q.audio?.url))).toBe(true);

      for (const dlg of unit?.dialogues ?? []) {
        expect(dlg.audio?.url).toMatch(/^\/audio\/dialogues-n5\/.+\.mp3$/);
        const diskPath = path.join(process.cwd(), "public", dlg.audio!.url!.replace(/^\//, ""));
        expect(fs.existsSync(diskPath), `missing dialogue MP3 ${diskPath}`).toBe(true);
      }
    }

    const review = CONTENT_BUNDLE.units.find((item) => item.id === reviewId);
    expect(review).toBeDefined();
    expect(review?.stageId).toBe("n5-s6");
    expect(review?.unitKind).toBe("review");
    expect(review?.tier).toBe("free");
    expect(review?.reviewSummary?.patternMap.length ?? 0).toBeGreaterThanOrEqual(5);
    expect(review?.reviewSummary?.confusedPairs.length ?? 0).toBeGreaterThanOrEqual(5);
    expect(review?.miniCheck.length).toBeGreaterThanOrEqual(8);
    expect(review?.miniCheck.length).toBeLessThanOrEqual(12);
    expect(review?.miniCheck.some((q) => Boolean(q.starOrder))).toBe(true);
    expect(review?.miniCheck.some((q) => Boolean(q.audio?.url))).toBe(true);
  });

  it("links the Capstone checklist directly to exam-jlpt-n5-mini and exam-jlpt-n5-full", () => {
    const review = CONTENT_BUNDLE.units.find((item) => item.id === reviewId);
    const combinedText = [
      review?.summary.id ?? "",
      review?.canDo?.id ?? "",
      review?.cultureNote?.id ?? "",
      ...(review?.reviewSummary?.patternMap ?? []).map((p) => p.id),
    ].join(" ");

    expect(combinedText).toContain("exam-jlpt-n5-mini");
    expect(combinedText).toContain("exam-jlpt-n5-full");
  });

  it("bundles 3 Stage 6 exam-oriented dokkai entries and 3 multi-voice choukai MP3 files on disk", () => {
    const dokkaiList = CONTENT_BUNDLE.dokkai.filter((item) =>
      item.id.startsWith("dokkai-n5-s6-"),
    );
    expect(dokkaiList.length).toBe(3);

    const choukaiList = (CONTENT_BUNDLE.choukai ?? []).filter((item) =>
      item.id.startsWith("choukai-n5-s6-"),
    );
    expect(choukaiList.length).toBe(3);

    for (const item of choukaiList) {
      expect(item.audio.url).toMatch(/^\/audio\/choukai-n5\/.+\.mp3$/);
      const diskPath = path.join(process.cwd(), "public", item.audio.url!.replace(/^\//, ""));
      expect(fs.existsSync(diskPath), `missing choukai MP3 ${diskPath}`).toBe(true);
      expect(item.questions?.length ?? 0).toBeGreaterThanOrEqual(1);
    }
  });
});
