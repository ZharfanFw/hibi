"use client";

import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  RotateCcw,
} from "lucide-react";
import type { LearningStage, LearningUnit } from "@/lib/content/schema";
import { resolveBilingual, type Locale } from "@/lib/i18n";
import {
  computeStageProgressSummaries,
  filterStagesByTrack,
  filterUnitsByTrack,
  resolveActiveStage,
  resolveUnitPrerequisites,
} from "@/lib/learn-dashboard";
import { getMessages } from "@/lib/messages";
import type { ActiveTrack } from "@/lib/storage";
import { recommendNextUnit } from "@/lib/unit-progress";
import { useAppPreferences } from "./AppPreferencesProvider";
import { BilingualCopy } from "./BilingualCopy";

interface CurriculumAccordionProps {
  locale: Locale;
  track: ActiveTrack;
  stages: readonly LearningStage[];
  units: readonly LearningUnit[];
}

export function CurriculumAccordion({
  locale,
  track,
  stages,
  units,
}: CurriculumAccordionProps) {
  const messages = getMessages(locale);
  const t = messages.n5;
  const { status, snapshot, retryLoad } = useAppPreferences();

  const trackStages = useMemo(
    () => filterStagesByTrack(stages, track),
    [stages, track],
  );
  const trackUnits = useMemo(
    () => filterUnitsByTrack(units, track),
    [units, track],
  );

  const [expandedStageIds, setExpandedStageIds] = useState<Set<string> | null>(
    null,
  );
  const pendingFocusStageOrderRef = useRef<number | null>(null);
  const didSyncInitialHashRef = useRef(false);

  const stageSummaries = useMemo(
    () =>
      computeStageProgressSummaries(
        trackStages,
        trackUnits,
        status === "ready" ? snapshot.unitProgress : {},
      ),
    [trackStages, trackUnits, snapshot.unitProgress, status],
  );

  const activeStage = useMemo(
    () =>
      status === "ready"
        ? resolveActiveStage({
            stages: trackStages,
            units: trackUnits,
            snapshot,
          })
        : (stageSummaries[0]?.stage ?? null),
    [status, trackStages, trackUnits, snapshot, stageSummaries],
  );

  const nextUnit = useMemo(
    () =>
      status === "ready"
        ? recommendNextUnit(trackUnits, snapshot.unitProgress)
        : null,
    [status, trackUnits, snapshot.unitProgress],
  );

  const unitById = useMemo(() => {
    const map = new Map<string, LearningUnit>();
    for (const unit of trackUnits) {
      map.set(unit.id, unit);
    }
    return map;
  }, [trackUnits]);

  const optionalSkipStage =
    stageSummaries.find((item) => item.stage.optionalSkip)?.stage ?? null;
  const stageAfterSkip = optionalSkipStage
    ? (stageSummaries.find(
        (item) => item.stage.order > optionalSkipStage.order,
      )?.stage ?? null)
    : null;

  const effectiveExpandedIds = useMemo(() => {
    if (expandedStageIds !== null) return expandedStageIds;
    if (activeStage) return new Set<string>([activeStage.id]);
    if (stageSummaries[0]) return new Set<string>([stageSummaries[0].stage.id]);
    return new Set<string>();
  }, [expandedStageIds, activeStage, stageSummaries]);

  function scrollAndFocusStage(stageOrder: number) {
    const section = document.getElementById(`stage-${stageOrder}`);
    const trigger = document.getElementById(`stage-trigger-${stageOrder}`);
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    section?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
    if (trigger instanceof HTMLElement) {
      trigger.focus({ preventScroll: true });
    }
  }

  useEffect(() => {
    if (status === "loading" || didSyncInitialHashRef.current) return;
    didSyncInitialHashRef.current = true;
    const match = window.location.hash.match(/^#stage-(\d+)$/);
    if (!match) return;
    const targetOrder = Number.parseInt(match[1], 10);
    const targetSummary = stageSummaries.find(
      (item) => item.stage.order === targetOrder,
    );
    if (!targetSummary) return;

    setExpandedStageIds((prev) => {
      const next = new Set(prev ?? (activeStage ? [activeStage.id] : []));
      next.add(targetSummary.stage.id);
      return next;
    });
    pendingFocusStageOrderRef.current = targetOrder;
  }, [status, stageSummaries, activeStage]);

  useEffect(() => {
    const targetOrder = pendingFocusStageOrderRef.current;
    if (targetOrder === null) return;
    pendingFocusStageOrderRef.current = null;
    const frameId = window.requestAnimationFrame(() => {
      scrollAndFocusStage(targetOrder);
    });
    return () => window.cancelAnimationFrame(frameId);
  }, [expandedStageIds]);

  function toggleStage(stageId: string) {
    setExpandedStageIds((prev) => {
      const next = new Set(prev ?? effectiveExpandedIds);
      if (next.has(stageId)) {
        next.delete(stageId);
      } else {
        next.add(stageId);
      }
      return next;
    });
  }

  function handleSkipStage0(event: MouseEvent<HTMLAnchorElement>) {
    if (!stageAfterSkip) return;
    event.preventDefault();
    const targetOrder = stageAfterSkip.order;
    window.history.replaceState(null, "", `#stage-${targetOrder}`);

    if (effectiveExpandedIds.has(stageAfterSkip.id)) {
      scrollAndFocusStage(targetOrder);
      return;
    }

    pendingFocusStageOrderRef.current = targetOrder;
    setExpandedStageIds((prev) => {
      const next = new Set(prev ?? effectiveExpandedIds);
      next.add(stageAfterSkip.id);
      return next;
    });
  }

  if (status === "loading") {
    return (
      <div
        className="space-y-4"
        aria-busy="true"
        aria-label={t.loadingLabel}
      >
        <div className="h-12 rounded-xl border border-border bg-surface" />
        {Array.from({ length: Math.max(trackStages.length, 3) }).map(
          (_, idx) => (
            <div
              key={idx}
              className="h-24 rounded-xl border border-border bg-surface p-5"
            >
              <div className="h-4 w-36 rounded bg-elevated" />
              <div className="mt-3 h-5 w-64 max-w-full rounded bg-elevated" />
            </div>
          ),
        )}
      </div>
    );
  }

  if (stageSummaries.length === 0) {
    const isN4Empty = track === "jlpt-n4";
    const fallbackHref = isN4Empty ? `/${locale}/n5` : `/${locale}/n4`;
    const emptyTitle = isN4Empty
      ? messages.track.n4EmptyTitle
      : locale === "id"
        ? "Belum ada stage JLPT N5 yang dipublikasikan."
        : "No JLPT N5 stages published yet.";
    const emptyBody = isN4Empty
      ? messages.track.n4EmptyBody
      : locale === "id"
        ? "Silakan kembali ke beranda belajar atau jelajahi kurikulum lain."
        : "Return to learning home or explore the other curriculum.";
    const emptyCta = isN4Empty
      ? messages.track.n4EmptyCtaN5
      : locale === "id"
        ? "Buka Kurikulum N4"
        : "Open N4 Curriculum";
    return (
      <section className="rounded-xl border border-dashed border-border-strong bg-surface p-6 sm:p-8">
        <div className="max-w-xl space-y-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft text-accent">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="text-xl font-bold tracking-tight text-ink">
            {emptyTitle}
          </h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            {emptyBody}
          </p>
          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <Link
              href={fallbackHref}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg bg-accent px-4 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
            >
              {emptyCta}
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
            <Link
              href={`/${locale}/learn`}
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border-strong bg-canvas px-4 text-sm font-semibold text-ink transition-colors hover:bg-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
            >
              {messages.track.n4EmptyCtaHome}
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-5">
      {status === "error" ? (
        <section
          role="alert"
          className="rounded-xl border border-danger/30 bg-danger-soft p-5"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <AlertCircle
                className="mt-0.5 h-5 w-5 shrink-0 text-danger"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <h2 className="text-sm font-bold text-danger">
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
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl border border-border bg-surface px-4 py-3 sm:px-5">
        <p className="text-sm text-ink-secondary">{t.softGuidedNote}</p>
        {stageAfterSkip ? (
          <a
            href={`#stage-${stageAfterSkip.order}`}
            onClick={handleSkipStage0}
            className="inline-flex min-h-11 shrink-0 items-center rounded-lg px-2 text-sm font-semibold text-accent transition-colors hover:bg-accent-soft hover:underline"
          >
            {t.skipStage0Cta}
          </a>
        ) : null}
      </div>

      <div className="space-y-4">
        {stageSummaries.map((summary) => {
          const { stage } = summary;
          const isExpanded = effectiveExpandedIds.has(stage.id);
          const isActive = status === "ready" && activeStage?.id === stage.id;
          const reviewUnitCount = summary.items.filter(
            (item) => item.unit.unitKind === "review",
          ).length;
          const triggerId = `stage-trigger-${stage.order}`;
          const panelId = `stage-panel-${stage.order}`;
          const stageLabel = `Stage ${stage.order}`;
          const stageRomajiLabel = stage.defaultRomaji
            ? t.romajiOnDefault
            : t.romajiOffDefault;
          const isBeyondN5 = stage.defaultFuriganaMode === "beyond-n5";
          const unitRomajiShort = stage.defaultRomaji
            ? t.romajiOnShort
            : t.romajiOffShort;

          return (
            <section
              key={stage.id}
              id={`stage-${stage.order}`}
              data-stage-id={stage.id}
              className={`scroll-mt-20 overflow-hidden rounded-xl border bg-surface transition-colors ${
                isActive ? "border-accent/45" : "border-border"
              }`}
            >
              <h2 className="m-0">
                <button
                  id={triggerId}
                  type="button"
                  aria-expanded={isExpanded}
                  aria-controls={panelId}
                  onClick={() => toggleStage(stage.id)}
                  className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-elevated/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent/40 sm:px-6 sm:py-5"
                >
                  <div className="min-w-0 flex-1 space-y-2.5">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                        <span className="font-semibold text-accent">
                          {stageLabel}
                        </span>
                        <span className="text-ink-muted" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-medium text-ink-secondary">
                          {stage.level}
                        </span>
                        {isActive ? (
                          <span className="rounded-md bg-accent-soft px-2 py-0.5 font-semibold text-accent">
                            {t.activeStageBadge}
                          </span>
                        ) : status === "ready" && summary.isCompleted ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-success-soft px-2 py-0.5 font-semibold text-success">
                            <CheckCircle2
                              className="h-3 w-3"
                              aria-hidden="true"
                            />
                            {t.stageCompletedBadge}
                          </span>
                        ) : null}
                      </div>
                      <p className="text-xs text-ink-muted">
                        {stageRomajiLabel}
                        {isBeyondN5 ? ` · ${t.beyondN5Default}` : ""}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <p className="text-lg font-bold tracking-tight text-ink sm:text-xl">
                        <BilingualCopy content={stage.title} locale={locale} />
                      </p>
                      <p className="max-w-3xl text-sm leading-relaxed text-ink-secondary">
                        <BilingualCopy
                          content={stage.description}
                          locale={locale}
                        />
                      </p>
                    </div>

                    <div className="max-w-xl space-y-1.5 pt-0.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-secondary">
                        {status === "ready" ? (
                          <>
                            <span>
                              <span className="tabular-nums font-semibold text-ink">
                                {summary.completedUnits}/{summary.totalUnits}
                              </span>{" "}
                              {t.stageProgressLabel}
                              {reviewUnitCount > 0 ? (
                                <span className="text-ink-muted">
                                  {" "}
                                  · {reviewUnitCount} {t.reviewUnitLabel}
                                </span>
                              ) : null}
                            </span>
                            <span className="tabular-nums font-semibold text-ink">
                              {summary.percent}%
                            </span>
                          </>
                        ) : (
                          <span>
                            <span className="tabular-nums font-semibold text-ink">
                              {summary.totalUnits}
                            </span>{" "}
                            {t.unitsCountLabel} · {t.errorProgressPaused}
                          </span>
                        )}
                      </div>
                      {status === "ready" ? (
                        <div
                          role="progressbar"
                          aria-valuenow={summary.percent}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-label={`${stageLabel}: ${summary.completedUnits}/${summary.totalUnits} ${t.stageProgressLabel}`}
                          className="h-2 w-full overflow-hidden rounded-full bg-elevated"
                        >
                          <div
                            className={`h-full rounded-full transition-[width] duration-200 ease-out ${
                              summary.isCompleted ? "bg-success" : "bg-accent"
                            }`}
                            style={{ width: `${summary.percent}%` }}
                          />
                        </div>
                      ) : null}
                    </div>
                  </div>

                  <span
                    className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-elevated text-ink-secondary"
                    aria-hidden="true"
                  >
                    <ChevronDown
                      className={`h-5 w-5 transition-transform duration-200 ease-out ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                    />
                  </span>
                </button>
              </h2>

              <div
                id={panelId}
                role="region"
                aria-labelledby={triggerId}
                hidden={!isExpanded}
                className="border-t border-border px-5 py-5 sm:px-6"
              >
                <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                  {summary.items.map((item) => {
                    const { unit } = item;
                    const isReview = unit.unitKind === "review";
                    const isN4Unit = unit.level === "N4";
                    const isInProgress =
                      status === "ready" &&
                      !item.isCompleted &&
                      (item.completedItems > 0 || item.miniCheckAttempts > 0);
                    const isNextUp =
                      status === "ready" &&
                      !item.isCompleted &&
                      nextUnit?.id === unit.id;
                    const prerequisites = resolveUnitPrerequisites(
                      unit,
                      unitById,
                    );

                    const cardSurfaceClass = isReview
                      ? isNextUp
                        ? "rounded-lg border border-stamp/40 bg-accent-soft/40"
                        : "rounded-lg border border-stamp/35 bg-elevated/60"
                      : isNextUp
                        ? "rounded-lg bg-accent-soft/45"
                        : "rounded-lg bg-elevated/45";

                    return (
                      <article
                        key={unit.id}
                        className={`flex h-full flex-col justify-between p-4 ${cardSurfaceClass}`}
                      >
                        <div className="space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            {isReview ? (
                              <span className="inline-flex items-center gap-1 font-semibold text-stamp">
                                <ClipboardCheck
                                  className="h-3.5 w-3.5 shrink-0"
                                  aria-hidden="true"
                                />
                                {isN4Unit
                                  ? `N4 · Stage ${stage.order} · ${t.reviewUnitLabel}`
                                  : t.reviewUnitLabel}
                              </span>
                            ) : (
                              <span className="tabular-nums font-semibold text-accent">
                                {isN4Unit
                                  ? `N4 · Stage ${stage.order} · ${messages.unit.orderLabel} ${unit.order}`
                                  : `${messages.unit.orderLabel} ${String(unit.order).padStart(2, "0")}`}
                              </span>
                            )}

                            {status === "ready" && item.isCompleted ? (
                              <span className="inline-flex items-center gap-1 font-semibold text-success">
                                <CheckCircle2
                                  className="h-3.5 w-3.5 shrink-0"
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
                            ) : null}
                          </div>

                          <h3 className="text-base font-semibold tracking-tight text-ink">
                            <BilingualCopy content={unit.title} locale={locale} />
                          </h3>

                          {unit.canDo ? (
                            <p className="text-xs leading-relaxed text-ink-secondary">
                              <BilingualCopy
                                content={unit.canDo}
                                locale={locale}
                              />
                            </p>
                          ) : (
                            <p className="text-xs leading-relaxed text-ink-secondary">
                              <BilingualCopy
                                content={unit.summary}
                                locale={locale}
                              />
                            </p>
                          )}

                          <p className="tabular-nums text-xs text-ink-muted">
                            {unitRomajiShort}
                            {isBeyondN5 ? ` · ${t.beyondN5Short}` : ""}
                            {" · "}~{unit.estimatedMinutes}{" "}
                            {messages.unit.minutesLabel}
                          </p>

                          {prerequisites.length > 0 ? (
                            <p className="text-xs leading-relaxed text-ink-muted">
                              <span>{t.prerequisitesLabel} </span>
                              {prerequisites.map((prereq, idx) => (
                                <span key={prereq.id}>
                                  {idx > 0 ? ", " : null}
                                  <Link
                                    href={`/${locale}/learn/${prereq.slug}`}
                                    className="font-medium text-ink-secondary underline decoration-border-strong underline-offset-2 transition-colors hover:text-accent hover:decoration-accent"
                                  >
                                    <BilingualCopy
                                      content={prereq.title}
                                      locale={locale}
                                    />
                                  </Link>
                                </span>
                              ))}
                            </p>
                          ) : null}

                          {status === "ready" ? (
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
                                role="progressbar"
                                aria-valuenow={item.completionPercent}
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-label={`${resolveBilingual(unit.title, locale).text}: ${item.completedItems}/${item.totalItems} ${t.unitItemsLabel}`}
                                className="h-1.5 w-full overflow-hidden rounded-full bg-surface"
                              >
                                <div
                                  className={`h-full rounded-full transition-[width] duration-200 ease-out ${
                                    item.isCompleted
                                      ? "bg-success"
                                      : isReview
                                        ? "bg-stamp"
                                        : "bg-accent"
                                  }`}
                                  style={{
                                    width: `${item.completionPercent}%`,
                                  }}
                                />
                              </div>
                            </div>
                          ) : null}

                          {status === "ready" &&
                          item.miniCheckBestScore !== undefined ? (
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
                            className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3.5 text-sm font-semibold text-ink transition-colors hover:bg-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
                          >
                            <span>
                              {status === "ready" && item.isCompleted
                                ? t.unitReviewCta
                                : isInProgress || isNextUp
                                  ? t.unitContinueCta
                                  : t.openUnit}
                            </span>
                            <ArrowRight
                              className="h-4 w-4 shrink-0"
                              aria-hidden="true"
                            />
                          </Link>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
