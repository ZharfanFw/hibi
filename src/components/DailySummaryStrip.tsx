"use client";

import Link from "next/link";
import { useMemo } from "react";
import { ArrowRight, Award, CheckCircle2, Flame } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import type { ProgressSnapshot } from "@/lib/storage";
import {
  evaluateStreak,
  getBadgeStatuses,
  getDailyGoalProgress,
} from "@/lib/streak";

interface DailySummaryStripProps {
  locale: Locale;
  snapshot: ProgressSnapshot;
  now: Date;
  timezone: string;
}

export function DailySummaryStrip({
  locale,
  snapshot,
  now,
  timezone,
}: DailySummaryStripProps) {
  const messages = getMessages(locale);
  const t = messages.dashboard;
  const progressT = messages.progress;

  const evaluatedStreak = useMemo(
    () => evaluateStreak(snapshot.streak, now, timezone),
    [now, snapshot.streak, timezone],
  );
  const goalProgress = useMemo(
    () =>
      getDailyGoalProgress(
        snapshot.dailyActivity,
        snapshot.preferences.dailyGoal,
        now,
        timezone,
      ),
    [now, snapshot.dailyActivity, snapshot.preferences.dailyGoal, timezone],
  );
  const badgeStatuses = useMemo(
    () => getBadgeStatuses(snapshot),
    [snapshot],
  );
  const unlockedCount = useMemo(
    () => badgeStatuses.filter((badge) => badge.unlocked).length,
    [badgeStatuses],
  );

  const goal = snapshot.preferences.dailyGoal;
  const goalUnit =
    goal.kind === "minutes"
      ? progressT.dailyGoalMinutesUnit
      : progressT.dailyGoalCardsUnit;
  const currentLabel =
    Math.abs(goalProgress.current - Math.round(goalProgress.current)) < 0.005
      ? String(Math.round(goalProgress.current))
      : goalProgress.current.toFixed(1);

  const ringRadius = 15;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringRatio = Math.max(0, Math.min(1, goalProgress.ratio));
  const ringOffset = ringCircumference * (1 - ringRatio);

  return (
    <section
      aria-label={t.dailySummaryLabel}
      className="rounded-xl border border-border bg-surface p-4 sm:p-5"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-border/70 lg:flex-1">
          <div className="flex items-center gap-3 sm:pr-5">
            <span
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent"
              aria-hidden="true"
            >
              <Flame className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <dt className="text-xs font-medium text-ink-muted">
                {t.streakLabel}
              </dt>
              <dd className="tabular-nums text-lg font-bold leading-tight text-ink">
                {evaluatedStreak.current}{" "}
                <span className="text-xs font-medium text-ink-secondary">
                  {progressT.streakDaysUnit}
                </span>
              </dd>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:px-5">
            <div
              className="relative h-10 w-10 shrink-0"
              role="img"
              aria-label={
                goalProgress.isMet
                  ? `${progressT.dailyGoalProgressLabel}: ${currentLabel}/${goalProgress.target} ${goalUnit} — ${progressT.dailyGoalMet}`
                  : `${progressT.dailyGoalProgressLabel}: ${currentLabel}/${goalProgress.target} ${goalUnit}`
              }
            >
              <svg viewBox="0 0 40 40" className="h-10 w-10 -rotate-90">
                <circle
                  cx="20"
                  cy="20"
                  r={ringRadius}
                  fill="none"
                  strokeWidth="4"
                  className="stroke-elevated"
                />
                <circle
                  cx="20"
                  cy="20"
                  r={ringRadius}
                  fill="none"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className={
                    goalProgress.isMet ? "stroke-success" : "stroke-accent"
                  }
                />
              </svg>
              {goalProgress.isMet ? (
                <CheckCircle2
                  className="absolute inset-0 m-auto h-4 w-4 text-success"
                  aria-hidden="true"
                />
              ) : (
                <span className="tabular-nums absolute inset-0 flex items-center justify-center text-[10px] font-bold text-ink">
                  {Math.round(ringRatio * 100)}%
                </span>
              )}
            </div>
            <div className="min-w-0">
              <dt className="text-xs font-medium text-ink-muted">
                {t.goalLabel}
              </dt>
              <dd className="tabular-nums text-sm font-bold leading-tight text-ink">
                {currentLabel}/{goalProgress.target}{" "}
                <span className="text-xs font-medium text-ink-secondary">
                  {goalUnit}
                </span>
              </dd>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:pl-5">
            <span
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-elevated text-accent"
              aria-hidden="true"
            >
              <Award className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <dt className="text-xs font-medium text-ink-muted">
                {t.badgesLabel}
              </dt>
              <dd className="tabular-nums text-lg font-bold leading-tight text-ink">
                {unlockedCount}
                <span className="text-xs font-medium text-ink-muted">
                  /{badgeStatuses.length}
                </span>
              </dd>
            </div>
          </div>
        </dl>

        <Link
          href={`/${locale}/progress`}
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-border-strong bg-canvas px-4 text-sm font-semibold text-ink transition-colors hover:bg-elevated lg:justify-start"
        >
          <span>{t.dailySummaryProgressLink}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
