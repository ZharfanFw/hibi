import type { LearningStage, LearningUnit } from "@/lib/content/schema";
import type { UnitProgressEntry } from "@/lib/storage";
import {
  calculateUnitProgress,
  getUnitCoreVocabIds,
} from "@/lib/unit-progress";

export type UnitPhaseId = "opener-vocab" | "grammar" | "context" | "mini-check";

export interface UnitPhaseDescriptor {
  id: UnitPhaseId;
  /** 1-based sequential step number after omitting empty phases. */
  step: number;
  /** Core item IDs belonging to this phase (excludes Bonus Vocabulary). */
  itemIds: string[];
  /** Number of core items completed in this phase. */
  completedCount: number;
  /** Total number of core items in this phase. */
  totalCount: number;
  /** True when the phase requirements are satisfied (Mini-Check requires pass). */
  isCompleted: boolean;
  /** True only for the end-of-unit Mini-Check assessment phase. */
  isAssessment: boolean;
  /** True when Review Unit pattern map & confused pairs appear at top of Phase 1. */
  hasReviewSummaryAtTop: boolean;
}

function countCompleted(
  itemIds: readonly string[],
  completedSet: ReadonlySet<string>,
): number {
  let count = 0;
  for (const itemId of itemIds) {
    if (completedSet.has(itemId)) {
      count += 1;
    }
  }
  return count;
}

export function deriveUnitPhases(
  unit: LearningUnit,
  entry?: UnitProgressEntry,
): UnitPhaseDescriptor[] {
  const progress = calculateUnitProgress(unit, entry);
  const completedSet = new Set(progress.completedItemIds);
  const coreVocabIds = getUnitCoreVocabIds(unit);
  const hasReviewSummaryAtTop =
    unit.unitKind === "review" && Boolean(unit.reviewSummary);

  const rawPhases: Array<Omit<UnitPhaseDescriptor, "step">> = [];

  if (
    unit.kanjiIds.length > 0 ||
    coreVocabIds.length > 0 ||
    hasReviewSummaryAtTop
  ) {
    const itemIds = Array.from(new Set([...unit.kanjiIds, ...coreVocabIds]));
    const completedCount = countCompleted(itemIds, completedSet);
    rawPhases.push({
      id: "opener-vocab",
      itemIds,
      completedCount,
      totalCount: itemIds.length,
      isCompleted:
        itemIds.length > 0
          ? completedCount === itemIds.length
          : progress.isCompleted,
      isAssessment: false,
      hasReviewSummaryAtTop,
    });
  }

  if (unit.grammarIds.length > 0) {
    const itemIds = Array.from(new Set(unit.grammarIds));
    const completedCount = countCompleted(itemIds, completedSet);
    rawPhases.push({
      id: "grammar",
      itemIds,
      completedCount,
      totalCount: itemIds.length,
      isCompleted: completedCount === itemIds.length,
      isAssessment: false,
      hasReviewSummaryAtTop: false,
    });
  }

  const hasContextContent =
    unit.dokkaiIds.length > 0 ||
    (unit.dialogues?.length ?? 0) > 0 ||
    (unit.choukaiIds?.length ?? 0) > 0 ||
    Boolean(unit.cultureNote);
  if (hasContextContent) {
    const itemIds = Array.from(
      new Set([...unit.dokkaiIds, ...(unit.choukaiIds ?? [])]),
    );
    const completedCount = countCompleted(itemIds, completedSet);
    rawPhases.push({
      id: "context",
      itemIds,
      completedCount,
      totalCount: itemIds.length,
      isCompleted:
        itemIds.length > 0
          ? completedCount === itemIds.length
          : progress.isCompleted,
      isAssessment: false,
      hasReviewSummaryAtTop: false,
    });
  }

  if (unit.miniCheck.length > 0) {
    rawPhases.push({
      id: "mini-check",
      itemIds: [],
      completedCount: progress.miniCheckPassed ? 1 : 0,
      totalCount: 1,
      isCompleted: progress.miniCheckPassed,
      isAssessment: true,
      hasReviewSummaryAtTop: false,
    });
  }

  return rawPhases.map((phase, index) => ({
    ...phase,
    step: index + 1,
  }));
}

export function resolveActiveUnitPhase(
  phases: readonly UnitPhaseDescriptor[],
  requestedPhase: string | null | undefined,
): UnitPhaseDescriptor | null {
  if (phases.length === 0) return null;
  if (requestedPhase) {
    const matched = phases.find((phase) => phase.id === requestedPhase);
    if (matched) return matched;
  }
  return phases.find((phase) => !phase.isCompleted) ?? phases[0];
}

export function buildUnitPhaseUrl(
  currentSearch: string,
  currentHash: string,
  phaseId: UnitPhaseId,
): string {
  const params = new URLSearchParams(
    currentSearch.startsWith("?") ? currentSearch.slice(1) : currentSearch,
  );
  params.set("phase", phaseId);
  const query = params.toString();
  const hash =
    currentHash.length === 0
      ? ""
      : currentHash.startsWith("#")
        ? currentHash
        : `#${currentHash}`;
  return `${query ? `?${query}` : ""}${hash}`;
}

export function getSiblingStageUnits(
  units: readonly LearningUnit[],
  stage: LearningStage | undefined,
): LearningUnit[] {
  if (!stage) return [];
  const unitById = new Map<string, LearningUnit>();
  for (const unit of units) {
    unitById.set(unit.id, unit);
  }
  const orderedIds = Array.from(
    new Set([...stage.unitIds, stage.reviewUnitId]),
  );
  const siblings: LearningUnit[] = [];
  for (const unitId of orderedIds) {
    const match = unitById.get(unitId);
    if (match) siblings.push(match);
  }
  if (siblings.length > 0) return siblings;
  return [...units]
    .filter((unit) => unit.stageId === stage.id)
    .sort((a, b) => a.order - b.order);
}
