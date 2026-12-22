import { describe, expect, it } from "vitest";
import type { LearningUnit, QuizQuestion } from "@/lib/content/schema";
import { createDefaultSnapshot } from "@/lib/storage";
import {
  MINI_CHECK_PASS_SCORE,
  applyUnitItemCompletion,
  applyUnitMiniCheckSubmission,
  calculateUnitProgress,
  getUnitItemIds,
  recommendNextUnit,
  scoreMiniCheck,
} from "./unit-progress";

function makeQuestion(
  id: string,
  answerOptionId: string,
): QuizQuestion {
  return {
    id,
    type: "vocab",
    prompt: { id: `Pertanyaan ${id}`, en: `Question ${id}` },
    options: [
      { id: "a", label: { id: "A", en: "A" } },
      { id: "b", label: { id: "B", en: "B" } },
    ],
    answerOptionId,
    explanation: { id: "Penjelasan.", en: "Explanation." },
  };
}

function makeUnit(overrides: Partial<LearningUnit> = {}): LearningUnit {
  return {
    id: "n5-u01-test",
    slug: "test",
    order: 1,
    level: "N5",
    title: { id: "Unit Uji", en: "Test Unit" },
    summary: { id: "Ringkasan.", en: "Summary." },
    estimatedMinutes: 15,
    kanjiIds: ["kanji-1", "kanji-2"],
    vocabIds: ["vocab-1"],
    grammarIds: ["grammar-1"],
    dokkaiIds: ["dokkai-1"],
    miniCheck: [makeQuestion("q1", "a"), makeQuestion("q2", "b")],
    sourceType: "original",
    ...overrides,
  };
}

describe("unit progress calculation", () => {
  it("collects unique item IDs across all four content collections", () => {
    const unit = makeUnit({
      kanjiIds: ["kanji-1", "kanji-1"],
      vocabIds: ["vocab-1"],
      grammarIds: ["grammar-1"],
      dokkaiIds: ["dokkai-1"],
    });

    expect(getUnitItemIds(unit)).toEqual([
      "kanji-1",
      "vocab-1",
      "grammar-1",
      "dokkai-1",
    ]);
  });

  it("calculates progress from valid completed item IDs only", () => {
    const unit = makeUnit();
    const summary = calculateUnitProgress(unit, {
      unitId: unit.id,
      completedItemIds: ["kanji-1", "vocab-1", "unknown-item"],
      miniCheckBestScore: 60,
      miniCheckAttempts: 1,
      lastVisitedAt: "2026-12-20T04:00:00.000Z",
    });

    expect(summary.totalItems).toBe(5);
    expect(summary.completedItems).toBe(2);
    expect(summary.completionRatio).toBeCloseTo(2 / 5);
    expect(summary.completionPercent).toBe(40);
    expect(summary.miniCheckBestScore).toBe(60);
    expect(summary.miniCheckPassed).toBe(false);
    expect(summary.allItemsComplete).toBe(false);
    expect(summary.isCompleted).toBe(false);
  });

  it("marks a unit complete when all items are finished or the mini-check passes", () => {
    const unit = makeUnit();
    const allItems = calculateUnitProgress(unit, {
      unitId: unit.id,
      completedItemIds: getUnitItemIds(unit),
      miniCheckAttempts: 0,
      lastVisitedAt: "2026-12-20T04:00:00.000Z",
    });
    expect(allItems.isCompleted).toBe(true);
    expect(allItems.allItemsComplete).toBe(true);

    const passedMiniCheck = calculateUnitProgress(unit, {
      unitId: unit.id,
      completedItemIds: [],
      miniCheckBestScore: MINI_CHECK_PASS_SCORE,
      miniCheckAttempts: 1,
      lastVisitedAt: "2026-12-20T04:00:00.000Z",
    });
    expect(passedMiniCheck.miniCheckPassed).toBe(true);
    expect(passedMiniCheck.isCompleted).toBe(true);
  });
});

describe("mini-check scoring", () => {
  it("scores answers and reports only answered incorrect question IDs", () => {
    const questions = [
      makeQuestion("q1", "a"),
      makeQuestion("q2", "b"),
      makeQuestion("q3", "a"),
    ];

    const result = scoreMiniCheck(questions, {
      q1: "a",
      q2: "a",
    });

    expect(result.total).toBe(3);
    expect(result.answeredCount).toBe(2);
    expect(result.correctCount).toBe(1);
    expect(result.score).toBe(33);
    expect(result.passed).toBe(false);
    expect(result.wrongQuestionIds).toEqual(["q2"]);
  });

  it("passes at the configured threshold", () => {
    const questions = [makeQuestion("q1", "a"), makeQuestion("q2", "b")];
    const result = scoreMiniCheck(questions, { q1: "a", q2: "b" });

    expect(result.score).toBe(100);
    expect(result.passed).toBe(true);
    expect(result.wrongQuestionIds).toEqual([]);
  });
});

describe("unit progress mutations", () => {
  it("completes an item, records activity, and is idempotent for already completed items", () => {
    const unit = makeUnit();
    const now = "2026-12-21T04:00:00.000Z";
    const snapshot = applyUnitItemCompletion(
      createDefaultSnapshot("UTC"),
      unit,
      "kanji-1",
      now,
      "UTC",
    );

    const entry = snapshot.unitProgress[unit.id];
    expect(entry).toBeDefined();
    expect(entry.unitId).toBe(unit.id);
    expect(entry.completedItemIds).toEqual(["kanji-1"]);
    expect(entry.lastVisitedAt).toBe(now);
    expect(snapshot.streak.activeDates).toContain("2026-12-21");
    expect(snapshot.dailyActivity["2026-12-21"]?.actions).toBe(1);

    const again = applyUnitItemCompletion(
      snapshot,
      unit,
      "kanji-1",
      "2026-12-21T05:00:00.000Z",
      "UTC",
    );
    expect(again).toBe(snapshot);
  });

  it("ignores unknown item IDs that do not belong to the unit", () => {
    const unit = makeUnit();
    const snapshot = createDefaultSnapshot("UTC");
    const next = applyUnitItemCompletion(
      snapshot,
      unit,
      "vocab-does-not-belong",
      "2026-12-21T04:00:00.000Z",
      "UTC",
    );
    expect(next).toBe(snapshot);
  });

  it("sets completedAt, lights streak, and unlocks the unit badge when the unit finishes", () => {
    const unit = makeUnit();
    let snapshot = createDefaultSnapshot("UTC");
    for (const itemId of getUnitItemIds(unit)) {
      snapshot = applyUnitItemCompletion(
        snapshot,
        unit,
        itemId,
        "2026-12-21T04:00:00.000Z",
        "UTC",
      );
    }

    const entry = snapshot.unitProgress[unit.id];
    expect(entry.completedAt).toBe("2026-12-21T04:00:00.000Z");
    expect(snapshot.streak.activeDates).toContain("2026-12-21");
    expect(snapshot.badges["unit-n5-01"]).toBeDefined();
  });

  it("records mini-check attempts, best score, wrong answers with unit source, and unlocks badge on pass", () => {
    const unit = makeUnit();
    const submittedAt = "2026-12-21T06:00:00.000Z";
    const { snapshot, result } = applyUnitMiniCheckSubmission(
      createDefaultSnapshot("UTC"),
      unit,
      { q1: "a", q2: "a" },
      submittedAt,
      "UTC",
    );

    expect(result.score).toBe(50);
    expect(result.passed).toBe(false);
    expect(snapshot.unitProgress[unit.id]?.miniCheckAttempts).toBe(1);
    expect(snapshot.unitProgress[unit.id]?.miniCheckBestScore).toBe(50);
    expect(snapshot.unitProgress[unit.id]?.completedAt).toBeUndefined();
    expect(snapshot.wrongAnswers["q2"]).toMatchObject({
      questionId: "q2",
      source: "unit",
      wrongCount: 1,
      resolved: false,
    });
    expect(snapshot.streak.activeDates).toContain("2026-12-21");
    expect(snapshot.badges["unit-n5-01"]).toBeUndefined();

    const passed = applyUnitMiniCheckSubmission(
      snapshot,
      unit,
      { q1: "a", q2: "b" },
      "2026-12-21T07:00:00.000Z",
      "UTC",
    );
    expect(passed.result.passed).toBe(true);
    expect(passed.snapshot.unitProgress[unit.id]?.miniCheckAttempts).toBe(2);
    expect(passed.snapshot.unitProgress[unit.id]?.miniCheckBestScore).toBe(100);
    expect(passed.snapshot.unitProgress[unit.id]?.completedAt).toBe(
      "2026-12-21T07:00:00.000Z",
    );
    expect(passed.snapshot.badges["unit-n5-01"]).toBeDefined();
  });
});

describe("next unit recommendation", () => {
  const unit1 = makeUnit({ id: "n5-u01-one", slug: "one", order: 1 });
  const unit2 = makeUnit({
    id: "n5-u02-two",
    slug: "two",
    order: 2,
    kanjiIds: [],
    vocabIds: ["vocab-2"],
    grammarIds: [],
    dokkaiIds: [],
  });
  const unit3 = makeUnit({
    id: "n5-u03-three",
    slug: "three",
    order: 3,
    kanjiIds: [],
    vocabIds: ["vocab-3"],
    grammarIds: [],
    dokkaiIds: [],
  });
  const units = [unit3, unit1, unit2];

  it("recommends the first unit in order when nothing is started", () => {
    expect(recommendNextUnit(units, {})).toBe(unit1);
  });

  it("resumes the most recently visited in-progress unit", () => {
    const resumeUnit3 = makeUnit({
      id: "n5-u03-three",
      slug: "three",
      order: 3,
      kanjiIds: [],
      vocabIds: ["vocab-3", "vocab-3b"],
      grammarIds: [],
      dokkaiIds: [],
    });
    const unitProgress = {
      [unit2.id]: {
        unitId: unit2.id,
        completedItemIds: [],
        miniCheckBestScore: 50,
        miniCheckAttempts: 1,
        lastVisitedAt: "2026-12-20T02:00:00.000Z",
      },
      [resumeUnit3.id]: {
        unitId: resumeUnit3.id,
        completedItemIds: ["vocab-3"],
        miniCheckAttempts: 0,
        lastVisitedAt: "2026-12-21T02:00:00.000Z",
      },
    };

    expect(
      recommendNextUnit([unit3, unit1, unit2, resumeUnit3], unitProgress),
    ).toBe(resumeUnit3);
  });

  it("advances to the next incomplete unit after completing the current one", () => {
    const unitProgress = {
      [unit1.id]: {
        unitId: unit1.id,
        completedItemIds: getUnitItemIds(unit1),
        miniCheckAttempts: 0,
        completedAt: "2026-12-21T02:00:00.000Z",
        lastVisitedAt: "2026-12-21T02:00:00.000Z",
      },
    };

    expect(recommendNextUnit(units, unitProgress)).toBe(unit2);
  });

  it("returns null when all units are complete", () => {
    const unitProgress = {
      [unit1.id]: {
        unitId: unit1.id,
        completedItemIds: [],
        miniCheckBestScore: 100,
        miniCheckAttempts: 1,
        completedAt: "2026-12-21T02:00:00.000Z",
        lastVisitedAt: "2026-12-21T02:00:00.000Z",
      },
      [unit2.id]: {
        unitId: unit2.id,
        completedItemIds: ["vocab-2"],
        miniCheckAttempts: 0,
        lastVisitedAt: "2026-12-21T03:00:00.000Z",
      },
      [unit3.id]: {
        unitId: unit3.id,
        completedItemIds: ["vocab-3"],
        miniCheckAttempts: 0,
        lastVisitedAt: "2026-12-21T04:00:00.000Z",
      },
    };

    expect(recommendNextUnit(units, unitProgress)).toBeNull();
  });

  it("includes coreVocabIds, bonusVocabIds, and choukaiIds in unit item tracking", () => {
    const unit = makeUnit({
      vocabIds: [],
      coreVocabIds: ["vocab-core-1"],
      bonusVocabIds: ["vocab-bonus-1"],
      choukaiIds: ["choukai-1"],
    });

    expect(getUnitItemIds(unit)).toEqual([
      "kanji-1",
      "kanji-2",
      "vocab-core-1",
      "vocab-bonus-1",
      "grammar-1",
      "dokkai-1",
      "choukai-1",
    ]);
  });
});
