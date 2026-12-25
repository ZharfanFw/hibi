import { describe, expect, it } from "vitest";
import { HIRAGANA_LIST, KATAKANA_LIST } from "@/data/kana";
import { createDefaultSnapshot, type ProgressSnapshot } from "@/lib/storage";
import { N5_STAGES } from "@/data/stages-n5";
import { N5_UNITS } from "@/data/units-n5";
import {
  buildUnitMap,
  computeKanaStageSummary,
  computeRecommendedAction,
  computeStageProgressSummaries,
  computeUnitsStageSummary,
  filterStagesByTrack,
  filterUnitsByTrack,
  isNewLearner,
  resolveActiveStage,
  resolveActiveTrackScope,
  resolveOptionalSkipStages,
  resolveUnitPrerequisites,
} from "./learn-dashboard";

function makeSnapshot(overrides: Partial<ProgressSnapshot> = {}): ProgressSnapshot {
  return {
    ...createDefaultSnapshot(),
    ...overrides,
  };
}

function makeCompletedEntry(unitId: string, bestScore = 90) {
  return {
    unitId,
    completedItemIds: [],
    miniCheckAttempts: 1,
    miniCheckBestScore: bestScore,
    completedAt: "2026-12-20T10:00:00.000Z",
    lastVisitedAt: "2026-12-20T10:00:00.000Z",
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

  it("computes full per-script Hiragana and Katakana mastery counts and percentages", () => {
    const hiraBasic = HIRAGANA_LIST.filter((k) => k.category === "basic");
    const hiraDakuten = HIRAGANA_LIST.filter((k) => k.category === "dakuten");
    const kataBasic = KATAKANA_LIST.filter((k) => k.category === "basic");

    const summary = computeKanaStageSummary({
      [hiraBasic[0].id]: "mastered",
      [hiraDakuten[0].id]: "mastered",
      [hiraBasic[1].id]: "learning",
      [kataBasic[0].id]: "mastered",
      [kataBasic[1].id]: "learning",
      [kataBasic[2].id]: "learning",
    });

    expect(summary.hiraganaTotal).toBe(HIRAGANA_LIST.length);
    expect(summary.hiraganaMastered).toBe(2);
    expect(summary.hiraganaLearning).toBe(1);
    expect(summary.hiraganaRatio).toBeCloseTo(2 / HIRAGANA_LIST.length);
    expect(summary.hiraganaPercent).toBe(
      Math.round((2 / HIRAGANA_LIST.length) * 100),
    );
    expect(summary.hiraganaBasicMastered).toBe(1);

    expect(summary.katakanaTotal).toBe(KATAKANA_LIST.length);
    expect(summary.katakanaMastered).toBe(1);
    expect(summary.katakanaLearning).toBe(2);
    expect(summary.katakanaRatio).toBeCloseTo(1 / KATAKANA_LIST.length);
    expect(summary.katakanaPercent).toBe(
      Math.round((1 / KATAKANA_LIST.length) * 100),
    );

    const empty = computeKanaStageSummary({});
    expect(empty.hiraganaMastered).toBe(0);
    expect(empty.hiraganaLearning).toBe(0);
    expect(empty.hiraganaPercent).toBe(0);
    expect(empty.katakanaMastered).toBe(0);
    expect(empty.katakanaLearning).toBe(0);
    expect(empty.katakanaPercent).toBe(0);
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

  it("computes per-stage completion summaries with completed count, total, ratio, and percent", () => {
    const stage0 = N5_STAGES[0];
    const stage1 = N5_STAGES[1];
    const stage0UnitIds = [...stage0.unitIds, stage0.reviewUnitId];

    const unitProgress = Object.fromEntries([
      ...stage0UnitIds.map((id) => [id, makeCompletedEntry(id)]),
      [stage1.unitIds[0], makeCompletedEntry(stage1.unitIds[0])],
      [stage1.unitIds[1], makeCompletedEntry(stage1.unitIds[1])],
    ]);

    const summaries = computeStageProgressSummaries(
      [...N5_STAGES].reverse(),
      N5_UNITS,
      unitProgress,
    );

    expect(summaries).toHaveLength(N5_STAGES.length);
    expect(summaries[0]?.stage.id).toBe(stage0.id);
    expect(summaries[0]?.totalUnits).toBe(stage0UnitIds.length);
    expect(summaries[0]?.completedUnits).toBe(stage0UnitIds.length);
    expect(summaries[0]?.ratio).toBe(1);
    expect(summaries[0]?.percent).toBe(100);
    expect(summaries[0]?.isCompleted).toBe(true);
    expect(summaries[0]?.items.map((item) => item.unit.id)).toEqual(
      stage0UnitIds,
    );

    const stage1UnitIds = [...stage1.unitIds, stage1.reviewUnitId];
    expect(summaries[1]?.stage.id).toBe(stage1.id);
    expect(summaries[1]?.totalUnits).toBe(stage1UnitIds.length);
    expect(summaries[1]?.completedUnits).toBe(2);
    expect(summaries[1]?.ratio).toBeCloseTo(2 / stage1UnitIds.length);
    expect(summaries[1]?.percent).toBe(
      Math.round((2 / stage1UnitIds.length) * 100),
    );
    expect(summaries[1]?.isCompleted).toBe(false);

    const last = summaries[summaries.length - 1];
    expect(last?.completedUnits).toBe(0);
    expect(last?.ratio).toBe(0);
    expect(last?.percent).toBe(0);
    expect(last?.isCompleted).toBe(false);
  });

  it("resolves Stage 0 as active for a brand new learner or non-unit activity only", () => {
    const newActive = resolveActiveStage({
      stages: [...N5_STAGES].reverse(),
      units: N5_UNITS,
      snapshot: makeSnapshot(),
    });
    expect(newActive?.id).toBe(N5_STAGES[0].id);

    const kanaOnlyActive = resolveActiveStage({
      stages: N5_STAGES,
      units: N5_UNITS,
      snapshot: makeSnapshot({
        learningStates: { "kana-h-a": "mastered" },
      }),
    });
    expect(kanaOnlyActive?.id).toBe(N5_STAGES[0].id);
  });

  it("resolves the stage containing the recommended next unit for mid-track learners", () => {
    const stage0 = N5_STAGES[0];
    const stage1 = N5_STAGES[1];
    const stage3 = N5_STAGES[3];

    const afterStage0 = resolveActiveStage({
      stages: N5_STAGES,
      units: N5_UNITS,
      snapshot: makeSnapshot({
        unitProgress: Object.fromEntries(
          [...stage0.unitIds, stage0.reviewUnitId].map((id) => [
            id,
            makeCompletedEntry(id),
          ]),
        ),
      }),
    });
    expect(afterStage0?.id).toBe(stage1.id);

    const jumpedUnit = N5_UNITS.find((u) => u.id === stage3.unitIds[1])!;
    const jumpedSnapshot = makeSnapshot({
      unitProgress: {
        [jumpedUnit.id]: {
          unitId: jumpedUnit.id,
          completedItemIds: [jumpedUnit.vocabIds[0]],
          miniCheckAttempts: 0,
          lastVisitedAt: "2026-12-22T09:00:00.000Z",
        },
      },
    });
    expect(
      resolveActiveStage({
        stages: N5_STAGES,
        units: N5_UNITS,
        snapshot: jumpedSnapshot,
      })?.id,
    ).toBe(stage3.id);
  });

  it("keeps the learner's active stage when SRS reviews are due", () => {
    const stage2 = N5_STAGES[2];
    const reviewUnitId = stage2.reviewUnitId;
    const reviewUnit = N5_UNITS.find((u) => u.id === reviewUnitId)!;
    const snapshot = makeSnapshot({
      srsCards: {
        "kana-h-a": {
          repetitions: 1,
          intervalDays: 1,
          easeFactor: 2.5,
          dueAt: "2026-12-20T00:00:00.000Z",
          lapses: 0,
        },
      },
      unitProgress: {
        [reviewUnit.id]: {
          unitId: reviewUnit.id,
          completedItemIds: [reviewUnit.kanjiIds[0] ?? reviewUnit.grammarIds[0]],
          miniCheckAttempts: 0,
          lastVisitedAt: "2026-12-21T08:00:00.000Z",
        },
      },
    });

    const recommendation = computeRecommendedAction({
      snapshot,
      units: N5_UNITS,
      now: new Date("2026-12-21T12:00:00.000Z"),
      locale: "id",
    });
    expect(recommendation.kind).toBe("review");

    const active = resolveActiveStage({
      stages: N5_STAGES,
      units: N5_UNITS,
      snapshot,
    });
    expect(active?.id).toBe(stage2.id);
  });

  it("resolves the final stage when all units are completed and null when stages are empty", () => {
    const allDoneSnapshot = makeSnapshot({
      learningStates: { "kana-h-a": "mastered" },
      unitProgress: Object.fromEntries(
        N5_UNITS.map((unit) => [unit.id, makeCompletedEntry(unit.id, 100)]),
      ),
    });

    const finalStage = resolveActiveStage({
      stages: N5_STAGES,
      units: N5_UNITS,
      snapshot: allDoneSnapshot,
    });
    expect(finalStage?.id).toBe(N5_STAGES[N5_STAGES.length - 1].id);

    expect(
      resolveActiveStage({
        stages: [],
        units: N5_UNITS,
        snapshot: allDoneSnapshot,
      }),
    ).toBeNull();
  });

  it("resolves readable unit prerequisites and filters out unknown or duplicate IDs", () => {
    const unitById = new Map(N5_UNITS.map((unit) => [unit.id, unit]));
    const first = N5_UNITS[0];
    const second = N5_UNITS[1];
    const review = N5_UNITS.find((u) => u.unitKind === "review")!;

    expect(
      resolveUnitPrerequisites(
        {
          prerequisiteUnitIds: [
            second.id,
            "missing-internal-id",
            first.id,
            second.id,
            review.id,
          ],
        },
        unitById,
      ),
    ).toEqual([
      {
        id: second.id,
        slug: second.slug,
        title: second.title,
        order: second.order,
        unitKind: second.unitKind,
      },
      {
        id: first.id,
        slug: first.slug,
        title: first.title,
        order: first.order,
        unitKind: first.unitKind,
      },
      {
        id: review.id,
        slug: review.slug,
        title: review.title,
        order: review.order,
        unitKind: review.unitKind,
      },
    ]);

    expect(resolveUnitPrerequisites({}, unitById)).toEqual([]);
    expect(
      resolveUnitPrerequisites({ prerequisiteUnitIds: [] }, unitById),
    ).toEqual([]);
  });

  it("filters stages, units, and recommendations by activeTrack with safe fallback to jlpt-n5", () => {
    const n4Stage = {
      ...N5_STAGES[0],
      id: "n4-s1",
      track: "jlpt-n4" as const,
      level: "N4" as const,
      order: 1,
      unitIds: ["n4-s1-u01-potential"],
      reviewUnitId: "n4-s1-r01-check",
    };
    const n4Unit = {
      ...N5_UNITS[0],
      id: "n4-s1-u01-potential",
      slug: "n4-s1-u01-potential",
      order: 1,
      level: "N4" as const,
      stageId: "n4-s1",
    };
    const n4Review = {
      ...N5_UNITS[0],
      id: "n4-s1-r01-check",
      slug: "n4-s1-r01-check",
      order: 2,
      level: "N4" as const,
      stageId: "n4-s1",
      unitKind: "review" as const,
    };
    const combinedStages = [...N5_STAGES, n4Stage];
    const combinedUnits = [...N5_UNITS, n4Unit, n4Review];

    expect(filterStagesByTrack(combinedStages, "jlpt-n4").map((s) => s.id)).toEqual([
      "n4-s1",
    ]);
    expect(filterUnitsByTrack(combinedUnits, "jlpt-n4").map((u) => u.id)).toEqual([
      "n4-s1-u01-potential",
      "n4-s1-r01-check",
    ]);

    const fallbackScope = resolveActiveTrackScope({
      stages: N5_STAGES,
      units: N5_UNITS,
      activeTrack: "jlpt-n4",
    });
    expect(fallbackScope.requestedTrack).toBe("jlpt-n4");
    expect(fallbackScope.effectiveTrack).toBe("jlpt-n5");
    expect(fallbackScope.fellBackToN5).toBe(true);
    expect(fallbackScope.stages).toHaveLength(N5_STAGES.length);

    const n4Scope = resolveActiveTrackScope({
      stages: combinedStages,
      units: combinedUnits,
      activeTrack: "jlpt-n4",
    });
    expect(n4Scope.effectiveTrack).toBe("jlpt-n4");
    expect(n4Scope.fellBackToN5).toBe(false);
    expect(n4Scope.units.map((u) => u.id)).toEqual([
      "n4-s1-u01-potential",
      "n4-s1-r01-check",
    ]);

    const n4Action = computeRecommendedAction({
      snapshot: makeSnapshot({
        unitProgress: {
          [N5_UNITS[0].id]: makeCompletedEntry(N5_UNITS[0].id),
        },
      }),
      units: combinedUnits,
      stages: combinedStages,
      activeTrack: "jlpt-n4",
      now: new Date("2026-12-21T00:00:00.000Z"),
      locale: "id",
    });
    expect(n4Action.kind).toBe("unit");
    expect(n4Action.unit?.id).toBe("n4-s1-u01-potential");
    expect(n4Action.href).toBe("/id/learn/n4-s1-u01-potential");

    const n4NewLearnerAction = computeRecommendedAction({
      snapshot: makeSnapshot(),
      units: combinedUnits,
      stages: combinedStages,
      activeTrack: "jlpt-n4",
      now: new Date("2026-12-21T00:00:00.000Z"),
      locale: "en",
    });
    expect(n4NewLearnerAction.kind).toBe("unit");
    expect(n4NewLearnerAction.unit?.id).toBe("n4-s1-u01-potential");

    const fallbackAction = computeRecommendedAction({
      snapshot: makeSnapshot(),
      units: N5_UNITS,
      stages: N5_STAGES,
      activeTrack: "jlpt-n4",
      now: new Date("2026-12-21T00:00:00.000Z"),
      locale: "id",
    });
    expect(fallbackAction.kind).toBe("kana");
    expect(fallbackAction.href).toBe("/id/kana");
  });

  it("builds a unit lookup map keyed by unit id", () => {
    const unitMap = buildUnitMap(N5_UNITS);
    expect(unitMap.size).toBe(N5_UNITS.length);
    expect(unitMap.get(N5_UNITS[0].id)).toBe(N5_UNITS[0]);
    expect(unitMap.get("missing-unit")).toBeUndefined();
    expect(buildUnitMap([]).size).toBe(0);
  });

  it("resolves the optional-skip stage and immediately following stage regardless of input order", () => {
    const resolved = resolveOptionalSkipStages([...N5_STAGES].reverse());
    expect(resolved.optionalSkipStage?.id).toBe(N5_STAGES[0].id);
    expect(resolved.stageAfterSkip?.id).toBe(N5_STAGES[1].id);

    const noSkipStages = N5_STAGES.filter((stage) => !stage.optionalSkip);
    expect(resolveOptionalSkipStages(noSkipStages)).toEqual({
      optionalSkipStage: null,
      stageAfterSkip: null,
    });

    const onlySkipStage = [N5_STAGES[0]];
    expect(resolveOptionalSkipStages(onlySkipStage)).toEqual({
      optionalSkipStage: N5_STAGES[0],
      stageAfterSkip: null,
    });

    expect(resolveOptionalSkipStages([])).toEqual({
      optionalSkipStage: null,
      stageAfterSkip: null,
    });
  });
});
