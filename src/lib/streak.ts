import { ALL_KANA, HIRAGANA_LIST, KATAKANA_LIST } from "@/data/kana";
import { CONTENT_BUNDLE } from "@/data/bundle";
import { resolveCanonicalUnitId } from "@/lib/content/legacy-migration";
import type { LearningStage, LearningUnit } from "@/lib/content/schema";
import type { BilingualText } from "./i18n";
import {
  DEFAULT_FREEZE_TOKENS_PER_WEEK,
  createDefaultStreakState,
  type BadgeUnlock,
  type DailyActivityEntry,
  type DailyGoalOption,
  type ProgressSnapshot,
  type StreakState,
} from "./storage";

export { createDefaultStreakState };

export interface DailyGoalProgress {
  current: number;
  target: number;
  ratio: number;
  isMet: boolean;
}

export interface StreakEvaluation {
  state: StreakState;
  current: number;
  longest: number;
  todayActive: boolean;
}

export interface DailyActivityEvent {
  actions?: number;
  minutesEstimate?: number;
  cardsReviewed?: number;
}

function toDate(now: Date | string | number): Date {
  if (now instanceof Date) return new Date(now.getTime());
  return new Date(now);
}

function resolveTimezone(timezone?: string): string {
  const candidate = timezone?.trim();
  if (!candidate) return "UTC";
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: candidate }).format(new Date(0));
    return candidate;
  } catch {
    return "UTC";
  }
}

export function getLocalTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

export function getLocalDateKey(
  now: Date | string | number,
  timezone = "UTC",
): string {
  const date = toDate(now);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: resolveTimezone(timezone),
    calendar: "gregory",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = parts.find((part) => part.type === "year")?.value ?? "1970";
  const month = parts.find((part) => part.type === "month")?.value ?? "01";
  const day = parts.find((part) => part.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

function parseDateKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(year, (month ?? 1) - 1, day ?? 1));
}

function formatDateKey(date: Date): string {
  return [
    date.getUTCFullYear().toString().padStart(4, "0"),
    (date.getUTCMonth() + 1).toString().padStart(2, "0"),
    date.getUTCDate().toString().padStart(2, "0"),
  ].join("-");
}

export function addDaysToDateKey(dateKey: string, days: number): string {
  const date = parseDateKey(dateKey);
  date.setUTCDate(date.getUTCDate() + days);
  return formatDateKey(date);
}

export function diffDateKeys(laterDateKey: string, earlierDateKey: string): number {
  const later = parseDateKey(laterDateKey).getTime();
  const earlier = parseDateKey(earlierDateKey).getTime();
  return Math.round((later - earlier) / 86_400_000);
}

export function getIsoWeekKeyFromDateKey(dateKey: string): string {
  const date = parseDateKey(dateKey);
  const dayNumber = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNumber);
  const isoYear = date.getUTCFullYear();
  const yearStart = new Date(Date.UTC(isoYear, 0, 1));
  const weekNumber = Math.ceil(
    ((date.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7,
  );
  return `${isoYear}-W${String(weekNumber).padStart(2, "0")}`;
}

export function getIsoWeekKey(
  now: Date | string | number,
  timezone = "UTC",
): string {
  return getIsoWeekKeyFromDateKey(getLocalDateKey(now, timezone));
}

function sortUniqueDates(dates: readonly string[]): string[] {
  return Array.from(new Set(dates)).sort();
}

function dateRangeExclusive(startKey: string, endKey: string): string[] {
  const dates: string[] = [];
  let cursor = addDaysToDateKey(startKey, 1);
  while (cursor < endKey) {
    dates.push(cursor);
    cursor = addDaysToDateKey(cursor, 1);
  }
  return dates;
}

function dateRangeInclusive(startKey: string, endKey: string): string[] {
  const dates: string[] = [];
  let cursor = startKey;
  while (cursor <= endKey) {
    dates.push(cursor);
    cursor = addDaysToDateKey(cursor, 1);
  }
  return dates;
}

export function replenishStreakFreeze(
  state: StreakState,
  now: Date | string | number = new Date(),
  timezone = state.timezone,
  weeklyTokens = DEFAULT_FREEZE_TOKENS_PER_WEEK,
): StreakState {
  const tz = resolveTimezone(timezone || state.timezone);
  const currentWeek = getIsoWeekKey(now, tz);
  if (state.lastFreezeReplenishedWeek !== currentWeek) {
    return {
      ...state,
      timezone: tz,
      freezeTokensRemaining: weeklyTokens,
      lastFreezeReplenishedWeek: currentWeek,
    };
  }
  return {
    ...state,
    timezone: tz,
  };
}

function latestDateOnOrBefore(dates: Set<string>, ceiling: string): string | null {
  let latest: string | null = null;
  for (const date of dates) {
    if (date <= ceiling && (latest === null || date > latest)) {
      latest = date;
    }
  }
  return latest;
}

function latestDateBefore(dates: Set<string>, ceiling: string): string | null {
  let latest: string | null = null;
  for (const date of dates) {
    if (date < ceiling && (latest === null || date > latest)) {
      latest = date;
    }
  }
  return latest;
}

/**
 * Replenishes the weekly freeze allowance and spends available tokens to
 * bridge any missed-day gap leading into today (or yesterday when today has no
 * activity yet).
 */
export function reconcileStreakState(
  state: StreakState,
  now: Date | string | number = new Date(),
  timezone = state.timezone,
  weeklyTokens = DEFAULT_FREEZE_TOKENS_PER_WEEK,
): StreakState {
  let next = replenishStreakFreeze(state, now, timezone, weeklyTokens);
  const tz = next.timezone;
  const today = getLocalDateKey(now, tz);
  const yesterday = addDaysToDateKey(today, -1);
  const activeSet = new Set(next.activeDates);
  const daySet = new Set([...next.activeDates, ...next.frozenDates]);
  const anchor = activeSet.has(today) ? today : yesterday;

  const closedDates: string[] = [];
  let tokens = next.freezeTokensRemaining;

  if (daySet.has(anchor)) {
    const previous = latestDateBefore(daySet, anchor);
    if (previous) {
      const missingCount = diffDateKeys(anchor, previous) - 1;
      if (missingCount > 0 && missingCount <= tokens) {
        closedDates.push(...dateRangeExclusive(previous, anchor));
        tokens -= missingCount;
      }
    }
  } else {
    const previous = latestDateOnOrBefore(daySet, anchor);
    if (previous) {
      const missingCount = diffDateKeys(anchor, previous);
      if (missingCount > 0 && missingCount <= tokens) {
        closedDates.push(
          ...dateRangeInclusive(addDaysToDateKey(previous, 1), anchor),
        );
        tokens -= missingCount;
      }
    }
  }

  if (closedDates.length > 0) {
    next = {
      ...next,
      frozenDates: sortUniqueDates([...next.frozenDates, ...closedDates]),
      freezeTokensRemaining: tokens,
    };
  }

  return next;
}

export function recordStreakActivity(
  state: StreakState,
  now: Date | string | number = new Date(),
  timezone = state.timezone,
  weeklyTokens = DEFAULT_FREEZE_TOKENS_PER_WEEK,
): StreakState {
  const tz = resolveTimezone(timezone || state.timezone);
  const today = getLocalDateKey(now, tz);
  const replenished = replenishStreakFreeze(state, now, tz, weeklyTokens);
  const activeDates = sortUniqueDates([...replenished.activeDates, today]);
  const frozenDates = replenished.frozenDates.filter((date) => date !== today);
  const withToday: StreakState = {
    ...replenished,
    activeDates,
    frozenDates,
  };
  return reconcileStreakState(withToday, now, tz, weeklyTokens);
}

export const addStreakActivity = recordStreakActivity;

export function computeLongestStreak(state: StreakState): number {
  const days = sortUniqueDates([...state.activeDates, ...state.frozenDates]);
  let longest = 0;
  let run = 0;
  let previous: string | null = null;
  for (const date of days) {
    if (previous !== null && diffDateKeys(date, previous) === 1) {
      run += 1;
    } else {
      run = 1;
    }
    longest = Math.max(longest, run);
    previous = date;
  }
  return longest;
}

export function evaluateStreak(
  state: StreakState,
  now: Date | string | number = new Date(),
  timezone = state.timezone,
  weeklyTokens = DEFAULT_FREEZE_TOKENS_PER_WEEK,
): StreakEvaluation {
  const nextState = reconcileStreakState(state, now, timezone, weeklyTokens);
  const tz = nextState.timezone;
  const today = getLocalDateKey(now, tz);
  const yesterday = addDaysToDateKey(today, -1);
  const activeSet = new Set(nextState.activeDates);
  const daySet = new Set([
    ...nextState.activeDates,
    ...nextState.frozenDates,
  ]);

  let anchor: string | null = null;
  if (activeSet.has(today)) {
    anchor = today;
  } else if (daySet.has(yesterday)) {
    anchor = yesterday;
  }

  let current = 0;
  if (anchor) {
    let cursor = anchor;
    while (daySet.has(cursor)) {
      current += 1;
      cursor = addDaysToDateKey(cursor, -1);
    }
  }

  return {
    state: nextState,
    current,
    longest: computeLongestStreak(nextState),
    todayActive: activeSet.has(today),
  };
}

export function computeCurrentStreak(
  state: StreakState,
  now: Date | string | number = new Date(),
  timezone = state.timezone,
): number {
  return evaluateStreak(state, now, timezone).current;
}

export function getStreakStats(
  state: StreakState,
  now: Date | string | number = new Date(),
  timezone = state.timezone,
) {
  const evaluated = evaluateStreak(state, now, timezone);
  return {
    current: evaluated.current,
    longest: evaluated.longest,
    freezeTokensRemaining: evaluated.state.freezeTokensRemaining,
    todayActive: evaluated.todayActive,
  };
}

export function getDailyGoalProgress(
  dailyActivity: Record<string, DailyActivityEntry>,
  goal: DailyGoalOption,
  now: Date | string | number = new Date(),
  timezone = "UTC",
): DailyGoalProgress {
  const dateKey = getLocalDateKey(now, timezone);
  const entry = dailyActivity[dateKey];
  const current =
    goal.kind === "minutes"
      ? (entry?.minutesEstimate ?? 0)
      : (entry?.cardsReviewed ?? 0);
  const target = goal.target;
  const ratio = target > 0 ? Math.min(1, current / target) : 0;
  return {
    current,
    target,
    ratio,
    isMet: current >= target,
  };
}

export const computeDailyGoalProgress = getDailyGoalProgress;

const STAGE_MILESTONE_BADGES = [
  {
    id: "stage-n4-s1",
    stageId: "n4-s1",
    title: { id: "JLPT N4 Stage 1", en: "JLPT N4 Stage 1" },
  },
] as const;

export const BADGE_RULES = [
  {
    id: "hiragana-complete",
    category: "kana",
    title: { id: "Hiragana Dasar", en: "Basic Hiragana" },
    evaluate: ({ snapshot }: BadgeEvaluationContext) =>
      HIRAGANA_LIST.filter((kana) => kana.category === "basic").every(
        (kana) => snapshot.learningStates[kana.id] === "mastered",
      ),
  },
  {
    id: "katakana-complete",
    category: "kana",
    title: { id: "Katakana Dasar", en: "Basic Katakana" },
    evaluate: ({ snapshot }: BadgeEvaluationContext) =>
      KATAKANA_LIST.filter((kana) => kana.category === "basic").every(
        (kana) => snapshot.learningStates[kana.id] === "mastered",
      ),
  },
  {
    id: "kana-complete",
    category: "kana",
    title: { id: "Seluruh Kana", en: "All Kana" },
    evaluate: ({ snapshot }: BadgeEvaluationContext) =>
      ALL_KANA.every(
        (kana) => snapshot.learningStates[kana.id] === "mastered",
      ),
  },
  ...Array.from({ length: 12 }, (_, index) => {
    const unitNumber = index + 1;
    const padded = String(unitNumber).padStart(2, "0");
    return {
      id: `unit-n5-${padded}`,
      category: "unit" as const,
      title: {
        id: `Unit N5 ${padded}`,
        en: `N5 Unit ${padded}`,
      },
      evaluate: ({ snapshot, units }: BadgeEvaluationContext) =>
        isUnitCompleted(snapshot, unitNumber, units),
    };
  }),
  ...STAGE_MILESTONE_BADGES.map((milestone) => ({
    id: milestone.id,
    category: "stage" as const,
    title: milestone.title,
    evaluate: ({ snapshot, stages, units }: BadgeEvaluationContext) =>
      isStageCompleted(snapshot, milestone.stageId, stages, units),
  })),
  {
    id: "streak-7",
    category: "streak",
    title: { id: "Streak 7 Hari", en: "7-Day Streak" },
    evaluate: ({ currentStreak }: BadgeEvaluationContext) =>
      currentStreak >= 7,
  },
  {
    id: "streak-30",
    category: "streak",
    title: { id: "Streak 30 Hari", en: "30-Day Streak" },
    evaluate: ({ currentStreak }: BadgeEvaluationContext) =>
      currentStreak >= 30,
  },
] as const satisfies readonly BadgeRule[];

export interface BadgeRule {
  id: string;
  category: "kana" | "unit" | "stage" | "streak";
  title: BilingualText;
  evaluate: (context: BadgeEvaluationContext) => boolean;
}

export interface BadgeEvaluationContext {
  snapshot: ProgressSnapshot;
  currentStreak: number;
  longestStreak: number;
  units?: readonly LearningUnit[];
  stages?: readonly LearningStage[];
}

const LEGACY_UNIT_ID_PATTERNS = [
  /(?:^|[-_])n5[-_]u0?(\d{1,2})(?:$|[-_])/,
  /^unit-n5-0?(\d{1,2})(?:$|[-_])/,
  /^n5-0?(\d{1,2})(?:$|[-_])/,
];

function getLegacyUnitNumber(unitId: string): number | null {
  const normalized = unitId.toLowerCase().trim();
  const match = LEGACY_UNIT_ID_PATTERNS.map((pattern) =>
    pattern.exec(normalized),
  ).find(Boolean);
  if (!match || !match[1]) return null;
  const unitNumber = Number(match[1]);
  return Number.isInteger(unitNumber) ? unitNumber : null;
}

/**
 * Resolves unit completion against unit metadata (`units` list) first so that
 * canonical `n5-s0..s6` unit IDs and `Review Unit` entries evaluate properly,
 * while preserving fallback matching for legacy/synthetic `n5-uNN` IDs.
 */
function isUnitCompleted(
  snapshot: ProgressSnapshot,
  unitNumber: number,
  units: readonly LearningUnit[] = CONTENT_BUNDLE.units,
): boolean {
  const metadataById = new Map<string, LearningUnit>();
  for (const unit of units) {
    metadataById.set(unit.id, unit);
    metadataById.set(resolveCanonicalUnitId(unit.id), unit);
  }

  return Object.entries(snapshot.unitProgress).some(([key, entry]) => {
    if (!entry.completedAt) return false;
    const rawId = entry.unitId || key;
    const canonicalId = resolveCanonicalUnitId(rawId);
    const meta = metadataById.get(rawId) ?? metadataById.get(canonicalId);
    if (meta) {
      return meta.level === "N5" && meta.order === unitNumber;
    }
    return getLegacyUnitNumber(rawId) === unitNumber;
  });
}

/**
 * Evaluates whether every study and review unit belonging to `stageId` has a
 * recorded `completedAt` timestamp. Safely returns `false` when `stageId` is
 * not present in `stages`.
 */
export function isStageCompleted(
  snapshot: ProgressSnapshot,
  stageId: string,
  stages: readonly LearningStage[] = CONTENT_BUNDLE.stages ?? [],
  units: readonly LearningUnit[] = CONTENT_BUNDLE.units,
): boolean {
  const stage = stages.find((item) => item.id === stageId);
  if (!stage) return false;

  const requiredUnitIds = Array.from(
    new Set([
      ...stage.unitIds,
      ...(stage.reviewUnitId ? [stage.reviewUnitId] : []),
      ...units.filter((unit) => unit.stageId === stageId).map((unit) => unit.id),
    ]),
  );
  if (requiredUnitIds.length === 0) return false;

  const completedUnitIds = new Set<string>();
  for (const [key, entry] of Object.entries(snapshot.unitProgress)) {
    if (!entry.completedAt) continue;
    const rawId = entry.unitId || key;
    completedUnitIds.add(rawId);
    completedUnitIds.add(resolveCanonicalUnitId(rawId));
  }

  return requiredUnitIds.every(
    (unitId) =>
      completedUnitIds.has(unitId) ||
      completedUnitIds.has(resolveCanonicalUnitId(unitId)),
  );
}

export function evaluateBadges(
  snapshot: ProgressSnapshot,
  now: Date | string | number = new Date(),
  timezone = snapshot.streak.timezone,
  units?: readonly LearningUnit[],
  stages?: readonly LearningStage[],
): ProgressSnapshot {
  const tz = resolveTimezone(timezone || snapshot.streak.timezone);
  const evaluated = evaluateStreak(snapshot.streak, now, tz);
  const context: BadgeEvaluationContext = {
    snapshot,
    currentStreak: evaluated.current,
    longestStreak: evaluated.longest,
    ...(units ? { units } : {}),
    ...(stages ? { stages } : {}),
  };
  const unlockedAt = toDate(now).toISOString();
  const nextBadges: Record<string, BadgeUnlock> = { ...snapshot.badges };
  let badgesChanged = false;

  for (const rule of BADGE_RULES) {
    if (nextBadges[rule.id]) continue;
    if (rule.evaluate(context)) {
      nextBadges[rule.id] = { badgeId: rule.id, unlockedAt };
      badgesChanged = true;
    }
  }

  const previousStreak = snapshot.streak;
  const nextStreak = evaluated.state;
  const streakChanged =
    previousStreak.timezone !== nextStreak.timezone ||
    previousStreak.freezeTokensRemaining !==
      nextStreak.freezeTokensRemaining ||
    previousStreak.lastFreezeReplenishedWeek !==
      nextStreak.lastFreezeReplenishedWeek ||
    previousStreak.activeDates.length !== nextStreak.activeDates.length ||
    previousStreak.frozenDates.length !== nextStreak.frozenDates.length ||
    previousStreak.frozenDates.some(
      (date, index) => date !== nextStreak.frozenDates[index],
    );

  if (!badgesChanged && !streakChanged) {
    return snapshot;
  }
  return {
    ...snapshot,
    ...(badgesChanged ? { badges: nextBadges } : {}),
    ...(streakChanged ? { streak: nextStreak } : {}),
  };
}

export const applyBadgeUnlocks = evaluateBadges;

export interface BadgeStatus {
  badgeId: string;
  title: BilingualText;
  unlocked: boolean;
  unlockedAt?: string;
}

export function getBadgeStatuses(snapshot: ProgressSnapshot): BadgeStatus[] {
  return BADGE_RULES.map((rule) => {
    const unlock = snapshot.badges[rule.id];
    return {
      badgeId: rule.id,
      title: rule.title,
      unlocked: Boolean(unlock),
      ...(unlock ? { unlockedAt: unlock.unlockedAt } : {}),
    };
  });
}

export function applyMeaningfulActivity(
  snapshot: ProgressSnapshot,
  event: DailyActivityEvent = {},
  now: Date | string | number = new Date(),
  timezone = snapshot.streak.timezone,
): ProgressSnapshot {
  const tz = resolveTimezone(timezone || snapshot.streak.timezone);
  const dateKey = getLocalDateKey(now, tz);
  const previous = snapshot.dailyActivity[dateKey] ?? {
    actions: 0,
    minutesEstimate: 0,
    cardsReviewed: 0,
  };
  const minutesEstimate =
    Math.round(
      (previous.minutesEstimate + (event.minutesEstimate ?? 0)) * 100,
    ) / 100;
  const nextEntry: DailyActivityEntry = {
    actions: previous.actions + (event.actions ?? 1),
    minutesEstimate,
    cardsReviewed: previous.cardsReviewed + (event.cardsReviewed ?? 0),
  };
  const nextStreak = recordStreakActivity(snapshot.streak, now, tz);
  const withActivity: ProgressSnapshot = {
    ...snapshot,
    streak: nextStreak,
    dailyActivity: {
      ...snapshot.dailyActivity,
      [dateKey]: nextEntry,
    },
  };
  return evaluateBadges(withActivity, now, tz);
}

export const recordDailyActivity = applyMeaningfulActivity;
