import { describe, expect, it } from "vitest";
import { HIRAGANA_LIST, KATAKANA_LIST } from "@/data/kana";
import { createDefaultSnapshot, type ProgressSnapshot } from "@/lib/storage";
import { N5_UNITS } from "@/data/units-n5";
import {
  computeKanaStageSummary,
  computeRecommendedAction,
  computeUnitsStageSummary,
  isNewLearner,
} from "./learn-dashboard";

function makeSnapshot(overrides: Partial<ProgressSnapshot> = {}): ProgressSnapshot {
  return {
    ...createDefaultSnapshot(),
    ...overrides,
  };
}

describe("learn-dashboard", () => {
  it("detects a brand new learner snapshot", () => {
    const empty = makeSnapshot();
    expect(isNewLearner(empty)).toBe(true);

    const withLearning = makeSnapshot({
      learningStates: { "kana-h-a": "learning" },
    });
    expect(isNewLearner(withLearning)).toBe(false);

    const withOnlyNew = makeSnapshot({
      learningStates: { "kana-h-a": "new" },
    });
    expect(isNewLearner(withOnlyNew)).toBe(true);

    const withSrs = makeSnapshot({
      srsCards: {
        "kana-h-a": {
          repetitions: 1,
          intervalDays: 1,
          easeFactor: 2.5,
          dueAt: "2026-12-22T00:00:00.000Z",
          lapses: 0,
        },
      },
    });
    expect(isNewLearner(withSrs)).toBe(false);
  });

  it("summarizes kana mastery across Hiragana and Katakana", () => {
    const hiraBasic = HIRAGANA_LIST.filter((k) => k.category === "basic");
    const kataBasic = KATAKANA_LIST.filter((k) => k.category === "basic");
    const summary = computeKanaStageSummary({
      [hiraBasic[0].id]: "mastered",
      [hiraBasic[1].id]: "learning",
      [kataBasic[0].id]: "mastered",
    });

    expect(summary.total).toBeGreaterThan(0);
    expect(summary.mastered).toBe(2);
    expect(summary.learning).toBe(1);
    expect(summary.hiraganaBasicMastered).toBe(1);
    expect(summary.katakanaBasicMastered).toBe(1);
    expect(summary.ratio).toBeGreaterThan(0);
    expect(summary.ratio).toBeLessThanOrEqual(1);
  });

  it("summarizes unit completion progress", () => {
    const firstUnit = N5_UNITS[0];
    const snapshot = makeSnapshot({
      unitProgress: {
        [firstUnit.id]: {
          unitId: firstUnit.id,
          completedItemIds: [firstUnit.kanjiIds[0] ?? firstUnit.vocabIds[0]],
          miniCheckAttempts: 1,
          miniCheckBestScore: 85,
          completedAt: "2026-12-20T10:00:00.000Z",
          lastVisitedAt: "2026-12-20T10:00:00.000Z",
        },
      },
    });

    const summary = computeUnitsStageSummary(N5_UNITS, snapshot.unitProgress);
    expect(summary.totalUnits).toBe(N5_UNITS.length);
    expect(summary.completedUnits).toBe(1);
    expect(summary.items[0]?.isCompleted).toBe(true);
  });

  it("prioritizes due SRS review cards above next unit", () => {
    const now = new Date("2026-12-21T00:00:00.000Z");
    const snapshot = makeSnapshot({
      srsCards: {
        "kana-h-a": {
          repetitions: 1,
          intervalDays: 1,
          easeFactor: 2.5,
          dueAt: "2026-12-20T00:00:00.000Z",
          lapses: 0,
        },
        "kana-h-i": {
          repetitions: 1,
          intervalDays: 1,
          easeFactor: 2.5,
          dueAt: "2026-12-21T00:00:00.000Z",
          lapses: 0,
        },
      },
    });

    const action = computeRecommendedAction({
      snapshot,
      units: N5_UNITS,
      now,
      locale: "id",
    });

    expect(action.kind).toBe("review");
    expect(action.dueCount).toBe(2);
    expect(action.href).toBe("/id/review");
  });

  it("recommends the in-progress unit when no SRS cards are due", () => {
    const now = new Date("2026-12-21T00:00:00.000Z");
    const secondUnit = N5_UNITS[1];
    const snapshot = makeSnapshot({
      learningStates: { "kana-h-a": "mastered" },
      unitProgress: {
        [secondUnit.id]: {
          unitId: secondUnit.id,
          completedItemIds: [secondUnit.vocabIds[0]],
          miniCheckAttempts: 0,
          lastVisitedAt: "2026-12-20T12:00:00.000Z",
        },
      },
    });

    const action = computeRecommendedAction({
      snapshot,
      units: N5_UNITS,
      now,
      locale: "en",
    });

    expect(action.kind).toBe("unit");
    expect(action.unit?.id).toBe(secondUnit.id);
    expect(action.href).toBe(`/en/learn/${secondUnit.slug}`);
  });

  it("recommends starting Kana for a brand new learner", () => {
    const action = computeRecommendedAction({
      snapshot: makeSnapshot(),
      units: N5_UNITS,
      now: new Date("2026-12-21T00:00:00.000Z"),
      locale: "id",
    });

    expect(action.kind).toBe("kana");
    expect(action.href).toBe("/id/kana");
  });

  it("recommends exams when all units are completed and no reviews are due", () => {
    const unitProgress = Object.fromEntries(
      N5_UNITS.map((unit) => [
        unit.id,
        {
          unitId: unit.id,
          completedItemIds: [],
          miniCheckAttempts: 1,
          miniCheckBestScore: 100,
          completedAt: "2026-12-20T10:00:00.000Z",
          lastVisitedAt: "2026-12-20T10:00:00.000Z",
        },
      ]),
    );
    const snapshot = makeSnapshot({
      learningStates: { "kana-h-a": "mastered" },
      unitProgress,
    });

    const action = computeRecommendedAction({
      snapshot,
      units: N5_UNITS,
      now: new Date("2026-12-21T00:00:00.000Z"),
      locale: "id",
    });

    expect(action.kind).toBe("exams");
    expect(action.href).toBe("/id/exams");
  });
});
