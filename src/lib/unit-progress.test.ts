import { describe, expect, it } from "vitest";
import type { LearningUnit, QuizQuestion } from "@/lib/content/schema";
import { createDefaultSnapshot } from "@/lib/storage";
import {
  MINI_CHECK_PASS_SCORE,
  applyUnitItemCompletion,
  applyUnitItemsCompletion,
  applyUnitMiniCheckSubmission,
  calculateUnitProgress,
  getUnitCoreVocabIds,
  getUnitItemIds,
  getUnitVocabIds,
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

  it("excludes bonusVocabIds from core item tracking while keeping full vocab lookup", () => {
    const unit = makeUnit({
      vocabIds: ["vocab-core-1", "vocab-bonus-1"],
      coreVocabIds: ["vocab-core-1"],
      bonusVocabIds: ["vocab-bonus-1"],
      choukaiIds: ["choukai-1"],
    });

    expect(getUnitVocabIds(unit)).toEqual(["vocab-core-1", "vocab-bonus-1"]);
    expect(getUnitCoreVocabIds(unit)).toEqual(["vocab-core-1"]);
    expect(getUnitItemIds(unit)).toEqual([
      "kanji-1",
      "kanji-2",
      "vocab-core-1",
      "grammar-1",
      "dokkai-1",
      "choukai-1",
    ]);

    const bonusWithoutExplicitCore = makeUnit({
      vocabIds: ["vocab-core-1", "vocab-bonus-1"],
      bonusVocabIds: ["vocab-bonus-1"],
    });
    expect(getUnitCoreVocabIds(bonusWithoutExplicitCore)).toEqual([
      "vocab-core-1",
    ]);
    expect(getUnitItemIds(bonusWithoutExplicitCore)).not.toContain(
      "vocab-bonus-1",
    );

    const bonusOnlyWithoutCore = makeUnit({
      vocabIds: ["vocab-bonus-1"],
      coreVocabIds: [],
      bonusVocabIds: ["vocab-bonus-1"],
    });
    expect(getUnitCoreVocabIds(bonusOnlyWithoutCore)).toEqual([]);
    expect(getUnitItemIds(bonusOnlyWithoutCore)).not.toContain("vocab-bonus-1");
  });

  it("ignores previously saved bonus vocab IDs in completion math and completes at 100% core items", () => {
    const unit = makeUnit({
      kanjiIds: ["kanji-1"],
      vocabIds: ["vocab-core-1", "vocab-bonus-1"],
      coreVocabIds: ["vocab-core-1"],
      bonusVocabIds: ["vocab-bonus-1"],
      grammarIds: ["grammar-1"],
      dokkaiIds: ["dokkai-1"],
    });

    const bonusOnly = calculateUnitProgress(unit, {
      unitId: unit.id,
      completedItemIds: ["vocab-bonus-1"],
      miniCheckAttempts: 0,
      lastVisitedAt: "2026-12-20T04:00:00.000Z",
    });
    expect(bonusOnly.totalItems).toBe(4);
    expect(bonusOnly.completedItems).toBe(0);
    expect(bonusOnly.completedItemIds).toEqual([]);
    expect(bonusOnly.completionPercent).toBe(0);
    expect(bonusOnly.isCompleted).toBe(false);

    const allCoreWithLegacyBonus = calculateUnitProgress(unit, {
      unitId: unit.id,
      completedItemIds: [
        "kanji-1",
        "vocab-core-1",
        "grammar-1",
        "dokkai-1",
        "vocab-bonus-1",
      ],
      miniCheckAttempts: 0,
      lastVisitedAt: "2026-12-20T04:00:00.000Z",
    });
    expect(allCoreWithLegacyBonus.totalItems).toBe(4);
    expect(allCoreWithLegacyBonus.completedItems).toBe(4);
    expect(allCoreWithLegacyBonus.completionPercent).toBe(100);
    expect(allCoreWithLegacyBonus.allItemsComplete).toBe(true);
    expect(allCoreWithLegacyBonus.isCompleted).toBe(true);

    const allCoreWithoutBonus = calculateUnitProgress(unit, {
      unitId: unit.id,
      completedItemIds: ["kanji-1", "vocab-core-1", "grammar-1", "dokkai-1"],
      miniCheckAttempts: 0,
      lastVisitedAt: "2026-12-20T04:00:00.000Z",
    });
    expect(allCoreWithoutBonus.completionPercent).toBe(100);
    expect(allCoreWithoutBonus.allItemsComplete).toBe(true);
    expect(allCoreWithoutBonus.isCompleted).toBe(true);
  });

  it("batches multiple core item completions atomically, idempotently, and preserves saved bonus IDs", () => {
    const unit = makeUnit({
      kanjiIds: ["kanji-1"],
      vocabIds: ["vocab-core-1", "vocab-bonus-1"],
      coreVocabIds: ["vocab-core-1"],
      bonusVocabIds: ["vocab-bonus-1"],
      grammarIds: ["grammar-1"],
      dokkaiIds: ["dokkai-1"],
    });
    const base = {
      ...createDefaultSnapshot("UTC"),
      unitProgress: {
        [unit.id]: {
          unitId: unit.id,
          completedItemIds: ["vocab-bonus-1"],
          miniCheckAttempts: 0,
          lastVisitedAt: "2026-12-20T04:00:00.000Z",
        },
      },
    };

    const ignoredOnly = applyUnitItemsCompletion(
      base,
      unit,
      ["vocab-bonus-1", "unknown-id"],
      "2026-12-21T04:00:00.000Z",
      "UTC",
    );
    expect(ignoredOnly).toBe(base);

    const batch1 = applyUnitItemsCompletion(
      base,
      unit,
      ["kanji-1", "vocab-core-1", "kanji-1", "vocab-bonus-1", "unknown-id"],
      "2026-12-21T04:00:00.000Z",
      "UTC",
    );
    expect(batch1.unitProgress[unit.id]?.completedItemIds).toEqual([
      "vocab-bonus-1",
      "kanji-1",
      "vocab-core-1",
    ]);
    expect(batch1.dailyActivity["2026-12-21"]?.actions).toBe(1);
    expect(batch1.streak.activeDates).toContain("2026-12-21");
    expect(batch1.unitProgress[unit.id]?.completedAt).toBeUndefined();

    const idempotent = applyUnitItemsCompletion(
      batch1,
      unit,
      ["kanji-1", "vocab-core-1"],
      "2026-12-21T05:00:00.000Z",
      "UTC",
    );
    expect(idempotent).toBe(batch1);

    const finished = applyUnitItemsCompletion(
      batch1,
      unit,
      ["grammar-1", "dokkai-1"],
      "2026-12-21T06:00:00.000Z",
      "UTC",
    );
    expect(finished.unitProgress[unit.id]?.completedAt).toBe(
      "2026-12-21T06:00:00.000Z",
    );
    expect(finished.badges["unit-n5-01"]).toBeDefined();
  });

  it("ignores bonus vocab IDs in single-item completion as well", () => {
    const unit = makeUnit({
      vocabIds: ["vocab-core-1", "vocab-bonus-1"],
      coreVocabIds: ["vocab-core-1"],
      bonusVocabIds: ["vocab-bonus-1"],
    });
    const snapshot = createDefaultSnapshot("UTC");
    expect(
      applyUnitItemCompletion(
        snapshot,
        unit,
        "vocab-bonus-1",
        "2026-12-21T04:00:00.000Z",
        "UTC",
      ),
    ).toBe(snapshot);
  });

  it("marks unit complete on passing 80% mini-check while still logging the wrong answer", () => {
    const unit = makeUnit({
      miniCheck: [
        makeQuestion("q1", "a"),
        makeQuestion("q2", "a"),
        makeQuestion("q3", "a"),
        makeQuestion("q4", "a"),
        makeQuestion("q5", "a"),
      ],
    });
    const { snapshot, result } = applyUnitMiniCheckSubmission(
      createDefaultSnapshot("UTC"),
      unit,
      { q1: "a", q2: "a", q3: "a", q4: "a", q5: "b" },
      "2026-12-21T08:00:00.000Z",
      "UTC",
    );
    expect(result.score).toBe(80);
    expect(result.passed).toBe(true);
    expect(result.wrongQuestionIds).toEqual(["q5"]);
    expect(snapshot.unitProgress[unit.id]?.completedAt).toBe(
      "2026-12-21T08:00:00.000Z",
    );
    expect(snapshot.wrongAnswers["q5"]).toMatchObject({
      questionId: "q5",
      source: "unit",
      wrongCount: 1,
      resolved: false,
    });
    expect(snapshot.badges["unit-n5-01"]).toBeDefined();
  });
});
