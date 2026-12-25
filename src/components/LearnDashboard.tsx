"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Layers,
  RotateCcw,
} from "lucide-react";
import type { LearningStage, LearningUnit } from "@/lib/content/schema";
import type { Locale } from "@/lib/i18n";
import {
  computeRecommendedAction,
  computeStageProgressSummaries,
  isNewLearner,
  resolveActiveStage,
  resolveActiveTrackScope,
} from "@/lib/learn-dashboard";
import { getTrackRoute } from "@/lib/content/routes";
import { getMessages } from "@/lib/messages";
import { getLocalTimezone } from "@/lib/streak";
import { recommendNextUnit } from "@/lib/unit-progress";
import { getActiveWrongAnswers } from "@/lib/wrong-answer-bank";
import { useAppPreferences } from "./AppPreferencesProvider";
import { BilingualCopy } from "./BilingualCopy";
import { DailySummaryStrip } from "./DailySummaryStrip";
import { TrackSwitcher } from "./TrackSwitcher";

interface LearnDashboardProps {
  locale: Locale;
  units: readonly LearningUnit[];
  stages?: readonly LearningStage[];
  examPackageCount: number;
}

export function LearnDashboard({
  locale,
  units,
  stages = [],
  examPackageCount,
}: LearnDashboardProps) {
  const messages = getMessages(locale);
  const t = messages.dashboard;
  const { status, snapshot, activeTrack, retryLoad } = useAppPreferences();
  const [now, setNow] = useState<Date | null>(null);
  const [timezone, setTimezone] = useState("UTC");

  useEffect(() => {
    setTimezone(getLocalTimezone());
    setNow(new Date());
    const refresh = () => setNow(new Date());
    const interval = window.setInterval(refresh, 60_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  const trackScope = useMemo(
    () =>
      resolveActiveTrackScope({
        stages,
        units,
        activeTrack,
      }),
    [stages, units, activeTrack],
  );
  const scopedStages = trackScope.stages;
  const scopedUnits = trackScope.units;
  const effectiveTrack = trackScope.effectiveTrack;
  const effectiveTrackRoute = getTrackRoute(effectiveTrack, locale);
  const effectiveCurriculumCta =
    effectiveTrack === "jlpt-n4"
      ? t.openCurriculumN4Cta
      : t.openCurriculumCta;

  const stageSummaries = useMemo(
    () =>
      computeStageProgressSummaries(
        scopedStages,
        scopedUnits,
        snapshot.unitProgress,
      ),
    [scopedStages, scopedUnits, snapshot.unitProgress],
  );
  const activeStage = useMemo(
    () =>
      resolveActiveStage({
        stages: scopedStages,
        units: scopedUnits,
        snapshot,
      }),
    [scopedStages, scopedUnits, snapshot],
  );
  const activeStageSummary = useMemo(
    () =>
      activeStage
        ? (stageSummaries.find((item) => item.stage.id === activeStage.id) ??
          null)
        : null,
    [activeStage, stageSummaries],
  );
  const nextUnit = useMemo(
    () => recommendNextUnit(scopedUnits, snapshot.unitProgress),
    [scopedUnits, snapshot.unitProgress],
  );
  const unresolvedWrongCount = useMemo(
    () => getActiveWrongAnswers(snapshot.wrongAnswers).length,
    [snapshot.wrongAnswers],
  );
  const isEmpty = useMemo(
    () => effectiveTrack === "jlpt-n5" && isNewLearner(snapshot),
    [effectiveTrack, snapshot],
  );
  const recommendation = useMemo(
    () =>
      now
        ? computeRecommendedAction({
            snapshot,
            units: scopedUnits,
            stages: scopedStages,
            activeTrack: effectiveTrack,
            now,
            locale,
          })
        : null,
    [snapshot, scopedUnits, scopedStages, effectiveTrack, now, locale],
  );

  const unitById = useMemo(() => {
    const map = new Map<string, LearningUnit>();
    for (const unit of scopedUnits) map.set(unit.id, unit);
    return map;
  }, [scopedUnits]);

  const stageByUnitId = useMemo(() => {
    const map = new Map<string, LearningStage>();
    for (const summary of stageSummaries) {
      for (const item of summary.items) {
        map.set(item.unit.id, summary.stage);
      }
    }
    return map;
  }, [stageSummaries]);

  const optionalSkipStage =
    stageSummaries.find((item) => item.stage.optionalSkip)?.stage ?? null;
  const stageAfterSkip = optionalSkipStage
    ? (stageSummaries.find(
        (item) => item.stage.order > optionalSkipStage.order,
      )?.stage ?? null)
    : null;
  const skipSourceFirstUnit =
    (optionalSkipStage?.unitIds[0]
      ? unitById.get(optionalSkipStage.unitIds[0])
      : undefined) ??
    stageSummaries[0]?.items[0]?.unit ??
    nextUnit ??
    null;
  const skipTargetFirstUnit = stageAfterSkip?.unitIds[0]
    ? (unitById.get(stageAfterSkip.unitIds[0]) ?? null)
    : null;

  if (status === "error") {
    return (
      <div className="space-y-6">
        <header className="space-y-2">
          <p className="text-xs font-medium text-ink-muted">{t.eyebrow}</p>
          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {t.title}
          </h1>
        </header>
        <section
          role="alert"
          className="rounded-xl border border-danger/30 bg-danger-soft p-6"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <AlertCircle
                className="mt-0.5 h-5 w-5 shrink-0 text-danger"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <h2 className="text-base font-bold text-danger">
                  {t.errorTitle}
                </h2>
                <p className="text-sm text-ink-secondary">{t.errorBody}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={retryLoad}
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-border-strong bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:bg-elevated"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              {t.retry}
            </button>
          </div>
        </section>
      </div>
    );
  }

  if (status === "loading" || !now || !recommendation) {
    return (
      <div className="space-y-6" aria-busy="true" aria-label={t.loadingLabel}>
        <div className="space-y-2">
          <div className="h-4 w-28 rounded bg-elevated" />
          <div className="h-9 w-56 rounded-lg bg-elevated" />
          <div className="h-5 w-96 max-w-full rounded bg-elevated" />
        </div>
        <div className="h-44 rounded-xl border border-border bg-surface p-6" />
        <div className="h-20 rounded-xl border border-border bg-surface p-5" />
        <div className="h-72 rounded-xl border border-border bg-surface p-6" />
      </div>
    );
  }

  const recommendedUnitStage = recommendation.unit
    ? stageByUnitId.get(recommendation.unit.id)
    : undefined;
  const recommendedUnitLabel = recommendation.unit
    ? recommendation.unit.unitKind === "review"
      ? recommendation.unit.level === "N4"
        ? `N4 · ${recommendedUnitStage ? `Stage ${recommendedUnitStage.order} · ` : ""}${t.reviewUnitLabel}`
        : t.reviewUnitLabel
      : recommendation.unit.level === "N4"
        ? `N4 · ${recommendedUnitStage ? `Stage ${recommendedUnitStage.order} · ` : ""}${messages.unit.orderLabel} ${recommendation.unit.order}`
        : `${messages.unit.orderLabel} ${String(recommendation.unit.order).padStart(2, "0")}`
    : null;

  return (
    <div className="space-y-6">
      <header className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-ink-muted">{t.eyebrow}</p>
            <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              {t.title}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary sm:text-base">
              {t.subtitle}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <TrackSwitcher
              locale={locale}
              currentTrack={activeTrack}
              mode="switch"
            />
            <Link
              href={effectiveTrackRoute}
              className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-border bg-surface px-3 text-xs font-semibold text-ink-secondary transition-colors hover:bg-elevated hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 lg:min-h-9"
            >
              <span>{messages.track.openFullSyllabus}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {trackScope.fellBackToN5 ? (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface px-4 py-3 text-xs text-ink-secondary sm:text-sm"
          >
            <span>{messages.track.n4FallbackNotice}</span>
            <Link
              href={`/${locale}/n4`}
              className="inline-flex min-h-11 items-center gap-1 font-semibold text-accent hover:underline sm:min-h-0"
            >
              <span>{messages.track.n4FallbackLink}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        ) : null}
      </header>

      <section
        aria-label={t.continueLabel}
        className="rounded-xl border border-accent/35 bg-surface p-5 sm:p-7"
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <p className="text-xs font-medium text-accent">
              {isEmpty
                ? t.continueLabel
                : recommendation.kind === "unit" && recommendedUnitLabel
                  ? `${t.continueLabel}${
                      recommendedUnitStage && recommendation.unit?.level !== "N4"
                        ? ` · Stage ${recommendedUnitStage.order}`
                        : ""
                    } · ${recommendedUnitLabel}`
                  : t.continueLabel}
            </p>

            {isEmpty ? (
              <>
                <h2 className="text-2xl font-bold tracking-tight text-ink">
                  {t.emptyTitle}
                </h2>
                <p className="max-w-xl text-sm leading-relaxed text-ink-secondary">
                  {t.emptyBody}
                </p>
              </>
            ) : recommendation.kind === "review" ? (
              <>
                <h2 className="text-2xl font-bold tracking-tight text-ink">
                  {t.reviewDueTitle}
                </h2>
                <p className="tabular-nums text-sm leading-relaxed text-ink-secondary">
                  <strong className="font-semibold text-ink">
                    {recommendation.dueCount}
                  </strong>{" "}
                  {t.reviewDueBody}
                </p>
              </>
            ) : recommendation.kind === "unit" && recommendation.unit ? (
              <>
                <h2 className="text-2xl font-bold tracking-tight text-ink">
                  <BilingualCopy
                    content={recommendation.unit.title}
                    locale={locale}
                  />
                </h2>
                <p className="tabular-nums text-sm leading-relaxed text-ink-secondary">
                  ~{recommendation.unit.estimatedMinutes} {t.unitContinueBody}
                </p>
              </>
            ) : (
              <>
                <h2 className="text-2xl font-bold tracking-tight text-ink">
                  {effectiveTrack === "jlpt-n4"
                    ? t.examsNextN4Title
                    : t.examsNextTitle}
                </h2>
                <p className="max-w-xl text-sm leading-relaxed text-ink-secondary">
                  {t.examsNextBody}
                </p>
                <p className="tabular-nums text-xs text-ink-muted">
                  {examPackageCount} {t.examsAvailableLabel} ·{" "}
                  {snapshot.examAttempts.length} {t.attemptsLoggedLabel}
                </p>
              </>
            )}
          </div>

          <div className="flex w-full shrink-0 flex-wrap items-center gap-2.5 sm:w-auto">
            {isEmpty ? (
              <>
                {skipSourceFirstUnit ? (
                  <Link
                    href={`/${locale}/learn/${skipSourceFirstUnit.slug}`}
                    className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg bg-accent px-5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover sm:w-auto"
                  >
                    {t.startStage0Cta}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                ) : null}
                {skipTargetFirstUnit ? (
                  <Link
                    href={`/${locale}/learn/${skipTargetFirstUnit.slug}`}
                    className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg border border-border-strong bg-canvas px-4 text-sm font-semibold text-ink transition-colors hover:bg-elevated sm:w-auto"
                  >
                    {t.skipStage0Cta}
                  </Link>
                ) : null}
              </>
            ) : recommendation.kind === "review" ? (
              <Link
                href={recommendation.href}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-accent px-5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
              >
                <Layers className="h-4 w-4" aria-hidden="true" />
                {t.reviewDueCta}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : recommendation.kind === "unit" ? (
              <Link
                href={recommendation.href}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-accent px-5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
              >
                {t.unitContinueCta}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <Link
                href={recommendation.href}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-accent px-5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
              >
                <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                {t.examsNextCta}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-border pt-3">
          <Link
            href={`/${locale}/kana`}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg text-sm font-medium text-ink-secondary transition-colors hover:text-accent hover:underline"
          >
            <span>{t.kanaReferenceLink}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          {!isEmpty && unresolvedWrongCount > 0 ? (
            <Link
              href={`/${locale}/wrong-answers`}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg text-sm font-semibold text-accent transition-colors hover:underline"
            >
              <span className="tabular-nums">
                {t.wrongBankHint} ({unresolvedWrongCount})
              </span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          ) : null}
        </div>
      </section>

      <DailySummaryStrip
        locale={locale}
        snapshot={snapshot}
        now={now}
        timezone={timezone}
      />

      {activeStageSummary ? (
        <section
          aria-labelledby="active-stage-heading"
          className="space-y-5 rounded-xl border border-border bg-surface p-5 sm:p-6"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-accent">
                {t.activeStageLabel} · Stage {activeStageSummary.stage.order} ·{" "}
                {activeStageSummary.stage.level} ·{" "}
                {activeStageSummary.stage.defaultRomaji
                  ? t.romajiOnDefault
                  : t.romajiOffDefault}
              </p>
              <h2
                id="active-stage-heading"
                className="text-xl font-bold tracking-tight text-ink"
              >
                <BilingualCopy
                  content={activeStageSummary.stage.title}
                  locale={locale}
                />
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary">
                <BilingualCopy
                  content={activeStageSummary.stage.description}
                  locale={locale}
                />
              </p>
            </div>
            <Link
              href={effectiveTrackRoute}
              className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg border border-border-strong bg-canvas px-4 text-sm font-semibold text-ink transition-colors hover:bg-elevated"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>{effectiveCurriculumCta}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-ink-secondary">
              <span>
                <span className="tabular-nums font-semibold text-ink">
                  {activeStageSummary.completedUnits}/
                  {activeStageSummary.totalUnits}
                </span>{" "}
                {t.activeStageProgressLabel}
              </span>
              <span className="tabular-nums font-medium text-ink">
                {activeStageSummary.percent}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={activeStageSummary.percent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Stage ${activeStageSummary.stage.order}: ${activeStageSummary.completedUnits}/${activeStageSummary.totalUnits} ${t.activeStageProgressLabel}`}
              className="h-2 w-full overflow-hidden rounded-full bg-elevated"
            >
              <div
                className={`h-full rounded-full transition-all ${
                  activeStageSummary.isCompleted ? "bg-success" : "bg-accent"
                }`}
                style={{ width: `${activeStageSummary.percent}%` }}
              />
            </div>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {activeStageSummary.items.map((item) => {
              const { unit } = item;
              const isReview = unit.unitKind === "review";
              const isInProgress =
                !item.isCompleted &&
                (item.completedItems > 0 || item.miniCheckAttempts > 0);
              const isNextUp =
                !item.isCompleted && nextUnit?.id === unit.id;

              return (
                <article
                  key={unit.id}
                  className={`flex h-full flex-col justify-between rounded-lg p-4 ${
                    isNextUp ? "bg-accent-soft/45" : "bg-elevated/45"
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-accent">
                        {isReview
                          ? unit.level === "N4"
                            ? `N4 · Stage ${activeStageSummary.stage.order} · ${t.reviewUnitLabel}`
                            : t.reviewUnitLabel
                          : unit.level === "N4"
                            ? `N4 · Stage ${activeStageSummary.stage.order} · ${messages.unit.orderLabel} ${unit.order}`
                            : `${messages.unit.orderLabel} ${String(unit.order).padStart(2, "0")}`}
                      </span>
                      {item.isCompleted ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-success">
                          <CheckCircle2
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          {t.unitCompletedBadge}
                        </span>
                      ) : isNextUp ? (
                        <span className="font-semibold text-accent">
                          {t.nextUpBadge}
                        </span>
                      ) : isInProgress ? (
                        <span className="font-semibold text-warning">
                          {t.unitInProgressBadge}
                        </span>
                      ) : (
                        <span className="tabular-nums text-ink-muted">
                          ~{unit.estimatedMinutes} {messages.unit.minutesLabel}
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-semibold tracking-tight text-ink">
                      <BilingualCopy content={unit.title} locale={locale} />
                    </h3>

                    {unit.canDo ? (
                      <p className="text-xs leading-relaxed text-ink-secondary">
                        <BilingualCopy content={unit.canDo} locale={locale} />
                      </p>
                    ) : null}

                    <div className="space-y-1 pt-0.5">
                      <div className="flex items-center justify-between text-xs text-ink-secondary">
                        <span>
                          <span className="tabular-nums font-medium text-ink">
                            {item.completedItems}/{item.totalItems}
                          </span>{" "}
                          {t.unitItemsLabel}
                        </span>
                        <span className="tabular-nums">
                          {item.completionPercent}%
                        </span>
                      </div>
                      <div
                        className="h-1.5 w-full overflow-hidden rounded-full bg-surface"
                        aria-hidden="true"
                      >
                        <div
                          className={`h-full rounded-full transition-all ${
                            item.isCompleted ? "bg-success" : "bg-accent"
                          }`}
                          style={{ width: `${item.completionPercent}%` }}
                        />
                      </div>
                    </div>

                    {item.miniCheckBestScore !== undefined ? (
                      <p className="tabular-nums text-xs text-ink-muted">
                        {t.unitMiniCheckBest}:{" "}
                        <strong className="font-semibold text-ink">
                          {item.miniCheckBestScore}%
                        </strong>
                      </p>
                    ) : null}
                  </div>

                  <div className="mt-4 pt-1">
                    <Link
                      href={`/${locale}/learn/${unit.slug}`}
                      className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3.5 text-sm font-semibold text-ink transition-colors hover:bg-elevated"
                    >
                      <span>
                        {item.isCompleted
                          ? t.unitReviewCta
                          : isInProgress || isNextUp
                            ? t.unitContinueShortCta
                            : t.unitOpenCta}
                      </span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-border pt-3 text-xs text-ink-secondary">
            <span>{t.softGuidedNote}</span>
            {!isEmpty &&
            activeStageSummary.stage.optionalSkip &&
            skipTargetFirstUnit ? (
              <Link
                href={`/${locale}/learn/${skipTargetFirstUnit.slug}`}
                className="inline-flex min-h-11 items-center font-semibold text-accent hover:underline"
              >
                {t.skipStage0ShortCta}
              </Link>
            ) : null}
          </div>
        </section>
      ) : null}
    </div>
  );
}
