import { getTrackRoute, getUnitTrack } from "@/lib/content/routes";
import type {
  FuriganaMode,
  LearningStage,
  LearningUnit,
} from "@/lib/content/schema";
import type { BilingualText, Locale } from "@/lib/i18n";
import {
  resolveUnitPrerequisites,
  type ResolvedUnitPrerequisite,
} from "@/lib/learn-dashboard";
import {
  getBeyondN5Labels,
  getMessages,
  getUnitTrackLabels,
  type UiMessages,
} from "@/lib/messages";
import {
  cycleFuriganaOverrideMode,
  getFuriganaOverridePatch,
  resolveStageScaffolding,
  type FuriganaOverrideMode,
  type ScaffoldingSettings,
} from "@/lib/scaffolding";
import type { ActiveTrack, UnitProgressEntry } from "@/lib/storage";
import {
  deriveUnitPhases,
  getSiblingStageUnits,
  resolveActiveUnitPhase,
  type UnitPhaseDescriptor,
  type UnitPhaseId,
} from "@/lib/unit-phases";
import {
  calculateUnitProgress,
  recommendNextUnit,
  type MiniCheckResult,
  type UnitProgressSummary,
} from "@/lib/unit-progress";

export type UnitSessionStatus = "loading" | "ready" | "error";

export interface UnitReadingPolicy {
  forceHideRomaji: true;
  forceHideFurigana: true;
  disableCrossLinks: true;
}

export interface UnitOutlineBackLink {
  href: string;
  shortLabel: string;
  fullLabel: string;
  returnLabel: string;
}

export interface UnitOutlinePhaseItem {
  id: UnitPhaseId;
  step: number;
  label: string;
  shortLabel: string;
  statusText: string;
  metaText: string;
  isActive: boolean;
  isCompleted: boolean;
  isAssessment: boolean;
}

export interface UnitOutlineSiblingItem {
  id: string;
  slug: string;
  href: string;
  order: number;
  orderLabel: string;
  title: BilingualText;
  isCurrent: boolean;
  isReview: boolean;
  isCompleted: boolean;
}

export interface UnitOutlineScaffoldingModel {
  ruleText: string;
  showRomaji: boolean;
  showFurigana: boolean;
  furiganaMode: FuriganaMode;
  furiganaOverrideMode: FuriganaOverrideMode;
  isBeyondN5Stage: boolean;
  hasOverride: boolean;
  locked: boolean;
  furiganaStatusLabel: string;
  collapsedFuriganaGlyph: string;
  collapsedFuriganaAriaLabel: string;
  collapsedFuriganaTitle: string;
  onToggleRomaji: () => void;
  onToggleFurigana: () => void;
  onCycleFurigana: () => void;
  onSetFuriganaOverrideMode: (mode: FuriganaOverrideMode) => void;
  onReset: () => void;
}

export interface UnitOutlineModel {
  locale: Locale;
  track: ActiveTrack;
  level: LearningUnit["level"];
  stageOrder?: number;
  unitTitle: BilingualText;
  unitEyebrow: string;
  backLink: UnitOutlineBackLink;
  allUnitsCompletedLabel: string;
  progressReady: boolean;
  progress: UnitProgressSummary;
  phases: readonly UnitOutlinePhaseItem[];
  onSelectPhase: (phaseId: UnitPhaseId) => void;
  scaffolding: UnitOutlineScaffoldingModel;
  siblingUnits: readonly UnitOutlineSiblingItem[];
}

export interface UnitSessionPersistence {
  completeUnitItems?: (
    unit: LearningUnit,
    itemIds: readonly string[],
  ) => boolean;
  submitUnitMiniCheck?: (
    unit: LearningUnit,
    answers: Readonly<Record<string, string | undefined>>,
  ) => { ok: boolean; result: MiniCheckResult } | null;
}

export interface UnitSessionConfig extends UnitSessionPersistence {
  locale: Locale;
  unit: LearningUnit;
  stage?: LearningStage;
  units: readonly LearningUnit[];
  strictExam?: boolean;
}

export interface UnitSessionHostState {
  status: UnitSessionStatus;
  unitProgressMap: Readonly<Record<string, UnitProgressEntry>>;
  requestedPhase?: string | null;
}

export interface UnitSessionInternalState {
  activePhaseId: UnitPhaseId;
  phaseSaveFailed: boolean;
  romajiOverride: boolean | undefined;
  furiganaOverrideMode: FuriganaOverrideMode;
  answers: Record<string, string>;
  submittedResult: MiniCheckResult | null;
  submitted: boolean;
  miniCheckSaveFailed: boolean;
}

export interface UnitSessionSnapshot {
  status: UnitSessionStatus;
  ready: boolean;
  activePhaseId: UnitPhaseId;
  activePhase: UnitPhaseDescriptor | null;
  nextPhase: UnitPhaseDescriptor | null;
  phases: readonly UnitPhaseDescriptor[];
  progress: UnitProgressSummary;
  completedSet: ReadonlySet<string>;
  scaffolding: ScaffoldingSettings;
  defaultScaffolding: ScaffoldingSettings;
  furiganaOverrideMode: FuriganaOverrideMode;
  hasScaffoldingOverride: boolean;
  isBeyondN5Stage: boolean;
  unitReadingPolicy: UnitReadingPolicy | undefined;
  scaffoldingSummary: string;
  phaseSaveFailed: boolean;
  answers: Readonly<Record<string, string>>;
  answeredCount: number;
  allAnswered: boolean;
  submitted: boolean;
  submittedResult: MiniCheckResult | null;
  miniCheckSaveFailed: boolean;
  recommendedUnit: LearningUnit | null;
  recommendedProgress: UnitProgressSummary | null;
  prerequisites: readonly ResolvedUnitPrerequisite[];
  siblingUnits: readonly LearningUnit[];
  unitTrack: ActiveTrack;
  outlineModel: UnitOutlineModel;
}

export interface UnitSessionActions {
  onSelectPhase: (phaseId: UnitPhaseId) => void;
  onToggleRomaji: () => void;
  onToggleFurigana: () => void;
  onCycleFurigana: () => void;
  onSetFuriganaOverrideMode: (mode: FuriganaOverrideMode) => void;
  onResetScaffolding: () => void;
}

export interface UnitSessionController {
  getState: () => UnitSessionSnapshot;
  getInternalState: () => UnitSessionInternalState;
  subscribe: (listener: () => void) => () => void;
  setPersistence: (persistence: UnitSessionPersistence) => void;
  syncHost: (host: UnitSessionHostState) => {
    resolvedPhaseId: UnitPhaseId | null;
    shouldReplaceUrl: boolean;
  };
  selectPhase: (phaseId: UnitPhaseId) => {
    activePhaseId: UnitPhaseId;
    urlChanged: boolean;
  };
  syncPhaseFromUrl: (requestedPhase: string | null | undefined) => UnitPhaseId | null;
  completePhase: () => {
    ok: boolean;
    advancedToPhaseId: UnitPhaseId | null;
  };
  toggleRomaji: () => boolean;
  toggleFurigana: () => boolean;
  cycleFuriganaMode: () => boolean;
  setFuriganaOverrideMode: (mode: FuriganaOverrideMode) => boolean;
  resetScaffolding: () => boolean;
  selectAnswer: (questionId: string, optionId: string) => boolean;
  submitMiniCheck: () => { ok: boolean; result: MiniCheckResult | null };
  retryMiniCheck: () => void;
}

export function getUnitPhaseLabel(
  phaseId: UnitPhaseId,
  t: UiMessages["unit"],
  short = false,
): string {
  switch (phaseId) {
    case "opener-vocab":
      return short ? t.phaseOpenerVocabShort : t.phaseOpenerVocab;
    case "grammar":
      return short ? t.phaseGrammarShort : t.phaseGrammar;
    case "context":
      return short ? t.phaseContextShort : t.phaseContext;
    case "mini-check":
      return short ? t.phaseMiniCheckShort : t.phaseMiniCheck;
  }
}

export function formatScaffoldingRule(
  stage: LearningStage | undefined,
  defaultRomaji: boolean,
  defaultFurigana: boolean,
  t: UiMessages["unit"],
  locale?: Locale,
): string {
  const romajiText = defaultRomaji ? t.scaffoldingOn : t.scaffoldingOff;
  const furiganaText =
    stage?.defaultFuriganaMode === "beyond-n5"
      ? (locale ? getBeyondN5Labels(locale) : t.beyondN5).ruleBeyondN5
      : defaultFurigana
        ? t.scaffoldingOn
        : t.scaffoldingOff;
  if (stage) {
    return t.scaffoldingStageDefault
      .replace("{stage}", String(stage.order))
      .replace("{romaji}", romajiText)
      .replace("{furigana}", furiganaText);
  }
  return t.scaffoldingFallbackDefault
    .replace("{romaji}", romajiText)
    .replace("{furigana}", furiganaText);
}

function formatUnitEyebrow(
  unit: LearningUnit,
  stage: LearningStage | undefined,
  t: UiMessages["unit"],
): string {
  if (unit.level === "N4" && stage) {
    const unitTag =
      unit.unitKind === "review"
        ? t.reviewUnitBadge
        : `${t.orderLabel} ${unit.order}`;
    return `N4 · Stage ${stage.order} · ${unitTag}`;
  }
  return unit.unitKind === "review"
    ? t.reviewUnitBadge
    : `${t.orderLabel} ${String(unit.order).padStart(2, "0")}`;
}

export function deriveUnitSessionSnapshot(
  config: Pick<UnitSessionConfig, "locale" | "unit" | "stage" | "units" | "strictExam">,
  host: Pick<UnitSessionHostState, "status" | "unitProgressMap">,
  internal: UnitSessionInternalState,
  actions: UnitSessionActions,
): UnitSessionSnapshot {
  const { locale, unit, stage, units, strictExam = false } = config;
  const t = getMessages(locale).unit;
  const beyondN5Labels = t.beyondN5;
  const trackLabels = getUnitTrackLabels(unit.level, t);
  const unitTrack = getUnitTrack(unit);
  const ready = host.status === "ready";
  const unitProgressEntry = ready ? host.unitProgressMap[unit.id] : undefined;

  const progress = calculateUnitProgress(unit, unitProgressEntry);
  const completedSet = new Set(progress.completedItemIds);
  const phases = deriveUnitPhases(unit, unitProgressEntry);
  const activePhaseIndex = Math.max(
    0,
    phases.findIndex((phase) => phase.id === internal.activePhaseId),
  );
  const activePhase = phases[activePhaseIndex] ?? null;
  const nextPhase = phases[activePhaseIndex + 1] ?? null;
  const effectiveActivePhaseId = activePhase?.id ?? internal.activePhaseId;

  const unitById = new Map<string, LearningUnit>();
  for (const item of units) {
    unitById.set(item.id, item);
  }
  const prerequisites = resolveUnitPrerequisites(unit, unitById);
  const siblingUnits = getSiblingStageUnits(units, stage);
  const recommendedUnit = ready
    ? recommendNextUnit(units, host.unitProgressMap)
    : null;
  const recommendedProgress = recommendedUnit
    ? calculateUnitProgress(
        recommendedUnit,
        host.unitProgressMap[recommendedUnit.id],
      )
    : null;

  const isBeyondN5Stage = stage?.defaultFuriganaMode === "beyond-n5";
  const defaultScaffolding = resolveStageScaffolding(stage, {}, { strictExam });
  const scaffolding = resolveStageScaffolding(
    stage,
    {
      showRomaji: internal.romajiOverride,
      ...getFuriganaOverridePatch(internal.furiganaOverrideMode),
    },
    { strictExam },
  );
  const hasScaffoldingOverride =
    !scaffolding.locked &&
    (internal.romajiOverride !== undefined ||
      internal.furiganaOverrideMode !== "stage-default");
  const unitReadingPolicy: UnitReadingPolicy | undefined = scaffolding.locked
    ? {
        forceHideRomaji: true,
        forceHideFurigana: true,
        disableCrossLinks: true,
      }
    : undefined;
  const scaffoldingSummary = formatScaffoldingRule(
    stage,
    defaultScaffolding.showRomaji,
    defaultScaffolding.showFurigana,
    t,
    locale,
  );

  const furiganaStatusLabel = isBeyondN5Stage
    ? internal.furiganaOverrideMode === "all"
      ? beyondN5Labels.modeAll
      : internal.furiganaOverrideMode === "off"
        ? beyondN5Labels.modeOff
        : beyondN5Labels.modeStageDefault
    : scaffolding.showFurigana
      ? t.scaffoldingOn
      : t.scaffoldingOff;

  const collapsedFuriganaGlyph =
    isBeyondN5Stage && internal.furiganaOverrideMode === "all" ? "ふ+" : "ふ";
  const collapsedFuriganaAriaLabel = isBeyondN5Stage
    ? `${t.scaffoldingFuriganaLabel}: ${furiganaStatusLabel} (${scaffoldingSummary}) — ${beyondN5Labels.cycleModeHint}`
    : `${t.scaffoldingFuriganaLabel}: ${furiganaStatusLabel} (${scaffoldingSummary})`;
  const collapsedFuriganaTitle = `${t.scaffoldingFuriganaLabel}: ${furiganaStatusLabel} · ${scaffoldingSummary}`;

  const outlinePhases: UnitOutlinePhaseItem[] = phases.map((phase) => {
    const isActive = phase.id === effectiveActivePhaseId;
    const statusText = phase.isCompleted
      ? t.phaseCompleteStatus
      : isActive
        ? t.phaseCurrentStatus
        : t.phaseIncompleteStatus;
    const metaText = phase.isAssessment
      ? phase.isCompleted
        ? t.phaseCompleteStatus
        : progress.miniCheckBestScore !== undefined
          ? `${progress.miniCheckBestScore}%`
          : ""
      : phase.totalCount > 0
        ? `${phase.completedCount}/${phase.totalCount}`
        : "";
    return {
      id: phase.id,
      step: phase.step,
      label: getUnitPhaseLabel(phase.id, t),
      shortLabel: getUnitPhaseLabel(phase.id, t, true),
      statusText,
      metaText,
      isActive,
      isCompleted: phase.isCompleted,
      isAssessment: phase.isAssessment,
    };
  });

  const outlineSiblings: UnitOutlineSiblingItem[] = siblingUnits.map((sibling) => {
    const siblingSummary = ready
      ? calculateUnitProgress(sibling, host.unitProgressMap[sibling.id])
      : null;
    return {
      id: sibling.id,
      slug: sibling.slug,
      href: `/${locale}/learn/${sibling.slug}`,
      order: sibling.order,
      orderLabel: String(sibling.order).padStart(2, "0"),
      title: sibling.title,
      isCurrent: sibling.id === unit.id,
      isReview: sibling.unitKind === "review",
      isCompleted: Boolean(siblingSummary?.isCompleted),
    };
  });

  const outlineModel: UnitOutlineModel = {
    locale,
    track: unitTrack,
    level: unit.level,
    ...(stage?.order !== undefined ? { stageOrder: stage.order } : {}),
    unitTitle: unit.title,
    unitEyebrow: formatUnitEyebrow(unit, stage, t),
    backLink: {
      href: getTrackRoute(unitTrack, locale, stage?.order),
      shortLabel: trackLabels.backToCurriculumShort,
      fullLabel: trackLabels.backToHub,
      returnLabel: trackLabels.returnToCurriculum,
    },
    allUnitsCompletedLabel: trackLabels.allUnitsCompleted,
    progressReady: ready,
    progress,
    phases: outlinePhases,
    onSelectPhase: actions.onSelectPhase,
    scaffolding: {
      ruleText: scaffoldingSummary,
      showRomaji: scaffolding.showRomaji,
      showFurigana: scaffolding.showFurigana,
      furiganaMode: scaffolding.furiganaMode,
      furiganaOverrideMode: internal.furiganaOverrideMode,
      isBeyondN5Stage,
      hasOverride: hasScaffoldingOverride,
      locked: scaffolding.locked,
      furiganaStatusLabel,
      collapsedFuriganaGlyph,
      collapsedFuriganaAriaLabel,
      collapsedFuriganaTitle,
      onToggleRomaji: actions.onToggleRomaji,
      onToggleFurigana: actions.onToggleFurigana,
      onCycleFurigana: actions.onCycleFurigana,
      onSetFuriganaOverrideMode: actions.onSetFuriganaOverrideMode,
      onReset: actions.onResetScaffolding,
    },
    siblingUnits: outlineSiblings,
  };

  const answeredCount = unit.miniCheck.filter((question) =>
    Boolean(internal.answers[question.id]),
  ).length;
  const allAnswered = answeredCount === unit.miniCheck.length;

  return {
    status: host.status,
    ready,
    activePhaseId: effectiveActivePhaseId,
    activePhase,
    nextPhase,
    phases,
    progress,
    completedSet,
    scaffolding,
    defaultScaffolding,
    furiganaOverrideMode: internal.furiganaOverrideMode,
    hasScaffoldingOverride,
    isBeyondN5Stage,
    unitReadingPolicy,
    scaffoldingSummary,
    phaseSaveFailed: internal.phaseSaveFailed,
    answers: internal.answers,
    answeredCount,
    allAnswered,
    submitted: internal.submitted,
    submittedResult: internal.submittedResult,
    miniCheckSaveFailed: internal.miniCheckSaveFailed,
    recommendedUnit,
    recommendedProgress,
    prerequisites,
    siblingUnits,
    unitTrack,
    outlineModel,
  };
}

export function createUnitSessionController(
  config: UnitSessionConfig,
): UnitSessionController {
  const strictExam = config.strictExam ?? false;
  const initialPhases = deriveUnitPhases(config.unit);
  let host: Pick<UnitSessionHostState, "status" | "unitProgressMap"> = {
    status: "loading",
    unitProgressMap: {},
  };
  let persistence: UnitSessionPersistence = {
    completeUnitItems: config.completeUnitItems,
    submitUnitMiniCheck: config.submitUnitMiniCheck,
  };
  let didInitPhase = false;
  const listeners = new Set<() => void>();

  let internal: UnitSessionInternalState = {
    activePhaseId: initialPhases[0]?.id ?? "opener-vocab",
    phaseSaveFailed: false,
    romajiOverride: undefined,
    furiganaOverrideMode: "stage-default",
    answers: {},
    submittedResult: null,
    submitted: false,
    miniCheckSaveFailed: false,
  };

  const defaultScaffolding = resolveStageScaffolding(
    config.stage,
    {},
    { strictExam },
  );

  const notify = () => {
    for (const listener of listeners) {
      listener();
    }
  };

  const updateInternal = (patch: Partial<UnitSessionInternalState>) => {
    internal = { ...internal, ...patch };
    notify();
  };

  const actions: UnitSessionActions = {
    onSelectPhase: (phaseId) => {
      controller.selectPhase(phaseId);
    },
    onToggleRomaji: () => {
      controller.toggleRomaji();
    },
    onToggleFurigana: () => {
      controller.toggleFurigana();
    },
    onCycleFurigana: () => {
      controller.cycleFuriganaMode();
    },
    onSetFuriganaOverrideMode: (mode) => {
      controller.setFuriganaOverrideMode(mode);
    },
    onResetScaffolding: () => {
      controller.resetScaffolding();
    },
  };

  const controller: UnitSessionController = {
    getState: () => deriveUnitSessionSnapshot(config, host, internal, actions),
    getInternalState: () => internal,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    setPersistence: (nextPersistence) => {
      persistence = nextPersistence;
    },
    syncHost: (nextHost) => {
      host = {
        status: nextHost.status,
        unitProgressMap: nextHost.unitProgressMap,
      };
      if (host.status === "loading" || didInitPhase) {
        return { resolvedPhaseId: null, shouldReplaceUrl: false };
      }
      didInitPhase = true;
      const phases = deriveUnitPhases(
        config.unit,
        host.status === "ready" ? host.unitProgressMap[config.unit.id] : undefined,
      );
      const resolved = resolveActiveUnitPhase(phases, nextHost.requestedPhase);
      if (!resolved) {
        return { resolvedPhaseId: null, shouldReplaceUrl: false };
      }
      if (resolved.id !== internal.activePhaseId) {
        updateInternal({ activePhaseId: resolved.id });
      }
      return {
        resolvedPhaseId: resolved.id,
        shouldReplaceUrl: nextHost.requestedPhase !== resolved.id,
      };
    },
    selectPhase: (phaseId) => {
      const urlChanged = phaseId !== internal.activePhaseId;
      if (urlChanged || internal.phaseSaveFailed) {
        updateInternal({ activePhaseId: phaseId, phaseSaveFailed: false });
      }
      return { activePhaseId: phaseId, urlChanged };
    },
    syncPhaseFromUrl: (requestedPhase) => {
      const phases = deriveUnitPhases(
        config.unit,
        host.status === "ready" ? host.unitProgressMap[config.unit.id] : undefined,
      );
      const resolved = resolveActiveUnitPhase(phases, requestedPhase);
      if (!resolved) return null;
      if (resolved.id !== internal.activePhaseId || internal.phaseSaveFailed) {
        updateInternal({ activePhaseId: resolved.id, phaseSaveFailed: false });
      }
      return resolved.id;
    },
    completePhase: () => {
      const ready = host.status === "ready";
      const entry = ready ? host.unitProgressMap[config.unit.id] : undefined;
      const phases = deriveUnitPhases(config.unit, entry);
      const activePhaseIndex = Math.max(
        0,
        phases.findIndex((phase) => phase.id === internal.activePhaseId),
      );
      const activePhase = phases[activePhaseIndex] ?? null;
      const nextPhase = phases[activePhaseIndex + 1] ?? null;
      if (!activePhase || activePhase.isAssessment) {
        return { ok: false, advancedToPhaseId: null };
      }

      const progress = calculateUnitProgress(config.unit, entry);
      const completedSet = new Set(progress.completedItemIds);
      const hasIncomplete = activePhase.itemIds.some(
        (itemId) => !completedSet.has(itemId),
      );
      if (hasIncomplete) {
        if (!ready || !persistence.completeUnitItems) {
          return { ok: false, advancedToPhaseId: null };
        }
        const ok = persistence.completeUnitItems(config.unit, activePhase.itemIds);
        if (!ok) {
          updateInternal({ phaseSaveFailed: true });
          return { ok: false, advancedToPhaseId: null };
        }
      }

      if (nextPhase) {
        updateInternal({ activePhaseId: nextPhase.id, phaseSaveFailed: false });
        return { ok: true, advancedToPhaseId: nextPhase.id };
      }
      if (internal.phaseSaveFailed) {
        updateInternal({ phaseSaveFailed: false });
      }
      return { ok: true, advancedToPhaseId: null };
    },
    toggleRomaji: () => {
      if (defaultScaffolding.locked) return false;
      const current = internal.romajiOverride ?? defaultScaffolding.showRomaji;
      updateInternal({ romajiOverride: !current });
      return true;
    },
    toggleFurigana: () => {
      if (defaultScaffolding.locked) return false;
      const currentSettings = resolveStageScaffolding(
        config.stage,
        getFuriganaOverridePatch(internal.furiganaOverrideMode),
        { strictExam },
      );
      const nextMode: FuriganaOverrideMode = currentSettings.showFurigana
        ? defaultScaffolding.showFurigana
          ? "off"
          : "stage-default"
        : defaultScaffolding.showFurigana
          ? "stage-default"
          : "all";
      updateInternal({ furiganaOverrideMode: nextMode });
      return true;
    },
    cycleFuriganaMode: () => {
      if (defaultScaffolding.locked) return false;
      updateInternal({
        furiganaOverrideMode: cycleFuriganaOverrideMode(
          internal.furiganaOverrideMode,
        ),
      });
      return true;
    },
    setFuriganaOverrideMode: (mode) => {
      if (defaultScaffolding.locked) return false;
      updateInternal({ furiganaOverrideMode: mode });
      return true;
    },
    resetScaffolding: () => {
      if (defaultScaffolding.locked) return false;
      updateInternal({
        romajiOverride: undefined,
        furiganaOverrideMode: "stage-default",
      });
      return true;
    },
    selectAnswer: (questionId, optionId) => {
      if (internal.submitted) return false;
      updateInternal({
        miniCheckSaveFailed: false,
        answers: { ...internal.answers, [questionId]: optionId },
      });
      return true;
    },
    submitMiniCheck: () => {
      const answeredCount = config.unit.miniCheck.filter((question) =>
        Boolean(internal.answers[question.id]),
      ).length;
      const allAnswered = answeredCount === config.unit.miniCheck.length;
      if (!allAnswered || internal.submitted) {
        return { ok: false, result: null };
      }
      if (!persistence.submitUnitMiniCheck) {
        updateInternal({ miniCheckSaveFailed: true });
        return { ok: false, result: null };
      }
      const submission = persistence.submitUnitMiniCheck(
        config.unit,
        internal.answers,
      );
      if (!submission) {
        updateInternal({ miniCheckSaveFailed: true });
        return { ok: false, result: null };
      }
      updateInternal({
        submittedResult: submission.result,
        submitted: true,
        miniCheckSaveFailed: !submission.ok,
      });
      return { ok: submission.ok, result: submission.result };
    },
    retryMiniCheck: () => {
      updateInternal({
        answers: {},
        submittedResult: null,
        submitted: false,
        miniCheckSaveFailed: false,
      });
    },
  };

  return controller;
}
