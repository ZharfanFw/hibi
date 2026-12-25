import { describe, expect, it } from "vitest";
import { N5_STAGES } from "@/data/stages-n5";
import { N5_UNITS } from "@/data/units-n5";
import type { LearningUnit, QuizQuestion } from "@/lib/content/schema";
import { MINI_CHECK_PASS_SCORE } from "@/lib/unit-progress";
import {
  buildUnitPhaseUrl,
  deriveUnitPhases,
  getSiblingStageUnits,
  resolveActiveUnitPhase,
} from "./unit-phases";

function makeQuestion(id: string): QuizQuestion {
  return {
    id,
    type: "vocab",
    prompt: { id: `Soal ${id}`, en: `Question ${id}` },
    options: [
      { id: "a", label: { id: "A", en: "A" } },
      { id: "b", label: { id: "B", en: "B" } },
    ],
    answerOptionId: "a",
    explanation: { id: "Alasan.", en: "Reason." },
  };
}

function makeUnit(overrides: Partial<LearningUnit> = {}): LearningUnit {
  return {
    id: "n5-u01-sample",
    slug: "sample",
    order: 1,
    level: "N5",
    title: { id: "Unit Contoh", en: "Sample Unit" },
    summary: { id: "Ringkasan.", en: "Summary." },
    estimatedMinutes: 15,
    kanjiIds: ["kanji-1"],
    vocabIds: ["vocab-core-1", "vocab-bonus-1"],
    coreVocabIds: ["vocab-core-1"],
    bonusVocabIds: ["vocab-bonus-1"],
    grammarIds: ["grammar-1"],
    dokkaiIds: ["dokkai-1"],
    choukaiIds: ["choukai-1"],
    miniCheck: [makeQuestion("q1")],
    sourceType: "original",
    ...overrides,
  };
}

describe("deriveUnitPhases", () => {
  it("builds up to four ordered phases with core-only item IDs (excluding Bonus Vocabulary)", () => {
    const unit = makeUnit();
    const phases = deriveUnitPhases(unit);

    expect(phases.map((p) => p.id)).toEqual([
      "opener-vocab",
      "grammar",
      "context",
      "mini-check",
    ]);
    expect(phases.map((p) => p.step)).toEqual([1, 2, 3, 4]);
    expect(phases[0].itemIds).toEqual(["kanji-1", "vocab-core-1"]);
    expect(phases[0].itemIds).not.toContain("vocab-bonus-1");
    expect(phases[1].itemIds).toEqual(["grammar-1"]);
    expect(phases[2].itemIds).toEqual(["dokkai-1", "choukai-1"]);
    expect(phases[3].itemIds).toEqual([]);
    expect(phases[3].isAssessment).toBe(true);
    expect(phases[0].hasReviewSummaryAtTop).toBe(false);
  });

  it("omits empty phases and renumbers steps sequentially", () => {
    const stage0Unit = makeUnit({
      kanjiIds: [],
      grammarIds: [],
      dokkaiIds: [],
      choukaiIds: ["choukai-1"],
    });
    const stage0Phases = deriveUnitPhases(stage0Unit);
    expect(stage0Phases.map((p) => [p.step, p.id])).toEqual([
      [1, "opener-vocab"],
      [2, "context"],
      [3, "mini-check"],
    ]);

    const stage6LikeUnit = makeUnit({
      kanjiIds: [],
      vocabIds: [],
      coreVocabIds: [],
      bonusVocabIds: [],
      grammarIds: ["grammar-1"],
      dokkaiIds: ["dokkai-1"],
      choukaiIds: [],
    });
    const stage6Phases = deriveUnitPhases(stage6LikeUnit);
    expect(stage6Phases.map((p) => [p.step, p.id])).toEqual([
      [1, "grammar"],
      [2, "context"],
      [3, "mini-check"],
    ]);
  });

  it("places Review Unit pattern map and confused pairs at the top of Phase 1 even when kanji and vocab are empty", () => {
    const reviewUnit = makeUnit({
      unitKind: "review",
      kanjiIds: [],
      vocabIds: [],
      coreVocabIds: [],
      bonusVocabIds: [],
      grammarIds: [],
      dokkaiIds: [],
      choukaiIds: ["choukai-r01"],
      reviewSummary: {
        patternMap: [{ id: "Pola 1", en: "Pattern 1" }],
        confusedPairs: [],
      },
    });

    const phases = deriveUnitPhases(reviewUnit);
    expect(phases.map((p) => p.id)).toEqual([
      "opener-vocab",
      "context",
      "mini-check",
    ]);
    expect(phases[0].hasReviewSummaryAtTop).toBe(true);
    expect(phases[0].isCompleted).toBe(false);

    const active = resolveActiveUnitPhase(phases, null);
    expect(active?.id).toBe("opener-vocab");
  });

  it("marks individual phases complete from core items and marks Mini-Check complete only on passing score", () => {
    const unit = makeUnit();
    const phases = deriveUnitPhases(unit, {
      unitId: unit.id,
      completedItemIds: ["kanji-1", "vocab-core-1", "vocab-bonus-1"],
      miniCheckBestScore: MINI_CHECK_PASS_SCORE - 10,
      miniCheckAttempts: 1,
      lastVisitedAt: "2026-12-25T04:00:00.000Z",
    });

    expect(phases[0].completedCount).toBe(2);
    expect(phases[0].totalCount).toBe(2);
    expect(phases[0].isCompleted).toBe(true);
    expect(phases[1].isCompleted).toBe(false);
    expect(phases[2].isCompleted).toBe(false);
    expect(phases[3].isCompleted).toBe(false);

    const passedPhases = deriveUnitPhases(unit, {
      unitId: unit.id,
      completedItemIds: ["kanji-1", "vocab-core-1", "grammar-1", "dokkai-1", "choukai-1"],
      miniCheckBestScore: MINI_CHECK_PASS_SCORE,
      miniCheckAttempts: 1,
      lastVisitedAt: "2026-12-25T05:00:00.000Z",
    });
    expect(passedPhases.every((phase) => phase.isCompleted)).toBe(true);
  });

  it("keeps real N5 dataset units valid with zero missing-phase dead ends", () => {
    const stage0 = N5_STAGES.find((stage) => stage.id === "n5-s0");
    const stage0Review = N5_UNITS.find((u) => u.id === "n5-s0-r01-script-check");
    expect(stage0Review).toBeDefined();
    const reviewPhases = deriveUnitPhases(stage0Review!);
    expect(reviewPhases[0]?.id).toBe("opener-vocab");
    expect(reviewPhases[0]?.hasReviewSummaryAtTop).toBe(true);
    expect(reviewPhases.some((p) => p.id === "grammar")).toBe(false);

    const siblings = getSiblingStageUnits(N5_UNITS, stage0);
    expect(siblings.map((u) => u.id)).toEqual([
      ...stage0!.unitIds,
      stage0!.reviewUnitId,
    ]);
  });
});

describe("resolveActiveUnitPhase and URL helper", () => {
  it("honors valid requested phases, falls back to first incomplete phase for missing/invalid/omitted params, and wraps to first phase when all complete", () => {
    const unit = makeUnit({ grammarIds: [] });
    const partialPhases = deriveUnitPhases(unit, {
      unitId: unit.id,
      completedItemIds: ["kanji-1", "vocab-core-1"],
      miniCheckAttempts: 0,
      lastVisitedAt: "2026-12-25T04:00:00.000Z",
    });

    expect(resolveActiveUnitPhase(partialPhases, "mini-check")?.id).toBe(
      "mini-check",
    );
    expect(resolveActiveUnitPhase(partialPhases, "opener-vocab")?.id).toBe(
      "opener-vocab",
    );
    expect(resolveActiveUnitPhase(partialPhases, null)?.id).toBe("context");
    expect(resolveActiveUnitPhase(partialPhases, "grammar")?.id).toBe("context");
    expect(resolveActiveUnitPhase(partialPhases, "nonsense")?.id).toBe("context");

    const donePhases = deriveUnitPhases(unit, {
      unitId: unit.id,
      completedItemIds: ["kanji-1", "vocab-core-1", "dokkai-1", "choukai-1"],
      miniCheckBestScore: 100,
      miniCheckAttempts: 1,
      lastVisitedAt: "2026-12-25T05:00:00.000Z",
    });
    expect(resolveActiveUnitPhase(donePhases, null)?.id).toBe("opener-vocab");
    expect(resolveActiveUnitPhase(donePhases, "context")?.id).toBe("context");
  });

  it("updates the phase query parameter while preserving unrelated query params and hash", () => {
    expect(buildUnitPhaseUrl("", "", "grammar")).toBe("?phase=grammar");
    expect(buildUnitPhaseUrl("?foo=1&phase=opener-vocab", "#top", "context")).toBe(
      "?foo=1&phase=context#top",
    );
  });
});
