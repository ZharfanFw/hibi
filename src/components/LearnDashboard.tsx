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
  computeKanaStageSummary,
  computeRecommendedAction,
  computeUnitsStageSummary,
  isNewLearner,
} from "@/lib/learn-dashboard";
import { getMessages } from "@/lib/messages";
import { getActiveWrongAnswers } from "@/lib/wrong-answer-bank";
import { useAppPreferences } from "./AppPreferencesProvider";
import { BilingualCopy } from "./BilingualCopy";
import { ProgressGamificationPanel } from "./ProgressGamificationPanel";

interface LearnDashboardProps {
  locale: Locale;
  units: readonly LearningUnit[];
  stages?: readonly LearningStage[];
  examPackageCount: number;
  n5Counts: {
    kanji: number;
    vocab: number;
    grammar: number;
    dokkai: number;
  };
}

export function LearnDashboard({
  locale,
  units,
  stages = [],
  examPackageCount,
  n5Counts,
}: LearnDashboardProps) {
  const messages = getMessages(locale);
  const t = messages.dashboard;
  const { status, snapshot, retryLoad } = useAppPreferences();
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
  }, []);

  const kanaSummary = useMemo(
    () => computeKanaStageSummary(snapshot.learningStates),
    [snapshot.learningStates],
  );
  const unitsSummary = useMemo(
    () => computeUnitsStageSummary(units, snapshot.unitProgress),
    [units, snapshot.unitProgress],
  );
  const unresolvedWrongCount = useMemo(
    () => getActiveWrongAnswers(snapshot.wrongAnswers).length,
    [snapshot.wrongAnswers],
  );
  const isEmpty = useMemo(() => isNewLearner(snapshot), [snapshot]);
  const recommendation = useMemo(
    () =>
      now
        ? computeRecommendedAction({ snapshot, units, now, locale })
        : null,
    [snapshot, units, now, locale],
  );

  const firstUnit = unitsSummary.items[0]?.unit ?? null;

  if (status === "loading" || !now || !recommendation) {
    return (
      <div className="space-y-8" aria-busy="true" aria-label={t.loadingLabel}>
        <div className="space-y-2">
          <div className="h-4 w-28 rounded bg-elevated" />
          <div className="h-9 w-56 rounded-lg bg-elevated" />
          <div className="h-5 w-96 max-w-full rounded bg-elevated" />
        </div>
        <div className="h-44 rounded-xl border border-border bg-surface p-6" />
        <div className="h-48 rounded-xl border border-border bg-surface p-6" />
        <div className="h-64 rounded-xl border border-border bg-surface p-6" />
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <p className="text-xs font-medium text-ink-muted">
            {t.eyebrow}
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {t.title}
          </h1>
        </div>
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

  const quickRefs = [
    { href: `/${locale}/kanji`, label: messages.n5.kanjiTitle, count: n5Counts.kanji },
    { href: `/${locale}/vocab`, label: messages.n5.vocabTitle, count: n5Counts.vocab },
    { href: `/${locale}/bunpou`, label: messages.n5.bunpouTitle, count: n5Counts.grammar },
    { href: `/${locale}/dokkai`, label: messages.n5.dokkaiTitle, count: n5Counts.dokkai },
  ];

  return (
    <div className="space-y-10">
      <header className="space-y-2">
        <p className="text-xs font-medium text-ink-muted">
          {t.eyebrow}
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          {t.title}
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-ink-secondary">
          {t.subtitle}
        </p>
      </header>

      <section
        aria-label={t.continueLabel}
        className="rounded-xl border border-accent/35 bg-surface p-6 sm:p-7"
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <p className="text-xs font-medium text-accent">
              {t.continueLabel}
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
                  {messages.unit.orderLabel}{" "}
                  {String(recommendation.unit.order).padStart(2, "0")}:{" "}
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
                  {t.examsNextTitle}
                </h2>
                <p className="max-w-xl text-sm leading-relaxed text-ink-secondary">
                  {t.examsNextBody}
                </p>
              </>
            )}
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            {isEmpty ? (
              <>
                <Link
                  href={`/${locale}/kana`}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-accent px-5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
                >
                  {t.startKanaCta}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                {firstUnit ? (
                  <Link
                    href={`/${locale}/learn/${firstUnit.slug}`}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-strong bg-canvas px-4 text-sm font-semibold text-ink transition-colors hover:bg-elevated"
                  >
                    {t.startUnit1Cta}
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

        {!isEmpty && unresolvedWrongCount > 0 ? (
          <div className="mt-4 border-t border-border pt-3">
            <Link
              href={`/${locale}/wrong-answers`}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg text-sm font-semibold text-accent transition-colors hover:underline"
            >
              <span className="tabular-nums">
                {t.wrongBankHint} ({unresolvedWrongCount})
              </span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        ) : null}
      </section>

      <ProgressGamificationPanel locale={locale} />

      <section id="curriculum" className="space-y-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight text-ink">
            {t.curriculumTitle}
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary">
            {t.curriculumSubtitle}
          </p>
        </div>

        <article className="rounded-xl border border-border bg-surface p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-2">
              <p className="text-xs font-medium text-ink-muted">
                {t.stageLabel} 1
              </p>
              <h3 className="text-xl font-semibold tracking-tight text-ink">
                {t.stage1Title}
              </h3>
              <p className="max-w-xl text-sm leading-relaxed text-ink-secondary">
                {t.stage1Desc}
              </p>
            </div>
            <Link
              href={`/${locale}/kana`}
              className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg border border-border-strong bg-canvas px-4 text-sm font-semibold text-ink transition-colors hover:bg-elevated"
            >
              {t.stage1Cta}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-5 grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-medium text-ink-secondary">
                <span>{t.hiraganaBasicLabel}</span>
                <span className="tabular-nums text-ink">
                  {kanaSummary.hiraganaBasicMastered}/{kanaSummary.hiraganaBasicTotal}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-elevated">
                <div
                  className="h-full rounded-full bg-accent transition-all"
                  style={{
                    width: `${
                      kanaSummary.hiraganaBasicTotal > 0
                        ? Math.round(
                            (kanaSummary.hiraganaBasicMastered /
                              kanaSummary.hiraganaBasicTotal) *
                              100,
                          )
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-medium text-ink-secondary">
                <span>{t.katakanaBasicLabel}</span>
                <span className="tabular-nums text-ink">
                  {kanaSummary.katakanaBasicMastered}/{kanaSummary.katakanaBasicTotal}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-elevated">
                <div
                  className="h-full rounded-full bg-accent transition-all"
                  style={{
                    width: `${
                      kanaSummary.katakanaBasicTotal > 0
                        ? Math.round(
                            (kanaSummary.katakanaBasicMastered /
                              kanaSummary.katakanaBasicTotal) *
                              100,
                          )
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>
        </article>

        <article className="space-y-5 rounded-xl border border-border bg-surface p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-2">
              <p className="text-xs font-medium text-ink-muted">
                {t.stageLabel} 2
              </p>
              <h3 className="text-xl font-semibold tracking-tight text-ink">
                {t.stage2Title}
              </h3>
              <p className="max-w-xl text-sm leading-relaxed text-ink-secondary">
                {t.stage2Desc}
              </p>
            </div>
            <Link
              href={`/${locale}/n5`}
              className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg border border-border-strong bg-canvas px-4 text-sm font-semibold text-ink transition-colors hover:bg-elevated"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              {t.openN5Hub}
            </Link>
          </div>

          {stages.length > 0 ? (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-elevated/45 px-4 py-3 text-xs text-ink-secondary">
                <span>
                  {locale === "id"
                    ? "Soft-Guided Progression — semua unit terbuka; ikuti urutan yang disarankan atau lompat ke tahap yang Anda butuhkan."
                    : "Soft-Guided Progression — all units stay open; follow the recommended order or jump directly to the stage you need."}
                </span>
                {stages.some((stage) => stage.optionalSkip) ? (
                  <a
                    href={stages.length > 1 ? `#${stages[1].id}` : "#n5-next-units"}
                    className="inline-flex min-h-11 items-center font-semibold text-accent hover:underline"
                  >
                    {locale === "id"
                      ? "Sudah bisa kana? Lewati Stage 0"
                      : "Already know kana? Skip Stage 0"}
                  </a>
                ) : null}
              </div>

              {stages.map((stage) => {
                const stageUnitIds = new Set([
                  ...stage.unitIds,
                  stage.reviewUnitId,
                ]);
                const stageItems = unitsSummary.items.filter((item) =>
                  stageUnitIds.has(item.unit.id),
                );
                return (
                  <div
                    key={stage.id}
                    id={stage.id}
                    className="space-y-3 border-t border-border pt-5 first:border-t-0 first:pt-0"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-accent">
                          Stage {stage.order} · {stage.level}
                          {stage.defaultRomaji
                            ? " · Romaji ON"
                            : " · Romaji OFF"}
                        </p>
                        <h4 className="text-lg font-semibold text-ink">
                          <BilingualCopy content={stage.title} locale={locale} />
                        </h4>
                        <p className="max-w-2xl text-xs leading-relaxed text-ink-secondary">
                          <BilingualCopy
                            content={stage.description}
                            locale={locale}
                          />
                        </p>
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                      {stageItems.map((item) => {
                        const { unit } = item;
                        const isReview = unit.unitKind === "review";
                        return (
                          <div
                            key={unit.id}
                            className="flex h-full flex-col justify-between rounded-lg bg-elevated/45 p-4"
                          >
                            <div className="space-y-2">
                              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                <span className="font-semibold text-accent">
                                  {isReview
                                    ? "Review Unit"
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
                                ) : (
                                  <span className="tabular-nums text-ink-muted">
                                    ~{unit.estimatedMinutes}{" "}
                                    {messages.unit.minutesLabel}
                                  </span>
                                )}
                              </div>
                              <h5 className="text-base font-semibold tracking-tight text-ink">
                                <BilingualCopy
                                  content={unit.title}
                                  locale={locale}
                                />
                              </h5>
                              {unit.canDo ? (
                                <p className="text-xs leading-relaxed text-ink-secondary">
                                  <BilingualCopy
                                    content={unit.canDo}
                                    locale={locale}
                                  />
                                </p>
                              ) : null}
                            </div>
                            <div className="mt-4 pt-2">
                              <Link
                                href={`/${locale}/learn/${unit.slug}`}
                                className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg bg-accent px-3.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
                              >
                                {t.unitOpenCta}
                                <ArrowRight
                                  className="h-4 w-4"
                                  aria-hidden="true"
                                />
                              </Link>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {(() => {
                const stagedIds = new Set(
                  stages.flatMap((stage) => [
                    ...stage.unitIds,
                    stage.reviewUnitId,
                  ]),
                );
                const ungroupedItems = unitsSummary.items.filter(
                  (item) => !stagedIds.has(item.unit.id),
                );
                if (ungroupedItems.length === 0) return null;
                return (
                  <div
                    id="n5-next-units"
                    className="space-y-3 border-t border-border pt-5"
                  >
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-ink-muted">
                        {locale === "id"
                          ? "Unit Lanjutan N5 · Romaji OFF default"
                          : "Continuing N5 Units · Romaji OFF by default"}
                      </p>
                      <h4 className="text-lg font-semibold text-ink">
                        {locale === "id"
                          ? "Materi Tata Bahasa & Kosakata N5"
                          : "N5 Grammar & Vocabulary Units"}
                      </h4>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-3">
                      {ungroupedItems.map((item) => {
                        const { unit } = item;
                        const isInProgress =
                          !item.isCompleted &&
                          (item.completedItems > 0 || item.miniCheckAttempts > 0);
                        return (
                          <div
                            key={unit.id}
                            className="flex h-full flex-col justify-between rounded-lg bg-elevated/45 p-4"
                          >
                            <div className="space-y-2">
                              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                <span className="font-semibold text-accent">
                                  {messages.unit.orderLabel}{" "}
                                  {String(unit.order).padStart(2, "0")}
                                </span>
                                {item.isCompleted ? (
                                  <span className="inline-flex items-center gap-1 font-semibold text-success">
                                    <CheckCircle2
                                      className="h-3.5 w-3.5"
                                      aria-hidden="true"
                                    />
                                    {t.unitCompletedBadge}
                                  </span>
                                ) : isInProgress ? (
                                  <span className="font-semibold text-warning">
                                    {t.unitInProgressBadge}
                                  </span>
                                ) : (
                                  <span className="tabular-nums text-ink-muted">
                                    ~{unit.estimatedMinutes}{" "}
                                    {messages.unit.minutesLabel}
                                  </span>
                                )}
                              </div>
                              <h5 className="text-base font-semibold tracking-tight text-ink">
                                <BilingualCopy
                                  content={unit.title}
                                  locale={locale}
                                />
                              </h5>
                            </div>
                            <div className="mt-4 pt-2">
                              <Link
                                href={`/${locale}/learn/${unit.slug}`}
                                className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg bg-accent px-3.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
                              >
                                {t.unitOpenCta}
                                <ArrowRight
                                  className="h-4 w-4"
                                  aria-hidden="true"
                                />
                              </Link>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-3">
            {unitsSummary.items.map((item) => {
              const { unit } = item;
              const isInProgress =
                !item.isCompleted &&
                (item.completedItems > 0 || item.miniCheckAttempts > 0);
              return (
                <div
                  key={unit.id}
                  className="flex h-full flex-col justify-between rounded-lg bg-elevated/45 p-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-accent">
                        {messages.unit.orderLabel}{" "}
                        {String(unit.order).padStart(2, "0")}
                      </span>
                      {item.isCompleted ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-success">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          {t.unitCompletedBadge}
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
                    <h4 className="text-base font-semibold tracking-tight text-ink">
                      <BilingualCopy content={unit.title} locale={locale} />
                    </h4>
                    <div className="space-y-1">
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
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-elevated">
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
                  <div className="mt-4 pt-2">
                    <Link
                      href={`/${locale}/learn/${unit.slug}`}
                      className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg bg-accent px-3.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
                    >
                      {t.unitOpenCta}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              );
            })}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
            <span className="mr-1 text-xs font-semibold text-ink-muted">
              {t.stage2RefLabel}:
            </span>
            {quickRefs.map((ref) => (
              <Link
                key={ref.href}
                href={ref.href}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-canvas px-3 text-xs font-semibold text-ink-secondary transition-colors hover:border-border-strong hover:text-ink"
              >
                <span>{ref.label}</span>
                <span className="tabular-nums text-ink-muted">{ref.count}</span>
              </Link>
            ))}
          </div>
        </article>

        <article className="rounded-xl border border-border bg-surface p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <p className="text-xs font-medium text-ink-muted">
                {t.stageLabel} 3
              </p>
              <h3 className="text-xl font-semibold tracking-tight text-ink">
                {t.stage3Title}
              </h3>
              <p className="max-w-xl text-sm leading-relaxed text-ink-secondary">
                {t.stage3Desc}
              </p>
              <p className="tabular-nums text-xs text-ink-muted">
                {examPackageCount} {t.examsAvailableLabel} ·{" "}
                {snapshot.examAttempts.length} {t.attemptsLoggedLabel}
              </p>
            </div>
            <Link
              href={`/${locale}/exams`}
              className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg border border-border-strong bg-canvas px-4 text-sm font-semibold text-ink transition-colors hover:bg-elevated"
            >
              <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
              {t.stage3Cta}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </article>
      </section>
    </div>
  );
}
