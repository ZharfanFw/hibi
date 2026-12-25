import { ALL_KANA, HIRAGANA_LIST, KATAKANA_LIST } from "@/data/kana";
import type { LearningStage, LearningUnit } from "@/lib/content/schema";
import type { Locale } from "@/lib/i18n";
import { getDueCardIds } from "@/lib/srs";
import type {
  LearningStatus,
  ProgressSnapshot,
  UnitProgressEntry,
} from "@/lib/storage";
import {
  calculateUnitProgress,
  recommendNextUnit,
  type UnitProgressSummary,
} from "@/lib/unit-progress";

export interface KanaStageSummary {
  total: number;
  mastered: number;
  learning: number;
  hiraganaBasicTotal: number;
  hiraganaBasicMastered: number;
  katakanaBasicTotal: number;
  katakanaBasicMastered: number;
  ratio: number;
  percent: number;
}

export interface UnitsStageSummary {
  totalUnits: number;
  completedUnits: number;
  items: Array<UnitProgressSummary & { unit: LearningUnit }>;
}

export interface StageProgressSummary {
  stage: LearningStage;
  totalUnits: number;
  completedUnits: number;
  ratio: number;
  percent: number;
  isCompleted: boolean;
  items: Array<UnitProgressSummary & { unit: LearningUnit }>;
}

export type RecommendedActionKind = "review" | "unit" | "kana" | "exams";

export interface RecommendedAction {
  kind: RecommendedActionKind;
  href: string;
  dueCount?: number;
  unit?: LearningUnit;
}

export function isNewLearner(snapshot: ProgressSnapshot): boolean {
  const hasTrackedLearning = Object.values(snapshot.learningStates).some(
    (status) => status !== "new",
  );
  if (hasTrackedLearning) return false;
  if (Object.keys(snapshot.srsCards).length > 0) return false;
  if (snapshot.examAttempts.length > 0) return false;
  if (Object.keys(snapshot.wrongAnswers).length > 0) return false;
  if (Object.keys(snapshot.unitProgress).length > 0) return false;
  if (snapshot.streak.activeDates.length > 0) return false;
  return true;
}

export function computeKanaStageSummary(
  learningStates: Readonly<Record<string, LearningStatus>>,
): KanaStageSummary {
  const hiraganaBasic = HIRAGANA_LIST.filter((k) => k.category === "basic");
  const katakanaBasic = KATAKANA_LIST.filter((k) => k.category === "basic");
  let mastered = 0;
  let learning = 0;

  for (const kana of ALL_KANA) {
    const state = learningStates[kana.id];
    if (state === "mastered") mastered += 1;
    else if (state === "learning") learning += 1;
  }

  const hiraganaBasicMastered = hiraganaBasic.filter(
    (k) => learningStates[k.id] === "mastered",
  ).length;
  const katakanaBasicMastered = katakanaBasic.filter(
    (k) => learningStates[k.id] === "mastered",
  ).length;
  const total = ALL_KANA.length;
  const ratio = total > 0 ? mastered / total : 0;

  return {
    total,
    mastered,
    learning,
    hiraganaBasicTotal: hiraganaBasic.length,
    hiraganaBasicMastered,
    katakanaBasicTotal: katakanaBasic.length,
    katakanaBasicMastered,
    ratio,
    percent: Math.round(ratio * 100),
  };
}

export function computeUnitsStageSummary(
  units: readonly LearningUnit[],
  unitProgress: Readonly<Record<string, UnitProgressEntry>>,
): UnitsStageSummary {
  const sorted = [...units].sort((a, b) => a.order - b.order);
  const items = sorted.map((unit) => ({
    unit,
    ...calculateUnitProgress(unit, unitProgress[unit.id]),
  }));
  const completedUnits = items.filter((item) => item.isCompleted).length;

  return {
    totalUnits: items.length,
    completedUnits,
    items,
  };
}

export function computeStageProgressSummaries(
  stages: readonly LearningStage[],
  units: readonly LearningUnit[],
  unitProgress: Readonly<Record<string, UnitProgressEntry>>,
): StageProgressSummary[] {
  const unitById = new Map<string, LearningUnit>();
  for (const unit of units) {
    unitById.set(unit.id, unit);
  }

  return [...stages]
    .sort((a, b) => a.order - b.order)
    .map((stage) => {
      const orderedIds = Array.from(
        new Set([...stage.unitIds, stage.reviewUnitId]),
      );
      const items: Array<UnitProgressSummary & { unit: LearningUnit }> = [];
      for (const unitId of orderedIds) {
        const unit = unitById.get(unitId);
        if (!unit) continue;
        items.push({
          unit,
          ...calculateUnitProgress(unit, unitProgress[unit.id]),
        });
      }
      const totalUnits = items.length;
      const completedUnits = items.filter((item) => item.isCompleted).length;
      const ratio = totalUnits > 0 ? completedUnits / totalUnits : 0;

      return {
        stage,
        totalUnits,
        completedUnits,
        ratio,
        percent: Math.round(ratio * 100),
        isCompleted: totalUnits > 0 && completedUnits === totalUnits,
        items,
      };
    });
}

export function resolveActiveStage({
  stages,
  units,
  snapshot,
}: {
  stages: readonly LearningStage[];
  units: readonly LearningUnit[];
  snapshot: ProgressSnapshot;
}): LearningStage | null {
  const sortedStages = [...stages].sort((a, b) => a.order - b.order);
  if (sortedStages.length === 0) return null;

  if (isNewLearner(snapshot)) {
    return sortedStages[0];
  }

  const nextUnit = recommendNextUnit(units, snapshot.unitProgress);
  if (!nextUnit) {
    return sortedStages[sortedStages.length - 1];
  }

  const matchingStage = sortedStages.find(
    (stage) =>
      stage.unitIds.includes(nextUnit.id) || stage.reviewUnitId === nextUnit.id,
  );
  if (matchingStage) {
    return matchingStage;
  }

  const summaries = computeStageProgressSummaries(
    sortedStages,
    units,
    snapshot.unitProgress,
  );
  const firstIncomplete = summaries.find((summary) => !summary.isCompleted);
  return firstIncomplete?.stage ?? sortedStages[sortedStages.length - 1];
}

export function computeRecommendedAction({
  snapshot,
  units,
  now,
  locale,
}: {
  snapshot: ProgressSnapshot;
  units: readonly LearningUnit[];
  now: Date;
  locale: Locale;
}): RecommendedAction {
  const dueCount = getDueCardIds(snapshot.srsCards, now).length;
  if (dueCount > 0) {
    return {
      kind: "review",
      href: `/${locale}/review`,
      dueCount,
    };
  }

  if (isNewLearner(snapshot)) {
    return {
      kind: "kana",
      href: `/${locale}/kana`,
    };
  }

  const nextUnit = recommendNextUnit(units, snapshot.unitProgress);
  if (nextUnit) {
    return {
      kind: "unit",
      href: `/${locale}/learn/${nextUnit.slug}`,
      unit: nextUnit,
    };
  }

  return {
    kind: "exams",
    href: `/${locale}/exams`,
  };
}
