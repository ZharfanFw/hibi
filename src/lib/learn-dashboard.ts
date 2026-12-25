import { ALL_KANA, HIRAGANA_LIST, KATAKANA_LIST } from "@/data/kana";
import { getTrackLevel } from "@/lib/content/routes";
import type { LearningStage, LearningUnit } from "@/lib/content/schema";
import type { Locale } from "@/lib/i18n";
import { getDueCardIds } from "@/lib/srs";
import {
  resolveActiveTrack,
  type ActiveTrack,
  type LearningStatus,
  type ProgressSnapshot,
  type UnitProgressEntry,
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
  hiraganaTotal: number;
  hiraganaMastered: number;
  hiraganaLearning: number;
  hiraganaRatio: number;
  hiraganaPercent: number;
  katakanaTotal: number;
  katakanaMastered: number;
  katakanaLearning: number;
  katakanaRatio: number;
  katakanaPercent: number;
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

function summarizeKanaScript(
  list: typeof HIRAGANA_LIST,
  learningStates: Readonly<Record<string, LearningStatus>>,
) {
  let mastered = 0;
  let learning = 0;
  let basicTotal = 0;
  let basicMastered = 0;

  for (const kana of list) {
    const state = learningStates[kana.id];
    if (state === "mastered") mastered += 1;
    else if (state === "learning") learning += 1;
    if (kana.category === "basic") {
      basicTotal += 1;
      if (state === "mastered") basicMastered += 1;
    }
  }

  const total = list.length;
  const ratio = total > 0 ? mastered / total : 0;

  return {
    total,
    mastered,
    learning,
    ratio,
    percent: Math.round(ratio * 100),
    basicTotal,
    basicMastered,
  };
}

export function computeKanaStageSummary(
  learningStates: Readonly<Record<string, LearningStatus>>,
): KanaStageSummary {
  const hiragana = summarizeKanaScript(HIRAGANA_LIST, learningStates);
  const katakana = summarizeKanaScript(KATAKANA_LIST, learningStates);
  const mastered = hiragana.mastered + katakana.mastered;
  const learning = hiragana.learning + katakana.learning;
  const total = ALL_KANA.length;
  const ratio = total > 0 ? mastered / total : 0;

  return {
    total,
    mastered,
    learning,
    hiraganaTotal: hiragana.total,
    hiraganaMastered: hiragana.mastered,
    hiraganaLearning: hiragana.learning,
    hiraganaRatio: hiragana.ratio,
    hiraganaPercent: hiragana.percent,
    katakanaTotal: katakana.total,
    katakanaMastered: katakana.mastered,
    katakanaLearning: katakana.learning,
    katakanaRatio: katakana.ratio,
    katakanaPercent: katakana.percent,
    hiraganaBasicTotal: hiragana.basicTotal,
    hiraganaBasicMastered: hiragana.basicMastered,
    katakanaBasicTotal: katakana.basicTotal,
    katakanaBasicMastered: katakana.basicMastered,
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

export function buildUnitMap(
  units: readonly LearningUnit[],
): ReadonlyMap<string, LearningUnit> {
  const map = new Map<string, LearningUnit>();
  for (const unit of units) {
    map.set(unit.id, unit);
  }
  return map;
}

export interface OptionalSkipStages {
  optionalSkipStage: LearningStage | null;
  stageAfterSkip: LearningStage | null;
}

export function resolveOptionalSkipStages(
  stages: readonly LearningStage[],
): OptionalSkipStages {
  const sorted = [...stages].sort((a, b) => a.order - b.order);
  const optionalSkipStage =
    sorted.find((stage) => stage.optionalSkip) ?? null;
  const stageAfterSkip = optionalSkipStage
    ? (sorted.find((stage) => stage.order > optionalSkipStage.order) ?? null)
    : null;
  return { optionalSkipStage, stageAfterSkip };
}

export function computeStageProgressSummaries(
  stages: readonly LearningStage[],
  units: readonly LearningUnit[],
  unitProgress: Readonly<Record<string, UnitProgressEntry>>,
): StageProgressSummary[] {
  const unitById = buildUnitMap(units);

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

export interface ActiveTrackScope {
  requestedTrack: ActiveTrack;
  effectiveTrack: ActiveTrack;
  fellBackToN5: boolean;
  stages: LearningStage[];
  units: LearningUnit[];
}

export function filterStagesByTrack(
  stages: readonly LearningStage[],
  track: ActiveTrack,
): LearningStage[] {
  return [...stages]
    .filter((stage) => stage.track === track)
    .sort((a, b) => a.order - b.order);
}

export function filterUnitsByTrack(
  units: readonly LearningUnit[],
  track: ActiveTrack,
): LearningUnit[] {
  const level = getTrackLevel(track);
  return [...units]
    .filter((unit) => unit.level === level)
    .sort((a, b) => a.order - b.order);
}

export function resolveActiveTrackScope({
  stages,
  units,
  activeTrack,
}: {
  stages: readonly LearningStage[];
  units: readonly LearningUnit[];
  activeTrack?: ActiveTrack;
}): ActiveTrackScope {
  const requestedTrack = resolveActiveTrack(activeTrack);
  const requestedStages = filterStagesByTrack(stages, requestedTrack);
  const requestedUnits = filterUnitsByTrack(units, requestedTrack);

  if (
    requestedTrack !== "jlpt-n5" &&
    requestedStages.length === 0 &&
    requestedUnits.length === 0
  ) {
    return {
      requestedTrack,
      effectiveTrack: "jlpt-n5",
      fellBackToN5: true,
      stages: filterStagesByTrack(stages, "jlpt-n5"),
      units: filterUnitsByTrack(units, "jlpt-n5"),
    };
  }

  return {
    requestedTrack,
    effectiveTrack: requestedTrack,
    fellBackToN5: false,
    stages: requestedStages,
    units: requestedUnits,
  };
}

export function computeRecommendedAction({
  snapshot,
  units,
  stages,
  activeTrack,
  now,
  locale,
}: {
  snapshot: ProgressSnapshot;
  units: readonly LearningUnit[];
  stages?: readonly LearningStage[];
  activeTrack?: ActiveTrack;
  now: Date;
  locale: Locale;
}): RecommendedAction {
  const scope = activeTrack
    ? resolveActiveTrackScope({
        stages: stages ?? [],
        units,
        activeTrack,
      })
    : null;
  const scopedUnits = scope ? scope.units : units;
  const effectiveTrack = scope?.effectiveTrack ?? "jlpt-n5";

  const dueCount = getDueCardIds(snapshot.srsCards, now).length;
  if (dueCount > 0) {
    return {
      kind: "review",
      href: `/${locale}/review`,
      dueCount,
    };
  }

  if (effectiveTrack === "jlpt-n5" && isNewLearner(snapshot)) {
    return {
      kind: "kana",
      href: `/${locale}/kana`,
    };
  }

  const nextUnit = recommendNextUnit(scopedUnits, snapshot.unitProgress);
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

export interface ResolvedUnitPrerequisite {
  id: string;
  slug: string;
  title: LearningUnit["title"];
  order: number;
  unitKind?: LearningUnit["unitKind"];
}

export function resolveUnitPrerequisites(
  unit: Pick<LearningUnit, "prerequisiteUnitIds">,
  unitById: ReadonlyMap<string, LearningUnit>,
): ResolvedUnitPrerequisite[] {
  const ids = unit.prerequisiteUnitIds;
  if (!ids || ids.length === 0) return [];

  const seen = new Set<string>();
  const resolved: ResolvedUnitPrerequisite[] = [];

  for (const id of ids) {
    if (seen.has(id)) continue;
    seen.add(id);
    const target = unitById.get(id);
    if (!target) continue;
    resolved.push({
      id: target.id,
      slug: target.slug,
      title: target.title,
      order: target.order,
      ...(target.unitKind !== undefined ? { unitKind: target.unitKind } : {}),
    });
  }

  return resolved;
}
