import type { LearningUnit, QuizQuestion } from "@/lib/content/schema";
import { applyMeaningfulActivity } from "@/lib/streak";
import {
  applyWrongAnswer,
  type ProgressSnapshot,
  type UnitProgressEntry,
} from "@/lib/storage";

export const MINI_CHECK_PASS_SCORE = 80;

function toDate(now: Date | string | number): Date {
  return now instanceof Date ? new Date(now.getTime()) : new Date(now);
}

export function getUnitVocabIds(
  unit: Pick<LearningUnit, "vocabIds" | "coreVocabIds" | "bonusVocabIds">,
): string[] {
  const core = unit.coreVocabIds ?? [];
  const bonus = unit.bonusVocabIds ?? [];
  if (core.length > 0 || bonus.length > 0) {
    return Array.from(new Set([...core, ...bonus, ...unit.vocabIds]));
  }
  return Array.from(new Set(unit.vocabIds));
}

export function getUnitCoreVocabIds(
  unit: Pick<LearningUnit, "vocabIds" | "coreVocabIds" | "bonusVocabIds">,
): string[] {
  if (unit.coreVocabIds !== undefined) {
    if (
      unit.coreVocabIds.length > 0 ||
      (unit.bonusVocabIds?.length ?? 0) > 0 ||
      unit.vocabIds.length === 0
    ) {
      return Array.from(new Set(unit.coreVocabIds));
    }
  }
  const bonusSet = new Set(unit.bonusVocabIds ?? []);
  return Array.from(
    new Set(unit.vocabIds.filter((itemId) => !bonusSet.has(itemId))),
  );
}

export function getUnitBonusVocabIds(
  unit: Pick<LearningUnit, "bonusVocabIds">,
): string[] {
  return Array.from(new Set(unit.bonusVocabIds ?? []));
}

export function getUnitItemIds(
  unit: Pick<
    LearningUnit,
    | "kanjiIds"
    | "vocabIds"
    | "coreVocabIds"
    | "bonusVocabIds"
    | "grammarIds"
    | "dokkaiIds"
    | "choukaiIds"
  >,
): string[] {
  return Array.from(
    new Set([
      ...unit.kanjiIds,
      ...getUnitCoreVocabIds(unit),
      ...unit.grammarIds,
      ...unit.dokkaiIds,
      ...(unit.choukaiIds ?? []),
    ]),
  );
}

export interface UnitProgressSummary {
  unitId: string;
  totalItems: number;
  completedItems: number;
  completedItemIds: string[];
  completionRatio: number;
  completionPercent: number;
  miniCheckBestScore?: number;
  miniCheckAttempts: number;
  miniCheckPassed: boolean;
  allItemsComplete: boolean;
  isCompleted: boolean;
}

export function calculateUnitProgress(
  unit: LearningUnit,
  entry?: UnitProgressEntry,
): UnitProgressSummary {
  const unitItemIds = getUnitItemIds(unit);
  const validIds = new Set(unitItemIds);
  const completedItemIds = entry
    ? Array.from(
        new Set(entry.completedItemIds.filter((itemId) => validIds.has(itemId))),
      )
    : [];
  const totalItems = unitItemIds.length;
  const completionRatio =
    totalItems > 0 ? completedItemIds.length / totalItems : 0;
  const miniCheckBestScore = entry?.miniCheckBestScore;
  const miniCheckPassed =
    miniCheckBestScore !== undefined &&
    miniCheckBestScore >= MINI_CHECK_PASS_SCORE;
  const allItemsComplete =
    totalItems > 0 && completedItemIds.length === totalItems;

  return {
    unitId: unit.id,
    totalItems,
    completedItems: completedItemIds.length,
    completedItemIds,
    completionRatio,
    completionPercent: Math.round(completionRatio * 100),
    ...(miniCheckBestScore !== undefined ? { miniCheckBestScore } : {}),
    miniCheckAttempts: entry?.miniCheckAttempts ?? 0,
    miniCheckPassed,
    allItemsComplete,
    isCompleted:
      Boolean(entry?.completedAt) || allItemsComplete || miniCheckPassed,
  };
}

export interface MiniCheckResult {
  total: number;
  answeredCount: number;
  correctCount: number;
  score: number;
  passed: boolean;
  wrongQuestionIds: string[];
}

export function scoreMiniCheck(
  questions: readonly QuizQuestion[],
  answers: Readonly<Record<string, string | undefined>>,
): MiniCheckResult {
  let answeredCount = 0;
  let correctCount = 0;
  const wrongQuestionIds: string[] = [];

  for (const question of questions) {
    const selected = answers[question.id];
    if (selected === undefined || selected.trim().length === 0) continue;
    answeredCount += 1;
    if (selected === question.answerOptionId) {
      correctCount += 1;
    } else {
      wrongQuestionIds.push(question.id);
    }
  }

  const total = questions.length;
  const score =
    total > 0 ? Math.round((correctCount / total) * 100) : 0;
  return {
    total,
    answeredCount,
    correctCount,
    score,
    passed: total > 0 && score >= MINI_CHECK_PASS_SCORE,
    wrongQuestionIds,
  };
}

function buildNextEntry(
  unit: LearningUnit,
  entry: UnitProgressEntry | undefined,
  patch: Partial<UnitProgressEntry> & { lastVisitedAt: string },
): UnitProgressEntry {
  const base: UnitProgressEntry = entry
    ? { ...entry, unitId: unit.id }
    : {
        unitId: unit.id,
        completedItemIds: [],
        miniCheckAttempts: 0,
        lastVisitedAt: patch.lastVisitedAt,
      };
  const merged: UnitProgressEntry = {
    ...base,
    ...patch,
    unitId: unit.id,
  };
  const summary = calculateUnitProgress(unit, merged);
  if (summary.isCompleted && !merged.completedAt) {
    merged.completedAt = patch.lastVisitedAt;
  }
  return merged;
}

export function applyUnitItemsCompletion(
  snapshot: ProgressSnapshot,
  unit: LearningUnit,
  itemIds: readonly string[],
  now: Date | string | number = new Date(),
  timezone = snapshot.streak.timezone,
): ProgressSnapshot {
  if (itemIds.length === 0) {
    return snapshot;
  }
  const validCoreIds = new Set(getUnitItemIds(unit));
  const current = snapshot.unitProgress[unit.id];
  const existingList = current?.completedItemIds ?? [];
  const existingSet = new Set(existingList);
  const newCoreIds: string[] = [];

  for (const itemId of itemIds) {
    if (!validCoreIds.has(itemId) || existingSet.has(itemId)) {
      continue;
    }
    existingSet.add(itemId);
    newCoreIds.push(itemId);
  }

  if (newCoreIds.length === 0) {
    return snapshot;
  }

  const nowDate = toDate(now);
  const nowIso = nowDate.toISOString();
  const completedItemIds = Array.from(
    new Set([...existingList, ...newCoreIds]),
  );
  const nextEntry = buildNextEntry(unit, current, {
    completedItemIds,
    lastVisitedAt: nowIso,
  });
  const withUnitProgress: ProgressSnapshot = {
    ...snapshot,
    unitProgress: {
      ...snapshot.unitProgress,
      [unit.id]: nextEntry,
    },
  };

  return applyMeaningfulActivity(
    withUnitProgress,
    { actions: 1, minutesEstimate: 1 },
    nowDate,
    timezone,
  );
}

export function applyUnitItemCompletion(
  snapshot: ProgressSnapshot,
  unit: LearningUnit,
  itemId: string,
  now: Date | string | number = new Date(),
  timezone = snapshot.streak.timezone,
): ProgressSnapshot {
  return applyUnitItemsCompletion(snapshot, unit, [itemId], now, timezone);
}

export interface UnitMiniCheckApplication {
  snapshot: ProgressSnapshot;
  result: MiniCheckResult;
}

export function applyUnitMiniCheckSubmission(
  snapshot: ProgressSnapshot,
  unit: LearningUnit,
  answers: Readonly<Record<string, string | undefined>>,
  now: Date | string | number = new Date(),
  timezone = snapshot.streak.timezone,
): UnitMiniCheckApplication {
  const nowDate = toDate(now);
  const nowIso = nowDate.toISOString();
  const result = scoreMiniCheck(unit.miniCheck, answers);
  const current = snapshot.unitProgress[unit.id];
  const completedItemIds = current?.completedItemIds ?? [];
  const miniCheckBestScore = Math.max(
    current?.miniCheckBestScore ?? 0,
    result.score,
  );
  const nextEntry = buildNextEntry(unit, current, {
    completedItemIds,
    miniCheckBestScore,
    miniCheckAttempts: (current?.miniCheckAttempts ?? 0) + 1,
    lastVisitedAt: nowIso,
  });

  let withProgress: ProgressSnapshot = {
    ...snapshot,
    unitProgress: {
      ...snapshot.unitProgress,
      [unit.id]: nextEntry,
    },
  };
  for (const questionId of result.wrongQuestionIds) {
    withProgress = applyWrongAnswer(
      withProgress,
      questionId,
      "unit",
      nowIso,
    );
  }

  return {
    snapshot: applyMeaningfulActivity(
      withProgress,
      { actions: 1, minutesEstimate: 3 },
      nowDate,
      timezone,
    ),
    result,
  };
}

export function recommendNextUnit(
  units: readonly LearningUnit[],
  unitProgress: Readonly<Record<string, UnitProgressEntry>>,
): LearningUnit | null {
  const sorted = [...units].sort((a, b) => a.order - b.order);
  const summaries = sorted.map((unit) => {
    const entry = unitProgress[unit.id];
    return {
      unit,
      entry,
      summary: calculateUnitProgress(unit, entry),
    };
  });

  const inProgress = summaries
    .filter(
      ({ summary }) =>
        !summary.isCompleted &&
        (summary.completedItems > 0 || summary.miniCheckAttempts > 0),
    )
    .sort((a, b) => {
      const aVisited = Date.parse(a.entry?.lastVisitedAt ?? "");
      const bVisited = Date.parse(b.entry?.lastVisitedAt ?? "");
      const safeA = Number.isNaN(aVisited) ? 0 : aVisited;
      const safeB = Number.isNaN(bVisited) ? 0 : bVisited;
      if (safeB !== safeA) return safeB - safeA;
      return a.unit.order - b.unit.order;
    });
  if (inProgress.length > 0) {
    return inProgress[0].unit;
  }

  return summaries.find(({ summary }) => !summary.isCompleted)?.unit ?? null;
}
