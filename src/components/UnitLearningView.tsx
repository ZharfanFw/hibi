"use client";

import Link from "next/link";
import { useCallback, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  ListTree,
  RotateCcw,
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
import type { Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { N5_KANJI_SET } from "@/lib/scaffolding";
import { getUnitBonusVocabIds, getUnitCoreVocabIds } from "@/lib/unit-progress";
import { getUnitPhaseLabel } from "@/lib/unit-session";
import { BilingualCopy } from "./BilingualCopy";
import { UnitOutlineSheet } from "./UnitOutline";
import { useUnitSession } from "./useUnitSession";
import {
  BonusVocabSection,
  ContextPhaseView,
  GrammarPhaseView,
  MiniCheckPhaseView,
  OpenerVocabPhaseView,
} from "./unit/UnitPhaseViews";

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
    session,
    phaseTopRef,
    retryLoad,
    navigateToPhase,
    handleCompletePhase,
    handleSelectAnswer,
    handleSubmitMiniCheck,
    handleRetryMiniCheck,
  } = useUnitSession({ locale, unit, stage, units, strictExam });

  const outlineTriggerRef = useRef<HTMLButtonElement | null>(null);
  const [outlineOpen, setOutlineOpen] = useState(false);
  const closeOutline = useCallback(() => {
    setOutlineOpen(false);
  }, []);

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

  const {
    status,
    ready,
    progress,
    phases,
    activePhase,
    nextPhase,
    completedSet,
    phaseSaveFailed,
    scaffoldingSummary,
    recommendedUnit,
    recommendedProgress,
    prerequisites,
    outlineModel,
    submitted,
    submittedResult,
  } = session;
  const hasOpenerPhase = phases.some((phase) => phase.id === "opener-vocab");
  const { backLink } = outlineModel;

  const bonusSection = (
    <BonusVocabSection
      bonusVocab={bonusVocab}
      locale={locale}
      t={t}
      session={session}
      knownKanjiSet={knownKanjiSet}
    />
  );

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
          href={backLink.href}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-sm font-medium text-ink-secondary transition-colors hover:bg-elevated hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{backLink.shortLabel}</span>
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
              {unit.level === "N4" && stage
                ? outlineModel.unitEyebrow
                : `${outlineModel.unitEyebrow}${
                    stage ? ` · Stage ${stage.order}` : ""
                  } · ${unit.level}`}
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
        {outlineModel.phases.length > 0 ? (
          <nav
            aria-label={t.phaseStepperLabel}
            className="grid grid-cols-4 gap-1.5 lg:hidden"
          >
            {outlineModel.phases.map((phase) => (
              <button
                key={phase.id}
                type="button"
                aria-current={phase.isActive ? "step" : undefined}
                aria-label={`${phase.step}. ${phase.label} — ${phase.statusText}`}
                onClick={() => navigateToPhase(phase.id)}
                className={`flex min-h-12 min-w-0 flex-col items-center justify-center gap-1 rounded-lg border px-1 py-1.5 text-[11px] font-semibold leading-tight transition-colors ${
                  phase.isActive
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
                      phase.isActive
                        ? "border-accent/50 bg-canvas text-accent"
                        : "border-border-strong text-ink-muted"
                    }`}
                    aria-hidden="true"
                  >
                    {phase.step}
                  </span>
                )}
                <span className="max-w-full truncate">{phase.shortLabel}</span>
              </button>
            ))}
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
          <OpenerVocabPhaseView
            locale={locale}
            unit={unit}
            kanji={kanji}
            coreVocab={coreVocab}
            bonusSection={bonusSection}
            hasBonusVocab={bonusVocab.length > 0}
            activePhase={activePhase}
            session={session}
            knownKanjiSet={knownKanjiSet}
            t={t}
            footerCta={phaseFooterCta}
          />
        ) : activePhase?.id === "grammar" ? (
          <GrammarPhaseView
            locale={locale}
            grammar={grammar}
            activePhase={activePhase}
            totalPhases={phases.length}
            t={t}
            footerCta={phaseFooterCta}
          />
        ) : activePhase?.id === "context" ? (
          <ContextPhaseView
            locale={locale}
            unit={unit}
            dokkai={dokkai}
            choukai={choukai}
            dokkaiQuestionUnitLabel={messages.dokkai.questionCountUnit}
            activePhase={activePhase}
            session={session}
            knownKanjiSet={knownKanjiSet}
            t={t}
            footerCta={phaseFooterCta}
          />
        ) : activePhase?.id === "mini-check" ? (
          <MiniCheckPhaseView
            locale={locale}
            unit={unit}
            activePhase={activePhase}
            session={session}
            t={t}
            onSelectAnswer={handleSelectAnswer}
            onSubmit={handleSubmitMiniCheck}
            onRetry={handleRetryMiniCheck}
          />
        ) : null}

        {!hasOpenerPhase && bonusVocab.length > 0 ? bonusSection : null}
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
                {outlineModel.allUnitsCompletedLabel}
              </p>
            ) : (
              <p className="text-sm font-medium text-ink">
                {backLink.returnLabel}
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
              href={backLink.href}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:bg-elevated"
            >
              <span>{backLink.returnLabel}</span>
            </Link>
          </div>
        </section>
      )}

      <UnitOutlineSheet
        open={outlineOpen}
        onClose={closeOutline}
        triggerRef={outlineTriggerRef}
        model={outlineModel}
      />
    </div>
  );
}

export function UnitLearningView(props: UnitLearningViewProps) {
  return <UnitLearningViewInner key={props.unit.id} {...props} />;
}
