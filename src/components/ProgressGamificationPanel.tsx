"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Award,
  CheckCircle2,
  ChevronDown,
  Flame,
  Snowflake,
  Target,
} from "lucide-react";
import type { Locale } from "@/lib/i18n";
import {
  DAILY_GOAL_OPTIONS,
  DEFAULT_FREEZE_TOKENS_PER_WEEK,
  type DailyGoalOption,
} from "@/lib/storage";
import { getMessages } from "@/lib/messages";
import {
  evaluateStreak,
  getBadgeStatuses,
  getDailyGoalProgress,
  getLocalTimezone,
} from "@/lib/streak";
import { useAppPreferences } from "./AppPreferencesProvider";

interface ProgressGamificationPanelProps {
  locale: Locale;
}

function parseDailyGoalValue(value: string): DailyGoalOption | null {
  return (
    DAILY_GOAL_OPTIONS.find(
      (option) => `${option.kind}:${option.target}` === value,
    ) ?? null
  );
}

function formatUnlockedDate(iso: string, locale: Locale): string | null {
  const timestamp = Date.parse(iso);
  if (Number.isNaN(timestamp)) return null;
  return new Intl.DateTimeFormat(locale === "en" ? "en-US" : "id-ID", {
    dateStyle: "medium",
  }).format(new Date(timestamp));
}

export function ProgressGamificationPanel({
  locale,
}: ProgressGamificationPanelProps) {
  const messages = getMessages(locale);
  const t = messages.progress;
  const { snapshot, setDailyGoal } = useAppPreferences();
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

  const evaluatedStreak = useMemo(
    () =>
      now
        ? evaluateStreak(snapshot.streak, now, timezone)
        : null,
    [now, snapshot.streak, timezone],
  );
  const goalProgress = useMemo(
    () =>
      now
        ? getDailyGoalProgress(
            snapshot.dailyActivity,
            snapshot.preferences.dailyGoal,
            now,
            timezone,
          )
        : null,
    [now, snapshot.dailyActivity, snapshot.preferences.dailyGoal, timezone],
  );
  const unlockedBadges = useMemo(
    () => getBadgeStatuses(snapshot).filter((badge) => badge.unlocked),
    [snapshot],
  );

  if (!now || !evaluatedStreak || !goalProgress) {
    return (
      <section
        className="rounded-xl border border-border bg-surface p-5 sm:p-6"
        aria-busy="true"
      >
        <div className="h-5 w-44 rounded bg-elevated" />
        <div className="mt-4 h-28 w-full rounded-lg bg-elevated" />
      </section>
    );
  }

  const goal = snapshot.preferences.dailyGoal;
  const goalUnit =
    goal.kind === "minutes" ? t.dailyGoalMinutesUnit : t.dailyGoalCardsUnit;
  const ringRadius = 32;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringRatio = Math.max(0, Math.min(1, goalProgress.ratio));
  const ringOffset = ringCircumference * (1 - ringRatio);
  const currentLabel =
    Math.abs(goalProgress.current - Math.round(goalProgress.current)) < 0.005
      ? String(Math.round(goalProgress.current))
      : goalProgress.current.toFixed(1);

  return (
    <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
      <div className="grid gap-0 divide-y divide-border/70 lg:grid-cols-3 lg:divide-x lg:divide-y-0">
        <div className="space-y-4 pb-6 lg:pr-6 lg:pb-0">
          <h2 className="flex items-center gap-2 text-base font-bold text-ink">
            <Flame className="h-4 w-4 text-accent" aria-hidden="true" />
            {t.streakTitle}
          </h2>
          <div className="flex flex-wrap items-end gap-5">
            <div>
              <p className="text-xs font-medium text-ink-muted">
                {t.streakCurrentLabel}
              </p>
              <p className="tabular-nums mt-1 text-3xl font-bold text-ink">
                {evaluatedStreak.current}
                <span className="ml-1 text-sm font-medium text-ink-secondary">
                  {t.streakDaysUnit}
                </span>
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-ink-muted">
                {t.streakLongestLabel}
              </p>
              <p className="tabular-nums mt-1 text-xl font-bold text-ink-secondary">
                {evaluatedStreak.longest}
              </p>
            </div>
          </div>
          <div className="rounded-lg bg-elevated/45 px-3.5 py-3">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-ink">
              <Snowflake className="h-4 w-4 text-accent" aria-hidden="true" />
              {t.streakFreezeLabel}:{" "}
              <span className="tabular-nums">
                {evaluatedStreak.state.freezeTokensRemaining}/
                {DEFAULT_FREEZE_TOKENS_PER_WEEK}
              </span>
            </p>
            <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
              {t.streakFreezeHint}
            </p>
          </div>
        </div>

        <div className="space-y-4 py-6 lg:px-6 lg:py-0">
          <h2 className="flex items-center gap-2 text-base font-bold text-ink">
            <Target className="h-4 w-4 text-accent" aria-hidden="true" />
            {t.dailyGoalTitle}
          </h2>
          <div className="flex items-center gap-4">
            <div
              className="relative h-24 w-24 shrink-0"
              role="img"
              aria-label={`${t.dailyGoalProgressLabel}: ${currentLabel}/${goalProgress.target} ${goalUnit}`}
            >
              <svg viewBox="0 0 80 80" className="h-24 w-24 -rotate-90">
                <circle
                  cx="40"
                  cy="40"
                  r={ringRadius}
                  fill="none"
                  strokeWidth="7"
                  className="stroke-elevated"
                />
                <circle
                  cx="40"
                  cy="40"
                  r={ringRadius}
                  fill="none"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className={
                    goalProgress.isMet ? "stroke-success" : "stroke-accent"
                  }
                />
              </svg>
              <span className="tabular-nums absolute inset-0 flex flex-col items-center justify-center text-sm font-bold text-ink">
                {currentLabel}
                <span className="text-[10px] font-medium text-ink-muted">
                  /{goalProgress.target}
                </span>
              </span>
            </div>
            <div className="min-w-0 space-y-1.5">
              <p className="text-sm font-semibold text-ink">
                {currentLabel} / {goalProgress.target} {goalUnit}
              </p>
              {goalProgress.isMet ? (
                <p className="inline-flex items-center gap-1 text-xs font-semibold text-success">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.dailyGoalMet}
                </p>
              ) : null}
            </div>
          </div>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-ink-muted">
              {t.dailyGoalSelectLabel}
            </span>
            <div className="relative">
              <select
                value={`${goal.kind}:${goal.target}`}
                onChange={(event) => {
                  const nextGoal = parseDailyGoalValue(event.target.value);
                  if (nextGoal) setDailyGoal(nextGoal);
                }}
                aria-label={t.dailyGoalSelectLabel}
                className="min-h-11 w-full appearance-none rounded-lg border border-border-strong bg-canvas pl-3 pr-9 text-sm font-medium text-ink focus:border-accent focus:outline-none"
              >
                {DAILY_GOAL_OPTIONS.map((option) => {
                  const unit =
                    option.kind === "minutes"
                      ? t.dailyGoalMinutesUnit
                      : t.dailyGoalCardsUnit;
                  return (
                    <option
                      key={`${option.kind}:${option.target}`}
                      value={`${option.kind}:${option.target}`}
                    >
                      {option.target} {unit}
                    </option>
                  );
                })}
              </select>
              <ChevronDown
                className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
            </div>
          </label>
        </div>

        <div className="space-y-4 pt-6 lg:pl-6 lg:pt-0">
          <h2 className="flex items-center gap-2 text-base font-bold text-ink">
            <Award className="h-4 w-4 text-accent" aria-hidden="true" />
            {t.badgesTitle}
          </h2>
          {unlockedBadges.length === 0 ? (
            <p className="rounded-lg bg-elevated/45 px-3.5 py-3 text-xs leading-relaxed text-ink-secondary">
              {t.badgesEmpty}
            </p>
          ) : (
            <ul className="space-y-2">
              {unlockedBadges.map((badge) => (
                <li
                  key={badge.badgeId}
                  className="flex items-center gap-2.5 rounded-lg bg-accent-soft/55 px-3 py-2"
                >
                  <Award
                    className="h-4 w-4 shrink-0 text-accent"
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">
                      {badge.title[locale]}
                    </p>
                    {badge.unlockedAt
                      ? (() => {
                          const formatted = formatUnlockedDate(
                            badge.unlockedAt,
                            locale,
                          );
                          return formatted ? (
                            <p className="tabular-nums text-[11px] text-ink-muted">
                              {formatted}
                            </p>
                          ) : null;
                        })()
                      : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
