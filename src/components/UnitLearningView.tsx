"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  HelpCircle,
  Languages,
  Layers,
  ListTree,
  RotateCcw,
  ScrollText,
  Sparkles,
  XCircle,
} from "lucide-react";
import type {
  ChoukaiEntry,
  DokkaiEntry,
  GrammarEntry,
  KanjiEntry,
  LearningStage,
  LearningUnit,
  VocabEntry,
} from "@/lib/content/schema";
import {
  getTrackRoute,
  getUnitTrack,
  resolveContentHref,
} from "@/lib/content/routes";
import { resolveBilingual, type Locale } from "@/lib/i18n";
import { resolveUnitPrerequisites } from "@/lib/learn-dashboard";
import { getMessages } from "@/lib/messages";
import {
  N5_KANJI_SET,
  resolveStageScaffolding,
  shouldShowSegmentFurigana,
  type FuriganaOverrideMode,
} from "@/lib/scaffolding";
import {
  buildUnitPhaseUrl,
  deriveUnitPhases,
  getSiblingStageUnits,
  resolveActiveUnitPhase,
  type UnitPhaseId,
} from "@/lib/unit-phases";
import {
  calculateUnitProgress,
  getUnitBonusVocabIds,
  getUnitCoreVocabIds,
  recommendNextUnit,
  type MiniCheckResult,
} from "@/lib/unit-progress";
import { AnnotatedText } from "./AnnotatedText";
import { useAppPreferences } from "./AppPreferencesProvider";
import { BilingualCopy } from "./BilingualCopy";
import {
  UnitOutlineSheet,
  UnitOutlineSidebar,
  formatScaffoldingRule,
  getUnitPhaseLabel,
} from "./UnitOutline";
import {
  useWorkspaceBreadcrumbContext,
  useWorkspaceBreadcrumbLabel,
  useWorkspaceLocalSidebar,
} from "./WorkspaceShellContext";

interface UnitLearningViewProps {
  locale: Locale;
  unit: LearningUnit;
  stage?: LearningStage;
  kanji: readonly KanjiEntry[];
  vocab: readonly VocabEntry[];
  grammar: readonly GrammarEntry[];
  dokkai: readonly DokkaiEntry[];
  choukai?: readonly ChoukaiEntry[];
  units: readonly LearningUnit[];
  knownKanjiSet?: ReadonlySet<string>;
  strictExam?: boolean;
}

function SectionHeading({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof BookOpen;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3 border-b border-border pb-3">
      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft/80 text-accent">
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="min-w-0 space-y-1">
        <h2 className="text-xl font-semibold tracking-tight text-ink">
          {title}
        </h2>
        <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary">
          {description}
        </p>
      </div>
    </div>
  );
}

function UnitLearningViewInner({
  locale,
  unit,
  stage,
  kanji,
  vocab,
  grammar,
  dokkai,
  choukai = [],
  units,
  knownKanjiSet = N5_KANJI_SET,
  strictExam = false,
}: UnitLearningViewProps) {
  const messages = getMessages(locale);
  const t = messages.unit;
  const {
    status,
    snapshot,
    completeUnitItems,
    submitUnitMiniCheck,
    retryLoad,
  } = useAppPreferences();

  const ready = status === "ready";
  const unitProgressEntry = ready ? snapshot.unitProgress[unit.id] : undefined;
  const progress = useMemo(
    () => calculateUnitProgress(unit, unitProgressEntry),
    [unit, unitProgressEntry],
  );
  const completedSet = useMemo(
    () => new Set(progress.completedItemIds),
    [progress.completedItemIds],
  );
  const phases = useMemo(
    () => deriveUnitPhases(unit, unitProgressEntry),
    [unit, unitProgressEntry],
  );
  const recommendedUnit = useMemo(
    () => (ready ? recommendNextUnit(units, snapshot.unitProgress) : null),
    [ready, units, snapshot.unitProgress],
  );
  const unitById = useMemo(() => {
    const map = new Map<string, LearningUnit>();
    for (const item of units) {
      map.set(item.id, item);
    }
    return map;
  }, [units]);
  const prerequisites = useMemo(
    () => resolveUnitPrerequisites(unit, unitById),
    [unit, unitById],
  );
  const siblingUnits = useMemo(
    () => getSiblingStageUnits(units, stage),
    [units, stage],
  );

  const [activePhaseId, setActivePhaseId] = useState<UnitPhaseId>(
    () => phases[0]?.id ?? "opener-vocab",
  );
  const didInitPhaseRef = useRef(false);
  const phaseTopRef = useRef<HTMLDivElement | null>(null);
  const outlineTriggerRef = useRef<HTMLButtonElement | null>(null);

  const [outlineOpen, setOutlineOpen] = useState(false);
  const [bonusExpanded, setBonusExpanded] = useState(false);
  const bonusPanelId = useId();
  const [phaseSaveFailed, setPhaseSaveFailed] = useState(false);

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submittedResult, setSubmittedResult] =
    useState<MiniCheckResult | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [miniCheckSaveFailed, setMiniCheckSaveFailed] = useState(false);

  const [romajiOverride, setRomajiOverride] = useState<boolean | undefined>(
    undefined,
  );
  const [furiganaOverride, setFuriganaOverride] = useState<boolean | undefined>(
    undefined,
  );
  const [furiganaOverrideMode, setFuriganaOverrideMode] =
    useState<FuriganaOverrideMode>("stage-default");
  const [dialogueRegister, setDialogueRegister] = useState<"polite" | "casual">(
    "polite",
  );

  const isBeyondN5Stage = stage?.defaultFuriganaMode === "beyond-n5";
  const defaultScaffolding = useMemo(
    () => resolveStageScaffolding(stage, {}, { strictExam }),
    [stage, strictExam],
  );
  const scaffolding = useMemo(
    () =>
      resolveStageScaffolding(
        stage,
        isBeyondN5Stage
          ? {
              showRomaji: romajiOverride,
              ...(furiganaOverrideMode === "all"
                ? { showFurigana: true, furiganaMode: "all" as const }
                : furiganaOverrideMode === "off"
                  ? { showFurigana: false, furiganaMode: "selective" as const }
                  : {}),
            }
          : {
              showRomaji: romajiOverride,
              showFurigana: furiganaOverride,
            },
        { strictExam },
      ),
    [stage, isBeyondN5Stage, romajiOverride, furiganaOverrideMode, furiganaOverride, strictExam],
  );
  const hasScaffoldingOverride =
    !scaffolding.locked &&
    (romajiOverride !== undefined ||
      (isBeyondN5Stage
        ? furiganaOverrideMode !== "stage-default"
        : furiganaOverride !== undefined));
  const unitReadingPolicy = useMemo(
    () =>
      scaffolding.locked
        ? {
            forceHideRomaji: true,
            forceHideFurigana: true,
            disableCrossLinks: true,
          }
        : undefined,
    [scaffolding.locked],
  );

  useEffect(() => {
    if (status === "loading" || didInitPhaseRef.current) return;
    didInitPhaseRef.current = true;
    const requested = new URLSearchParams(window.location.search).get("phase");
    const resolved = resolveActiveUnitPhase(phases, requested);
    if (resolved) {
      setActivePhaseId(resolved.id);
      if (requested !== resolved.id) {
        const nextSuffix = buildUnitPhaseUrl(
          window.location.search,
          window.location.hash,
          resolved.id,
        );
        window.history.replaceState(
          null,
          "",
          `${window.location.pathname}${nextSuffix}`,
        );
      }
    }
  }, [status, phases]);

  useEffect(() => {
    const handlePopState = () => {
      const requested = new URLSearchParams(window.location.search).get("phase");
      const resolved = resolveActiveUnitPhase(phases, requested);
      if (resolved) {
        setActivePhaseId(resolved.id);
        setPhaseSaveFailed(false);
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [phases]);

  const navigateToPhase = useCallback((nextPhaseId: UnitPhaseId) => {
    setActivePhaseId(nextPhaseId);
    setPhaseSaveFailed(false);
    if (typeof window !== "undefined") {
      const nextSuffix = buildUnitPhaseUrl(
        window.location.search,
        window.location.hash,
        nextPhaseId,
      );
      const currentSuffix = `${window.location.search}${window.location.hash}`;
      if (nextSuffix !== currentSuffix) {
        window.history.pushState(
          null,
          "",
          `${window.location.pathname}${nextSuffix}`,
        );
      }
      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      phaseTopRef.current?.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start",
      });
    }
  }, []);

  const handleToggleRomaji = useCallback(() => {
    if (scaffolding.locked) return;
    setRomajiOverride((prev) => {
      const current = prev ?? defaultScaffolding.showRomaji;
      return !current;
    });
  }, [scaffolding.locked, defaultScaffolding.showRomaji]);

  const handleToggleFurigana = useCallback(() => {
    if (scaffolding.locked) return;
    setFuriganaOverride((prev) => {
      const current = prev ?? defaultScaffolding.showFurigana;
      return !current;
    });
  }, [scaffolding.locked, defaultScaffolding.showFurigana]);

  const handleSetFuriganaOverrideMode = useCallback(
    (mode: FuriganaOverrideMode) => {
      if (scaffolding.locked) return;
      setFuriganaOverrideMode(mode);
    },
    [scaffolding.locked],
  );

  const handleResetScaffolding = useCallback(() => {
    setRomajiOverride(undefined);
    setFuriganaOverride(undefined);
    setFuriganaOverrideMode("stage-default");
  }, []);

  const closeOutline = useCallback(() => {
    setOutlineOpen(false);
  }, []);

  const activePhaseIndex = Math.max(
    0,
    phases.findIndex((phase) => phase.id === activePhaseId),
  );
  const activePhase = phases[activePhaseIndex] ?? null;
  const nextPhase = phases[activePhaseIndex + 1] ?? null;

  const coreVocabIdSet = useMemo(
    () => new Set(getUnitCoreVocabIds(unit)),
    [unit],
  );
  const bonusVocabIdSet = useMemo(
    () => new Set(getUnitBonusVocabIds(unit)),
    [unit],
  );
  const coreVocab = useMemo(
    () => vocab.filter((entry) => coreVocabIdSet.has(entry.id)),
    [vocab, coreVocabIdSet],
  );
  const bonusVocab = useMemo(
    () =>
      bonusVocabIdSet.size > 0
        ? vocab.filter(
            (entry) =>
              bonusVocabIdSet.has(entry.id) && !coreVocabIdSet.has(entry.id),
          )
        : [],
    [vocab, bonusVocabIdSet, coreVocabIdSet],
  );

  const hasOpenerPhase = phases.some((phase) => phase.id === "opener-vocab");

  const outlineProps = useMemo(
    () => ({
      locale,
      unit,
      stage,
      progress,
      phases,
      activePhaseId: activePhase?.id ?? activePhaseId,
      onSelectPhase: navigateToPhase,
      showRomaji: scaffolding.showRomaji,
      showFurigana: scaffolding.showFurigana,
      defaultRomaji: defaultScaffolding.showRomaji,
      defaultFurigana: defaultScaffolding.showFurigana,
      hasScaffoldingOverride,
      onToggleRomaji: handleToggleRomaji,
      onToggleFurigana: handleToggleFurigana,
      onResetScaffolding: handleResetScaffolding,
      furiganaMode: scaffolding.furiganaMode,
      furiganaOverrideMode,
      onSetFuriganaOverrideMode: handleSetFuriganaOverrideMode,
      scaffoldingLocked: scaffolding.locked,
      siblingUnits,
      unitProgressMap: snapshot.unitProgress,
      progressReady: ready,
    }),
    [
      locale,
      unit,
      stage,
      progress,
      phases,
      activePhase?.id,
      activePhaseId,
      navigateToPhase,
      scaffolding.showRomaji,
      scaffolding.showFurigana,
      scaffolding.furiganaMode,
      scaffolding.locked,
      defaultScaffolding.showRomaji,
      defaultScaffolding.showFurigana,
      hasScaffoldingOverride,
      furiganaOverrideMode,
      handleToggleRomaji,
      handleToggleFurigana,
      handleSetFuriganaOverrideMode,
      handleResetScaffolding,
      siblingUnits,
      snapshot.unitProgress,
      ready,
    ],
  );

  const localSidebarNode = useMemo(
    () => <UnitOutlineSidebar {...outlineProps} />,
    [outlineProps],
  );
  useWorkspaceLocalSidebar(localSidebarNode);
  const unitBreadcrumbLabel = useMemo(
    () => resolveBilingual(unit.title, locale).text,
    [locale, unit.title],
  );
  useWorkspaceBreadcrumbLabel(unitBreadcrumbLabel);
  const unitTrack = getUnitTrack(unit);
  const unitBreadcrumbContext = useMemo(
    () => ({
      unitTrack,
      ...(stage?.order !== undefined ? { unitStageOrder: stage.order } : {}),
    }),
    [unitTrack, stage?.order],
  );
  useWorkspaceBreadcrumbContext(unitBreadcrumbContext);

  const answeredCount = unit.miniCheck.filter((question) =>
    Boolean(answers[question.id]),
  ).length;
  const allAnswered = answeredCount === unit.miniCheck.length;

  const handleSelectAnswer = (questionId: string, optionId: string) => {
    if (submitted) return;
    setMiniCheckSaveFailed(false);
    setAnswers((previous) => ({ ...previous, [questionId]: optionId }));
  };

  const handleSubmitMiniCheck = () => {
    if (!allAnswered || submitted) return;
    const submission = submitUnitMiniCheck(unit, answers);
    if (!submission) {
      setMiniCheckSaveFailed(true);
      return;
    }
    setSubmittedResult(submission.result);
    setSubmitted(true);
    setMiniCheckSaveFailed(!submission.ok);
  };

  const handleRetryMiniCheck = () => {
    setAnswers({});
    setSubmittedResult(null);
    setSubmitted(false);
    setMiniCheckSaveFailed(false);
  };

  const handleCompletePhase = () => {
    if (!activePhase || activePhase.isAssessment) return;
    const hasIncomplete = activePhase.itemIds.some(
      (id) => !completedSet.has(id),
    );
    if (hasIncomplete) {
      if (!ready) return;
      const ok = completeUnitItems(unit, activePhase.itemIds);
      if (!ok) {
        setPhaseSaveFailed(true);
        return;
      }
    }
    setPhaseSaveFailed(false);
    if (nextPhase) {
      navigateToPhase(nextPhase.id);
    }
  };

  const recommendedProgress = recommendedUnit
    ? calculateUnitProgress(
        recommendedUnit,
        snapshot.unitProgress[recommendedUnit.id],
      )
    : null;

  const curriculumHref = getTrackRoute(unitTrack, locale, stage?.order);

  const scaffoldingSummary = formatScaffoldingRule(
    stage,
    defaultScaffolding.showRomaji,
    defaultScaffolding.showFurigana,
    t,
    locale,
  );

  const bonusSection =
    bonusVocab.length > 0 ? (
      <div className="overflow-hidden rounded-lg bg-elevated/35">
        <button
          type="button"
          aria-expanded={bonusExpanded}
          aria-controls={bonusPanelId}
          onClick={() => setBonusExpanded((prev) => !prev)}
          className="flex min-h-12 w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-elevated/45 sm:px-5"
        >
          <div className="min-w-0 space-y-0.5">
            <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-ink">
              <span>{t.bonusVocabToggle}</span>
              <span className="tabular-nums rounded-md bg-elevated px-2 py-0.5 text-xs font-medium text-ink-secondary">
                {bonusVocab.length}
              </span>
            </p>
            <p className="text-xs text-ink-muted">{t.bonusVocabOptionalNote}</p>
          </div>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-ink-secondary transition-transform duration-200 ease-out ${
              bonusExpanded ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </button>

        <div
          id={bonusPanelId}
          hidden={!bonusExpanded}
          className="border-t border-border p-4 sm:p-5"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {bonusVocab.map((entry) => {
              const relatedHref = resolveContentHref(entry.id, locale);
              const showEntryFurigana = shouldShowSegmentFurigana(
                { surface: entry.word, reading: entry.reading },
                scaffolding,
                knownKanjiSet,
              );
              return (
                <article
                  key={entry.id}
                  className="flex flex-col justify-between gap-2.5 rounded-lg bg-elevated/45 p-4"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="jp-text text-base font-semibold text-ink">
                      {entry.word}
                    </p>
                    {showEntryFurigana || scaffolding.showRomaji ? (
                      <p className="text-xs text-ink-secondary">
                        {showEntryFurigana ? entry.reading : null}
                        {showEntryFurigana && scaffolding.showRomaji
                          ? " · "
                          : null}
                        {scaffolding.showRomaji ? entry.romaji : null}
                      </p>
                    ) : null}
                    <p className="text-sm text-ink-secondary">
                      <BilingualCopy content={entry.meaning} locale={locale} />
                    </p>
                  </div>
                  {relatedHref ? (
                    <Link
                      href={relatedHref}
                      className="inline-flex min-h-11 items-center gap-1.5 self-start text-xs font-semibold text-accent hover:underline"
                    >
                      {t.openDetail}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  ) : null}
                </article>
              );
            })}
          </div>
        </div>
      </div>
    ) : null;

  const activePhaseHasIncomplete =
    activePhase && !activePhase.isAssessment
      ? activePhase.itemIds.some((id) => !completedSet.has(id))
      : false;

  const phaseFooterCta =
    activePhase && !activePhase.isAssessment ? (
      <div className="space-y-2 border-t border-border pt-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {!activePhaseHasIncomplete && activePhase.totalCount > 0 && ready ? (
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-success">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.sectionCompletedHint}</span>
            </p>
          ) : (
            <span />
          )}

          {activePhaseHasIncomplete ? (
            <button
              type="button"
              disabled={!ready}
              onClick={handleCompletePhase}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-center text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {nextPhase
                  ? `${t.markSectionAndContinue} ${getUnitPhaseLabel(
                      nextPhase.id,
                      t,
                    )}`
                  : t.markSectionComplete}
              </span>
              {nextPhase ? (
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : null}
            </button>
          ) : nextPhase ? (
            <button
              type="button"
              onClick={handleCompletePhase}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-center text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
            >
              <span>
                {t.continueToPhase} {getUnitPhaseLabel(nextPhase.id, t)}
              </span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        {phaseSaveFailed ? (
          <p role="alert" className="text-xs font-medium text-danger">
            {t.saveFailed}
          </p>
        ) : null}
      </div>
    ) : null;

  return (
    <div className="space-y-6">
      {status === "error" ? (
        <section
          role="alert"
          className="rounded-xl border border-danger/30 bg-danger-soft p-4 sm:p-5"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <AlertCircle
                className="mt-0.5 h-5 w-5 shrink-0 text-danger"
                aria-hidden="true"
              />
              <div className="space-y-0.5">
                <h2 className="text-sm font-bold text-danger">
                  {t.errorTitle}
                </h2>
                <p className="text-xs leading-relaxed text-ink-secondary">
                  {t.errorBody}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={retryLoad}
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-border-strong bg-surface px-4 text-xs font-semibold text-ink transition-colors hover:bg-elevated"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {t.retry}
            </button>
          </div>
        </section>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2 lg:hidden">
        <Link
          href={curriculumHref}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-sm font-medium text-ink-secondary transition-colors hover:bg-elevated hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t.backToCurriculumShort}</span>
        </Link>

        <button
          ref={outlineTriggerRef}
          type="button"
          aria-haspopup="dialog"
          aria-expanded={outlineOpen}
          onClick={() => setOutlineOpen(true)}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3.5 text-sm font-semibold text-ink transition-colors hover:bg-elevated"
        >
          <ListTree className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
          <span>{t.outlineButtonLabel}</span>
        </button>
      </div>

      <header className="space-y-4 rounded-xl border border-border bg-surface p-5 sm:p-6">
        <div className="min-w-0 space-y-2.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-muted">
            <span className="font-semibold text-accent">
              {unit.unitKind === "review"
                ? t.reviewUnitBadge
                : `${t.orderLabel} ${String(unit.order).padStart(2, "0")}`}
              {stage ? ` · Stage ${stage.order}` : ""} · {unit.level}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {unit.estimatedMinutes} {t.minutesLabel}
            </span>
            {ready && progress.isCompleted ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 font-medium text-success">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                {t.completedBadge}
              </span>
            ) : null}
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            <BilingualCopy content={unit.title} locale={locale} />
          </h1>

          <p className="max-w-3xl text-sm leading-relaxed text-ink-secondary sm:text-base">
            <BilingualCopy content={unit.summary} locale={locale} />
          </p>

          {unit.canDo ? (
            <p className="text-sm font-medium text-ink">
              {t.targetLabel}:{" "}
              <BilingualCopy content={unit.canDo} locale={locale} />
            </p>
          ) : null}

          {!hasOpenerPhase && unit.storyOpener ? (
            <div className="rounded-lg bg-elevated/45 p-3.5 text-sm leading-relaxed text-ink-secondary">
              <BilingualCopy content={unit.storyOpener} locale={locale} />
            </div>
          ) : null}

          {prerequisites.length > 0 ? (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-muted">
              <span>{t.prerequisitesLabel}:</span>
              {prerequisites.map((prereq, idx) => (
                <span key={prereq.id} className="inline">
                  {idx > 0 ? (
                    <span aria-hidden="true" className="mr-2">
                      ·
                    </span>
                  ) : null}
                  <Link
                    href={`/${locale}/learn/${prereq.slug}`}
                    className="inline-flex min-h-11 items-center font-medium text-accent hover:underline lg:inline lg:min-h-0"
                  >
                    <span>
                      {prereq.unitKind === "review"
                        ? ""
                        : `${t.orderLabel} ${String(prereq.order).padStart(2, "0")}: `}
                      <BilingualCopy content={prereq.title} locale={locale} />
                    </span>
                  </Link>
                </span>
              ))}
            </div>
          ) : null}
        </div>

        <div className="space-y-2 border-t border-border pt-4">
          {status === "loading" ? (
            <div
              className="space-y-2"
              aria-busy="true"
              aria-label={t.loadingLabel}
            >
              <div className="flex items-center justify-between">
                <div className="h-4 w-28 rounded bg-elevated" />
                <div className="h-4 w-32 rounded bg-elevated" />
              </div>
              <div className="h-2.5 w-full rounded-full bg-elevated" />
            </div>
          ) : status === "error" ? (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
              <span className="font-semibold text-ink-secondary">
                {t.progressLabel}: —
              </span>
              <span>{scaffoldingSummary}</span>
              {bonusVocab.length > 0 ? <span>{t.coreProgressNote}</span> : null}
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-semibold text-ink">
                  {t.progressLabel}
                </span>
                <span className="tabular-nums text-ink-secondary">
                  {progress.completedItems}/{progress.totalItems}{" "}
                  {t.progressItemsLabel} · {progress.completionPercent}%
                </span>
              </div>
              <div
                role="progressbar"
                aria-valuenow={progress.completionPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={t.progressLabel}
                className="h-2.5 overflow-hidden rounded-full bg-elevated"
              >
                <div
                  className={`h-full rounded-full transition-[width] duration-200 ease-out ${
                    progress.isCompleted ? "bg-success" : "bg-accent"
                  }`}
                  style={{ width: `${progress.completionPercent}%` }}
                />
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted sm:gap-x-2">
                <span>
                  {t.miniCheckBestLabel}:{" "}
                  <strong className="tabular-nums text-ink-secondary">
                    {progress.miniCheckBestScore !== undefined
                      ? `${progress.miniCheckBestScore}%`
                      : "—"}
                  </strong>
                </span>
                <span aria-hidden="true" className="hidden sm:inline">
                  ·
                </span>
                <span>
                  {t.miniCheckAttemptsLabel}:{" "}
                  <strong className="tabular-nums text-ink-secondary">
                    {progress.miniCheckAttempts}
                  </strong>
                </span>
                <span aria-hidden="true" className="hidden sm:inline">
                  ·
                </span>
                <span>{scaffoldingSummary}</span>
                {bonusVocab.length > 0 ? (
                  <>
                    <span aria-hidden="true" className="hidden sm:inline">
                      ·
                    </span>
                    <span>{t.coreProgressNote}</span>
                  </>
                ) : null}
              </div>
            </>
          )}
        </div>
      </header>

      <div ref={phaseTopRef} className="scroll-mt-20 space-y-5">
        {phases.length > 0 ? (
          <nav
            aria-label={t.phaseStepperLabel}
            className="grid grid-cols-4 gap-1.5 lg:hidden"
          >
            {phases.map((phase) => {
              const isActive = phase.id === activePhase?.id;
              const shortLabel = getUnitPhaseLabel(phase.id, t, true);
              const fullLabel = getUnitPhaseLabel(phase.id, t);
              const statusText = phase.isCompleted
                ? t.phaseCompleteStatus
                : isActive
                  ? t.phaseCurrentStatus
                  : t.phaseIncompleteStatus;

              return (
                <button
                  key={phase.id}
                  type="button"
                  aria-current={isActive ? "step" : undefined}
                  aria-label={`${phase.step}. ${fullLabel} — ${statusText}`}
                  onClick={() => navigateToPhase(phase.id)}
                  className={`flex min-h-12 min-w-0 flex-col items-center justify-center gap-1 rounded-lg border px-1 py-1.5 text-[11px] font-semibold leading-tight transition-colors ${
                    isActive
                      ? "border-accent bg-accent-soft text-accent"
                      : phase.isCompleted
                        ? "border-success/35 bg-surface text-ink-secondary hover:bg-elevated"
                        : "border-border bg-surface text-ink-secondary hover:bg-elevated hover:text-ink"
                  }`}
                >
                  {phase.isCompleted ? (
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-success"
                      aria-hidden="true"
                    />
                  ) : (
                    <span
                      className={`tabular-nums inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px] leading-none ${
                        isActive
                          ? "border-accent/50 bg-canvas text-accent"
                          : "border-border-strong text-ink-muted"
                      }`}
                      aria-hidden="true"
                    >
                      {phase.step}
                    </span>
                  )}
                  <span className="max-w-full truncate">{shortLabel}</span>
                </button>
              );
            })}
          </nav>
        ) : null}

        {status === "loading" ? (
          <div
            className="space-y-4 rounded-xl border border-border bg-surface p-5 sm:p-6"
            aria-busy="true"
            aria-label={t.loadingLabel}
          >
            <div className="h-6 w-48 rounded bg-elevated" />
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="h-24 rounded-lg bg-elevated/60" />
              <div className="h-24 rounded-lg bg-elevated/60" />
            </div>
          </div>
        ) : activePhase?.id === "opener-vocab" ? (
          <section
            aria-label={`${activePhase.step}. ${getUnitPhaseLabel(
              activePhase.id,
              t,
            )}`}
            className="space-y-6 rounded-xl border border-border bg-surface p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-accent tabular-nums">
                {activePhase.step}/{phases.length} ·{" "}
                {getUnitPhaseLabel(activePhase.id, t)}
              </p>
              {activePhase.isCompleted ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2.5 py-0.5 text-xs font-medium text-success">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.phaseCompleteStatus}
                </span>
              ) : null}
            </div>

            {activePhase.hasReviewSummaryAtTop && unit.reviewSummary ? (
              <div className="space-y-4 rounded-lg bg-elevated/45 p-4 sm:p-5">
                <div className="space-y-1">
                  <h2 className="text-lg font-semibold tracking-tight text-ink">
                    {t.reviewPatternTitle}
                  </h2>
                  <p className="text-sm text-ink-secondary">
                    {t.reviewPatternDesc}
                  </p>
                </div>
                <ul className="list-disc space-y-1.5 pl-5 text-sm text-ink-secondary">
                  {unit.reviewSummary.patternMap.map((item, idx) => (
                    <li key={idx}>
                      <BilingualCopy content={item} locale={locale} />
                    </li>
                  ))}
                </ul>
                {unit.reviewSummary.confusedPairs.length > 0 ? (
                  <div className="grid gap-3 pt-1 sm:grid-cols-2">
                    {unit.reviewSummary.confusedPairs.map((pair, idx) => (
                      <div
                        key={idx}
                        className="space-y-2 rounded-lg bg-surface p-4"
                      >
                        <h3 className="text-sm font-semibold text-ink">
                          <BilingualCopy content={pair.title} locale={locale} />
                        </h3>
                        <ul className="space-y-1 text-xs text-ink-secondary">
                          {pair.items.map((item, itemIdx) => (
                            <li key={itemIdx}>
                              <BilingualCopy content={item} locale={locale} />
                            </li>
                          ))}
                        </ul>
                        <p className="border-t border-border pt-2 text-xs text-ink-muted">
                          <BilingualCopy content={pair.tip} locale={locale} />
                        </p>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}

            {unit.storyOpener ? (
              <div className="rounded-lg bg-elevated/45 p-4 text-sm leading-relaxed text-ink-secondary">
                <BilingualCopy content={unit.storyOpener} locale={locale} />
              </div>
            ) : null}

            {kanji.length > 0 ? (
              <div className="space-y-4">
                <SectionHeading
                  icon={Languages}
                  title={t.sectionKanji}
                  description={t.sectionKanjiDesc}
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  {kanji.map((entry) => {
                    const relatedHref = resolveContentHref(entry.id, locale);
                    return (
                      <article
                        key={entry.id}
                        className="flex flex-col justify-between gap-3 rounded-lg bg-elevated/45 p-4"
                      >
                        <div className="flex min-w-0 items-start gap-3">
                          <span
                            className="jp-text flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-stamp/30 bg-stamp/10 text-2xl font-bold text-stamp"
                            aria-hidden="true"
                          >
                            {entry.char}
                          </span>
                          <div className="min-w-0 space-y-1">
                            <p className="text-sm font-semibold text-ink">
                              <BilingualCopy
                                content={entry.meaning}
                                locale={locale}
                              />
                            </p>
                            {entry.onyomi.length > 0 ? (
                              <p className="jp-text text-xs text-ink-secondary">
                                On: {entry.onyomi.join("・")}
                              </p>
                            ) : null}
                            {entry.kunyomi.length > 0 ? (
                              <p className="jp-text text-xs text-ink-secondary">
                                Kun: {entry.kunyomi.join("・")}
                              </p>
                            ) : null}
                          </div>
                        </div>
                        {relatedHref ? (
                          <Link
                            href={relatedHref}
                            className="inline-flex min-h-11 items-center gap-1.5 self-start text-xs font-semibold text-accent hover:underline"
                          >
                            {t.openDetail}
                            <ArrowRight
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </Link>
                        ) : null}
                      </article>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {coreVocab.length > 0 ? (
              <div className="space-y-4">
                <SectionHeading
                  icon={BookOpen}
                  title={
                    bonusVocab.length > 0 ? t.coreVocabTitle : t.sectionVocab
                  }
                  description={t.sectionVocabDesc}
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  {coreVocab.map((entry) => {
                    const relatedHref = resolveContentHref(entry.id, locale);
                    const showEntryFurigana = shouldShowSegmentFurigana(
                      { surface: entry.word, reading: entry.reading },
                      scaffolding,
                      knownKanjiSet,
                    );
                    return (
                      <article
                        key={entry.id}
                        className="flex flex-col justify-between gap-2.5 rounded-lg bg-elevated/45 p-4"
                      >
                        <div className="min-w-0 space-y-1">
                          <p className="jp-text text-lg font-semibold text-ink">
                            {entry.word}
                          </p>
                          {showEntryFurigana || scaffolding.showRomaji ? (
                            <p className="text-xs text-ink-secondary">
                              {showEntryFurigana ? entry.reading : null}
                              {showEntryFurigana && scaffolding.showRomaji
                                ? " · "
                                : null}
                              {scaffolding.showRomaji ? entry.romaji : null}
                            </p>
                          ) : null}
                          <p className="text-sm text-ink">
                            <BilingualCopy
                              content={entry.meaning}
                              locale={locale}
                            />
                          </p>
                        </div>
                        {relatedHref ? (
                          <Link
                            href={relatedHref}
                            className="inline-flex min-h-11 items-center gap-1.5 self-start text-xs font-semibold text-accent hover:underline"
                          >
                            {t.openDetail}
                            <ArrowRight
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </Link>
                        ) : null}
                      </article>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {bonusSection}

            {phaseFooterCta}
          </section>
        ) : activePhase?.id === "grammar" ? (
          <section
            aria-label={`${activePhase.step}. ${getUnitPhaseLabel(
              activePhase.id,
              t,
            )}`}
            className="space-y-6 rounded-xl border border-border bg-surface p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-accent tabular-nums">
                {activePhase.step}/{phases.length} ·{" "}
                {getUnitPhaseLabel(activePhase.id, t)}
              </p>
              {activePhase.isCompleted ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2.5 py-0.5 text-xs font-medium text-success">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.phaseCompleteStatus}
                </span>
              ) : null}
            </div>

            <SectionHeading
              icon={ScrollText}
              title={t.sectionGrammar}
              description={t.sectionGrammarDesc}
            />

            <div className="space-y-3">
              {grammar.map((entry) => {
                const relatedHref = resolveContentHref(entry.id, locale);
                return (
                  <article
                    key={entry.id}
                    className="flex flex-col gap-3 rounded-lg bg-elevated/45 p-4 sm:p-5"
                  >
                    <div className="min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="jp-text text-base font-semibold text-accent">
                          {entry.pattern}
                        </p>
                        {entry.isBridge ? (
                          <span className="rounded-full bg-surface px-2.5 py-0.5 text-xs font-medium text-ink-secondary">
                            {t.bridgePatternBadge}
                          </span>
                        ) : null}
                      </div>
                      <h3 className="text-base font-semibold text-ink">
                        <BilingualCopy content={entry.title} locale={locale} />
                      </h3>
                      <p className="text-sm leading-relaxed text-ink-secondary">
                        <BilingualCopy
                          content={entry.explanation}
                          locale={locale}
                        />
                      </p>
                      {entry.formation ? (
                        <p className="rounded-lg bg-surface px-3 py-2 text-xs text-ink-secondary">
                          <strong className="font-semibold text-ink">
                            {t.grammarFormationLabel}:{" "}
                          </strong>
                          <BilingualCopy
                            content={entry.formation}
                            locale={locale}
                          />
                        </p>
                      ) : null}
                      {entry.commonMistakes &&
                      entry.commonMistakes.length > 0 ? (
                        <div className="space-y-1.5 rounded-lg bg-surface p-3 text-xs">
                          <p className="font-semibold text-ink">
                            {t.commonMistakesTitle}
                          </p>
                          {entry.commonMistakes.map((mistake, mIdx) => (
                            <div
                              key={mIdx}
                              className="space-y-0.5 text-ink-secondary"
                            >
                              <p>
                                <span className="font-semibold text-danger">
                                  ×
                                </span>{" "}
                                <span className="jp-text">{mistake.wrong}</span>
                                {" → "}
                                <span className="font-semibold text-success">
                                  ○
                                </span>{" "}
                                <span className="jp-text">{mistake.right}</span>
                              </p>
                              <p className="text-ink-muted">
                                <BilingualCopy
                                  content={mistake.explanation}
                                  locale={locale}
                                />
                              </p>
                            </div>
                          ))}
                        </div>
                      ) : null}
                    </div>
                    {relatedHref ? (
                      <Link
                        href={relatedHref}
                        className="inline-flex min-h-11 items-center gap-1.5 self-start text-xs font-semibold text-accent hover:underline"
                      >
                        {t.openDetail}
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    ) : null}
                  </article>
                );
              })}
            </div>

            {phaseFooterCta}
          </section>
        ) : activePhase?.id === "context" ? (
          <section
            aria-label={`${activePhase.step}. ${getUnitPhaseLabel(
              activePhase.id,
              t,
            )}`}
            className="space-y-6 rounded-xl border border-border bg-surface p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-accent tabular-nums">
                {activePhase.step}/{phases.length} ·{" "}
                {getUnitPhaseLabel(activePhase.id, t)}
              </p>
              {activePhase.isCompleted ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2.5 py-0.5 text-xs font-medium text-success">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.phaseCompleteStatus}
                </span>
              ) : null}
            </div>

            {unit.dialogues && unit.dialogues.length > 0 ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                  <h2 className="text-xl font-semibold tracking-tight text-ink">
                    {t.dialogueTitle}
                  </h2>
                  {unit.dialogues.some((d) => d.register === "polite") &&
                  unit.dialogues.some((d) => d.register === "casual") ? (
                    <div className="flex items-center gap-1 rounded-lg bg-elevated p-1">
                      {(["polite", "casual"] as const).map((register) => (
                        <button
                          key={register}
                          type="button"
                          aria-pressed={dialogueRegister === register}
                          onClick={() => setDialogueRegister(register)}
                          className={`min-h-11 rounded-md px-3 text-xs font-semibold transition-colors ${
                            dialogueRegister === register
                              ? "bg-surface text-ink"
                              : "text-ink-secondary hover:text-ink"
                          }`}
                        >
                          {register === "polite"
                            ? t.dialoguePolite
                            : t.dialogueCasual}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
                <div className="space-y-3">
                  {unit.dialogues
                    .filter(
                      (dialogue) =>
                        !unit.dialogues?.some(
                          (d) => d.register === dialogueRegister,
                        ) || dialogue.register === dialogueRegister,
                    )
                    .map((dialogue) => (
                      <article
                        key={dialogue.id}
                        className="space-y-3 rounded-lg bg-elevated/45 p-4 sm:p-5"
                      >
                        <div className="space-y-1">
                          <h3 className="text-base font-semibold text-ink">
                            <BilingualCopy
                              content={dialogue.title}
                              locale={locale}
                            />
                          </h3>
                          <p className="text-xs text-ink-secondary">
                            <BilingualCopy
                              content={dialogue.context}
                              locale={locale}
                            />
                          </p>
                        </div>
                        {dialogue.audio?.url ? (
                          <audio
                            controls
                            preload="none"
                            className="w-full"
                            src={dialogue.audio.url}
                          />
                        ) : null}
                        <div className="space-y-2.5 border-t border-border pt-3">
                          {dialogue.turns.map((turn, tIdx) => (
                            <div key={tIdx} className="space-y-0.5 text-sm">
                              <div className="flex items-baseline gap-2">
                                <span className="shrink-0 font-semibold text-accent">
                                  {turn.speaker}:
                                </span>
                                <div className="min-w-0 flex-1">
                                  <AnnotatedText
                                    segments={turn.segments}
                                    locale={locale}
                                    showFurigana={scaffolding.showFurigana}
                                    showRomaji={scaffolding.showRomaji}
                                    furiganaMode={scaffolding.furiganaMode}
                                    knownKanjiSet={knownKanjiSet}
                                    readingPolicy={unitReadingPolicy}
                                    textClassName="jp-text text-sm leading-loose text-ink"
                                    romajiClassName="mt-0.5 text-xs text-ink-muted"
                                  />
                                </div>
                              </div>
                              <p className="text-xs text-ink-secondary">
                                <BilingualCopy
                                  content={turn.translation}
                                  locale={locale}
                                />
                              </p>
                            </div>
                          ))}
                        </div>
                      </article>
                    ))}
                </div>
              </div>
            ) : null}

            {dokkai.length > 0 ? (
              <div className="space-y-4">
                <SectionHeading
                  icon={Layers}
                  title={t.sectionDokkai}
                  description={t.sectionDokkaiDesc}
                />
                <div className="space-y-4">
                  {dokkai.map((entry) => {
                    const relatedHref = resolveContentHref(entry.id, locale);
                    return (
                      <article
                        key={entry.id}
                        className="space-y-4 rounded-lg bg-elevated/45 p-4 sm:p-5"
                      >
                        <div className="min-w-0 space-y-1">
                          <h3 className="text-lg font-semibold text-ink">
                            <BilingualCopy
                              content={entry.title}
                              locale={locale}
                            />
                          </h3>
                          <p className="text-xs text-ink-muted">
                            {entry.questions.length}{" "}
                            {messages.dokkai.questionCountUnit}
                          </p>
                        </div>
                        <div className="rounded-lg bg-surface p-4">
                          <AnnotatedText
                            segments={entry.segments}
                            locale={locale}
                            showFurigana={scaffolding.showFurigana}
                            showRomaji={scaffolding.showRomaji}
                            furiganaMode={scaffolding.furiganaMode}
                            knownKanjiSet={knownKanjiSet}
                            readingPolicy={unitReadingPolicy}
                            textClassName="jp-text text-base leading-loose text-ink"
                            romajiClassName="mt-2 text-xs text-ink-secondary"
                          />
                          <p className="mt-3 border-t border-border pt-3 text-sm leading-relaxed text-ink-secondary">
                            <BilingualCopy
                              content={entry.translation}
                              locale={locale}
                            />
                          </p>
                        </div>
                        {relatedHref ? (
                          <Link
                            href={relatedHref}
                            className="inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
                          >
                            {t.dokkaiReadLink}
                            <ArrowRight
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </Link>
                        ) : null}
                      </article>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {choukai.length > 0 ? (
              <div className="space-y-4">
                <SectionHeading
                  icon={Sparkles}
                  title={t.choukaiTitle}
                  description={t.choukaiDesc}
                />
                <div className="space-y-3">
                  {choukai.map((item) => (
                    <article
                      key={item.id}
                      className="space-y-3 rounded-lg bg-elevated/45 p-4 sm:p-5"
                    >
                      <div className="min-w-0 space-y-1">
                        <h3 className="text-base font-semibold text-ink">
                          <BilingualCopy content={item.title} locale={locale} />
                        </h3>
                        <p className="text-xs text-ink-secondary">
                          <BilingualCopy
                            content={item.context}
                            locale={locale}
                          />
                        </p>
                      </div>
                      {item.audio.url ? (
                        <audio
                          controls
                          preload="none"
                          className="w-full"
                          src={item.audio.url}
                        />
                      ) : null}
                    </article>
                  ))}
                </div>
              </div>
            ) : null}

            {unit.cultureNote ? (
              <div className="rounded-lg bg-elevated/45 p-4 sm:p-5">
                <h2 className="text-base font-semibold text-ink">
                  {t.cultureNoteTitle}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  <BilingualCopy content={unit.cultureNote} locale={locale} />
                </p>
              </div>
            ) : null}

            {phaseFooterCta}
          </section>
        ) : activePhase?.id === "mini-check" ? (
          <section
            aria-label={`${activePhase.step}. ${getUnitPhaseLabel(
              activePhase.id,
              t,
            )}`}
            className="space-y-5 rounded-xl border border-border bg-surface p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-accent tabular-nums">
                {activePhase.step}/{phases.length} ·{" "}
                {getUnitPhaseLabel(activePhase.id, t)}
              </p>
              {activePhase.isCompleted ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2.5 py-0.5 text-xs font-medium text-success">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.phaseCompleteStatus}
                </span>
              ) : null}
            </div>

            <SectionHeading
              icon={HelpCircle}
              title={t.sectionMiniCheck}
              description={t.sectionMiniCheckDesc}
            />

            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
                <span className="tabular-nums text-xs font-medium text-ink-secondary">
                  {t.answeredLabel}: {answeredCount}/{unit.miniCheck.length}
                </span>
                {submitted && submittedResult ? (
                  <button
                    type="button"
                    onClick={handleRetryMiniCheck}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-canvas px-3 text-xs font-semibold text-ink-secondary transition-colors hover:bg-elevated hover:text-ink"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.retryMiniCheck}
                  </button>
                ) : null}
              </div>

              {submitted && submittedResult ? (
                <div
                  role="status"
                  className={`space-y-3 rounded-lg p-4 text-sm ${
                    submittedResult.passed
                      ? "bg-success-soft/75"
                      : "bg-warning-soft/75"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p
                      className={`inline-flex items-center gap-1.5 font-semibold ${
                        submittedResult.passed ? "text-success" : "text-warning"
                      }`}
                    >
                      {submittedResult.passed ? (
                        <CheckCircle2
                          className="h-4 w-4"
                          aria-hidden="true"
                        />
                      ) : (
                        <Sparkles className="h-4 w-4" aria-hidden="true" />
                      )}
                      {submittedResult.passed
                        ? t.miniCheckPassedTitle
                        : t.miniCheckNotYetTitle}
                    </p>
                    <span className="tabular-nums text-xs font-semibold text-ink-secondary">
                      {t.miniCheckScoreLabel}: {submittedResult.score}% (
                      {submittedResult.correctCount}/{submittedResult.total})
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-ink-secondary">
                    {t.miniCheckPassHint}
                  </p>
                  {miniCheckSaveFailed ? (
                    <p
                      role="alert"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-danger"
                    >
                      <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.wrongBankError}
                    </p>
                  ) : submittedResult.wrongQuestionIds.length > 0 ? (
                    <p className="text-xs font-medium text-ink-secondary">
                      {t.savedToWrongBank}
                    </p>
                  ) : null}
                  {submittedResult.passed &&
                  recommendedUnit &&
                  recommendedUnit.id !== unit.id ? (
                    <div className="pt-1">
                      <Link
                        href={`/${locale}/learn/${recommendedUnit.slug}`}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-accent px-4 py-2.5 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
                      >
                        <span>
                          {t.recommendedNextCta}:{" "}
                          <BilingualCopy
                            content={recommendedUnit.title}
                            locale={locale}
                          />
                        </span>
                        <ArrowRight
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>
                  ) : null}
                </div>
              ) : null}

              <div className="divide-y divide-border/70">
                {unit.miniCheck.map((question, questionIndex) => {
                  const selectedOptionId = answers[question.id];

                  return (
                    <article
                      key={question.id}
                      className="py-5 first:pt-1 last:pb-1"
                    >
                      <div className="flex items-start gap-3">
                        <span className="tabular-nums inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-accent/30 bg-accent-soft text-xs font-semibold text-accent">
                          {questionIndex + 1}
                        </span>
                        <h3 className="text-base font-semibold leading-snug text-ink">
                          <BilingualCopy
                            content={question.prompt}
                            locale={locale}
                          />
                        </h3>
                      </div>

                      <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                        {question.options.map((option, optionIndex) => {
                          const isSelected = selectedOptionId === option.id;
                          const isCorrectOption =
                            option.id === question.answerOptionId;

                          let optionStyle =
                            "border-border bg-canvas/60 text-ink hover:border-accent/50 hover:bg-accent-soft/40";
                          if (submitted) {
                            if (isCorrectOption) {
                              optionStyle =
                                "border-success bg-success-soft text-success";
                            } else if (isSelected) {
                              optionStyle =
                                "border-danger bg-danger-soft text-danger";
                            } else {
                              optionStyle =
                                "border-border bg-surface/60 text-ink-muted";
                            }
                          } else if (isSelected) {
                            optionStyle =
                              "border-accent bg-accent-soft text-accent";
                          }

                          return (
                            <button
                              key={option.id}
                              type="button"
                              disabled={submitted || !ready}
                              aria-pressed={isSelected}
                              onClick={() =>
                                handleSelectAnswer(question.id, option.id)
                              }
                              className={`flex min-h-12 w-full items-center gap-3 rounded-lg border px-3.5 py-2.5 text-left text-sm font-medium transition-colors disabled:cursor-default ${optionStyle}`}
                            >
                              <span className="tabular-nums inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border border-current/25 text-xs font-semibold">
                                {optionIndex + 1}
                              </span>
                              <span className="min-w-0 flex-1">
                                <BilingualCopy
                                  content={option.label}
                                  locale={locale}
                                />
                              </span>
                              {submitted && isCorrectOption ? (
                                <CheckCircle2
                                  className="h-4 w-4 shrink-0 text-success"
                                  aria-hidden="true"
                                />
                              ) : submitted && isSelected && !isCorrectOption ? (
                                <XCircle
                                  className="h-4 w-4 shrink-0 text-danger"
                                  aria-hidden="true"
                                />
                              ) : null}
                            </button>
                          );
                        })}
                      </div>

                      {submitted && submittedResult ? (
                        <div
                          className={`mt-4 rounded-lg p-4 text-sm ${
                            selectedOptionId === question.answerOptionId
                              ? "bg-success-soft/70"
                              : "bg-danger-soft/70"
                          }`}
                        >
                          <p
                            className={`inline-flex items-center gap-1.5 font-semibold ${
                              selectedOptionId === question.answerOptionId
                                ? "text-success"
                                : "text-danger"
                            }`}
                          >
                            {selectedOptionId === question.answerOptionId ? (
                              <CheckCircle2
                                className="h-4 w-4"
                                aria-hidden="true"
                              />
                            ) : (
                              <XCircle className="h-4 w-4" aria-hidden="true" />
                            )}
                            {selectedOptionId === question.answerOptionId
                              ? t.correctLabel
                              : t.incorrectLabel}
                          </p>
                          <div className="mt-2 space-y-1 text-ink">
                            <p className="text-xs font-medium text-ink-muted">
                              {t.explanationLabel}
                            </p>
                            <p className="leading-relaxed">
                              <BilingualCopy
                                content={question.explanation}
                                locale={locale}
                              />
                            </p>
                          </div>
                        </div>
                      ) : null}
                    </article>
                  );
                })}
              </div>

              {!submitted ? (
                <div className="space-y-2 border-t border-border pt-4">
                  <button
                    type="button"
                    disabled={!allAnswered || !ready}
                    onClick={handleSubmitMiniCheck}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-accent px-5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    {t.submitMiniCheck}
                  </button>
                  {!allAnswered ? (
                    <p className="text-xs text-ink-muted">
                      {t.miniCheckNeedAnswers}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>
          </section>
        ) : null}

        {!hasOpenerPhase && bonusSection ? bonusSection : null}
      </div>

      {activePhase?.id === "mini-check" &&
      submitted &&
      submittedResult?.passed &&
      recommendedUnit &&
      recommendedUnit.id !== unit.id ? null : (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-accent/35 bg-accent-soft/25 p-5">
          <div className="min-w-0 space-y-1">
            <p className="text-xs font-medium text-accent">{t.nextUnitTitle}</p>
            {recommendedUnit && recommendedUnit.id !== unit.id ? (
              <>
                <h2 className="text-lg font-semibold tracking-tight text-ink">
                  {recommendedUnit.unitKind === "review"
                    ? t.reviewUnitBadge
                    : `${t.orderLabel} ${String(recommendedUnit.order).padStart(2, "0")}`}{" "}
                  ·{" "}
                  <BilingualCopy
                    content={recommendedUnit.title}
                    locale={locale}
                  />
                </h2>
                {recommendedProgress ? (
                  <p className="tabular-nums text-xs text-ink-secondary">
                    {recommendedProgress.completedItems}/
                    {recommendedProgress.totalItems} {t.progressItemsLabel}
                  </p>
                ) : null}
              </>
            ) : ready && !recommendedUnit ? (
              <p className="text-sm font-medium text-ink">
                {t.allUnitsCompleted}
              </p>
            ) : (
              <p className="text-sm font-medium text-ink">
                {t.returnToCurriculum}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {recommendedUnit && recommendedUnit.id !== unit.id ? (
              <Link
                href={`/${locale}/learn/${recommendedUnit.slug}`}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-accent px-4 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
              >
                <span>{t.openUnit}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : null}
            <Link
              href={curriculumHref}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:bg-elevated"
            >
              <span>{t.returnToCurriculum}</span>
            </Link>
          </div>
        </section>
      )}

      <UnitOutlineSheet
        open={outlineOpen}
        onClose={closeOutline}
        triggerRef={outlineTriggerRef}
        {...outlineProps}
      />
    </div>
  );
}

export function UnitLearningView(props: UnitLearningViewProps) {
  return <UnitLearningViewInner key={props.unit.id} {...props} />;
}
