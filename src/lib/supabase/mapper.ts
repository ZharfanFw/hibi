import { migrateLegacyProgressSnapshot } from "@/lib/content/legacy-migration";
import {
  DEFAULT_DAILY_GOAL,
  DEFAULT_FREEZE_TOKENS_PER_WEEK,
  STORAGE_SCHEMA_VERSION,
  createDefaultSnapshot,
  type DailyGoalOption,
  type LearningStatus,
  type ProgressSnapshot,
  type ThemePreference,
  type WrongAnswerSource,
} from "@/lib/storage";
import type { Locale } from "@/lib/i18n";

export interface UserProfileRow {
  user_id: string;
  locale: Locale;
  theme: ThemePreference;
  show_furigana: boolean;
  show_romaji: boolean;
  daily_goal_kind: "minutes" | "cards";
  daily_goal_target: number;
  timezone: string;
  onboarding_started_at: string | null;
  onboarding_last_route: string | null;
  updated_at: string;
}

export interface LearningStateRow {
  user_id: string;
  item_id: string;
  status: LearningStatus;
  updated_at: string;
}

export interface SrsCardRow {
  user_id: string;
  item_id: string;
  repetitions: number;
  interval_days: number;
  ease_factor: number;
  due_at: string;
  last_reviewed_at: string | null;
  lapses: number;
  updated_at: string;
}

export interface WrongAnswerRow {
  user_id: string;
  question_id: string;
  source: WrongAnswerSource;
  wrong_count: number;
  last_wrong_at: string;
  resolved: boolean;
  updated_at: string;
}

export interface ExamAttemptRow {
  attempt_id: string;
  user_id: string;
  package_id: string;
  exam_type: "jlpt" | "jft" | "ssw";
  mode: "practice" | "exam";
  without_listening: boolean;
  raw_correct: number;
  raw_total: number;
  estimated_score: number;
  scale_max: number;
  passed_estimate: boolean;
  completed_at: string;
}

export interface BookmarkRow {
  user_id: string;
  item_id: string;
  created_at: string;
}

export interface UnitProgressRow {
  user_id: string;
  unit_id: string;
  completed_item_ids: string[];
  mini_check_best_score: number | null;
  mini_check_attempts: number;
  completed_at: string | null;
  last_visited_at: string;
  updated_at: string;
}

export interface DailyActivityRow {
  user_id: string;
  activity_date: string;
  actions: number;
  minutes_estimate: number;
  cards_reviewed: number;
  freeze_used: boolean;
  updated_at: string;
}

export interface StreakStateRow {
  user_id: string;
  timezone: string;
  active_dates: string[];
  frozen_dates: string[];
  freeze_tokens_remaining: number;
  last_freeze_replenished_week: string;
  updated_at: string;
}

export interface BadgeUnlockRow {
  user_id: string;
  badge_id: string;
  unlocked_at: string;
}

export interface SupabaseProgressRows {
  userProfile: UserProfileRow | null;
  learningStates: LearningStateRow[];
  srsCards: SrsCardRow[];
  wrongAnswers: WrongAnswerRow[];
  examAttempts: ExamAttemptRow[];
  bookmarks: BookmarkRow[];
  unitProgress: UnitProgressRow[];
  dailyActivity: DailyActivityRow[];
  streakState: StreakStateRow | null;
  badgeUnlocks: BadgeUnlockRow[];
}

function toDailyGoal(
  kind: string | undefined,
  target: number | undefined,
): DailyGoalOption {
  if (kind === "cards" && (target === 10 || target === 20 || target === 30)) {
    return { kind: "cards", target };
  }
  if (kind === "minutes" && (target === 5 || target === 10 || target === 20)) {
    return { kind: "minutes", target };
  }
  return { ...DEFAULT_DAILY_GOAL };
}

export function snapshotToSupabaseRows(
  userId: string,
  snapshot: ProgressSnapshot,
  nowIso: string = new Date().toISOString(),
): SupabaseProgressRows {
  const frozenSet = new Set(snapshot.streak.frozenDates);

  const userProfile: UserProfileRow = {
    user_id: userId,
    locale: snapshot.preferences.locale,
    theme: snapshot.preferences.theme,
    show_furigana: snapshot.preferences.showFurigana,
    show_romaji: snapshot.preferences.showRomaji,
    daily_goal_kind: snapshot.preferences.dailyGoal.kind,
    daily_goal_target: snapshot.preferences.dailyGoal.target,
    timezone: snapshot.streak.timezone,
    onboarding_started_at: snapshot.onboarding.startedAt ?? null,
    onboarding_last_route: snapshot.onboarding.lastRoute ?? null,
    updated_at: nowIso,
  };

  const learningStates: LearningStateRow[] = Object.entries(
    snapshot.learningStates,
  ).map(([itemId, status]) => ({
    user_id: userId,
    item_id: itemId,
    status,
    updated_at: nowIso,
  }));

  const srsCards: SrsCardRow[] = Object.entries(snapshot.srsCards).map(
    ([itemId, card]) => ({
      user_id: userId,
      item_id: itemId,
      repetitions: card.repetitions,
      interval_days: card.intervalDays,
      ease_factor: Math.max(1.3, card.easeFactor),
      due_at: card.dueAt,
      last_reviewed_at: card.lastReviewedAt ?? null,
      lapses: card.lapses,
      updated_at: nowIso,
    }),
  );

  const wrongAnswers: WrongAnswerRow[] = Object.values(
    snapshot.wrongAnswers,
  ).map((entry) => ({
    user_id: userId,
    question_id: entry.questionId,
    source: entry.source,
    wrong_count: entry.wrongCount,
    last_wrong_at: entry.lastWrongAt,
    resolved: entry.resolved,
    updated_at: nowIso,
  }));

  const examAttempts: ExamAttemptRow[] = snapshot.examAttempts.map(
    (attempt) => ({
      attempt_id: attempt.attemptId,
      user_id: userId,
      package_id: attempt.packageId,
      exam_type: attempt.examType,
      mode: attempt.mode,
      without_listening: attempt.withoutListening,
      raw_correct: attempt.rawCorrect,
      raw_total: attempt.rawTotal,
      estimated_score: attempt.estimatedScore,
      scale_max: attempt.scaleMax,
      passed_estimate: attempt.passedEstimate,
      completed_at: attempt.completedAt,
    }),
  );

  const bookmarks: BookmarkRow[] = Array.from(new Set(snapshot.bookmarks)).map(
    (itemId) => ({
      user_id: userId,
      item_id: itemId,
      created_at: nowIso,
    }),
  );

  const unitProgress: UnitProgressRow[] = Object.values(
    snapshot.unitProgress,
  ).map((entry) => ({
    user_id: userId,
    unit_id: entry.unitId,
    completed_item_ids: Array.from(new Set(entry.completedItemIds)),
    mini_check_best_score: entry.miniCheckBestScore ?? null,
    mini_check_attempts: entry.miniCheckAttempts,
    completed_at: entry.completedAt ?? null,
    last_visited_at: entry.lastVisitedAt,
    updated_at: nowIso,
  }));

  const dailyActivity: DailyActivityRow[] = Object.entries(
    snapshot.dailyActivity,
  ).map(([activityDate, entry]) => ({
    user_id: userId,
    activity_date: activityDate,
    actions: entry.actions,
    minutes_estimate: entry.minutesEstimate,
    cards_reviewed: entry.cardsReviewed,
    freeze_used: frozenSet.has(activityDate),
    updated_at: nowIso,
  }));

  const streakState: StreakStateRow = {
    user_id: userId,
    timezone: snapshot.streak.timezone,
    active_dates: Array.from(new Set(snapshot.streak.activeDates)).sort(),
    frozen_dates: Array.from(new Set(snapshot.streak.frozenDates)).sort(),
    freeze_tokens_remaining: Math.min(
      DEFAULT_FREEZE_TOKENS_PER_WEEK,
      Math.max(0, snapshot.streak.freezeTokensRemaining),
    ),
    last_freeze_replenished_week: snapshot.streak.lastFreezeReplenishedWeek,
    updated_at: nowIso,
  };

  const badgeUnlocks: BadgeUnlockRow[] = Object.values(snapshot.badges).map(
    (badge) => ({
      user_id: userId,
      badge_id: badge.badgeId,
      unlocked_at: badge.unlockedAt,
    }),
  );

  return {
    userProfile,
    learningStates,
    srsCards,
    wrongAnswers,
    examAttempts,
    bookmarks,
    unitProgress,
    dailyActivity,
    streakState,
    badgeUnlocks,
  };
}

export function supabaseRowsToSnapshot(
  rows: SupabaseProgressRows,
): ProgressSnapshot {
  const defaults = createDefaultSnapshot();
  const profile = rows.userProfile;

  const learningStates: ProgressSnapshot["learningStates"] = {};
  for (const row of rows.learningStates) {
    learningStates[row.item_id] = row.status;
  }

  const srsCards: ProgressSnapshot["srsCards"] = {};
  for (const row of rows.srsCards) {
    srsCards[row.item_id] = {
      repetitions: row.repetitions,
      intervalDays: row.interval_days,
      easeFactor: Math.max(1.3, row.ease_factor),
      dueAt: row.due_at,
      ...(row.last_reviewed_at
        ? { lastReviewedAt: row.last_reviewed_at }
        : {}),
      lapses: row.lapses,
    };
  }

  const wrongAnswers: ProgressSnapshot["wrongAnswers"] = {};
  for (const row of rows.wrongAnswers) {
    wrongAnswers[row.question_id] = {
      questionId: row.question_id,
      source: row.source,
      wrongCount: row.wrong_count,
      lastWrongAt: row.last_wrong_at,
      resolved: row.resolved,
    };
  }

  const examAttempts: ProgressSnapshot["examAttempts"] = rows.examAttempts
    .map((row) => ({
      attemptId: row.attempt_id,
      packageId: row.package_id,
      examType: row.exam_type,
      mode: row.mode,
      withoutListening: row.without_listening,
      rawCorrect: row.raw_correct,
      rawTotal: row.raw_total,
      estimatedScore: row.estimated_score,
      scaleMax: row.scale_max,
      passedEstimate: row.passed_estimate,
      completedAt: row.completed_at,
    }))
    .sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt));

  const bookmarks = Array.from(new Set(rows.bookmarks.map((row) => row.item_id)));

  const unitProgress: ProgressSnapshot["unitProgress"] = {};
  for (const row of rows.unitProgress) {
    unitProgress[row.unit_id] = {
      unitId: row.unit_id,
      completedItemIds: Array.from(new Set(row.completed_item_ids ?? [])),
      ...(row.mini_check_best_score !== null &&
      row.mini_check_best_score !== undefined
        ? { miniCheckBestScore: row.mini_check_best_score }
        : {}),
      miniCheckAttempts: row.mini_check_attempts,
      ...(row.completed_at ? { completedAt: row.completed_at } : {}),
      lastVisitedAt: row.last_visited_at,
    };
  }

  const dailyActivity: ProgressSnapshot["dailyActivity"] = {};
  for (const row of rows.dailyActivity) {
    dailyActivity[row.activity_date] = {
      actions: row.actions,
      minutesEstimate: row.minutes_estimate,
      cardsReviewed: row.cards_reviewed,
    };
  }

  const frozenDatesFromActivity = rows.dailyActivity
    .filter((row) => row.freeze_used)
    .map((row) => row.activity_date);

  const streak: ProgressSnapshot["streak"] = {
    timezone: rows.streakState?.timezone || profile?.timezone || defaults.streak.timezone,
    activeDates: Array.from(new Set(rows.streakState?.active_dates ?? [])).sort(),
    frozenDates: Array.from(
      new Set([
        ...(rows.streakState?.frozen_dates ?? []),
        ...frozenDatesFromActivity,
      ]),
    ).sort(),
    freezeTokensRemaining:
      rows.streakState?.freeze_tokens_remaining ??
      DEFAULT_FREEZE_TOKENS_PER_WEEK,
    lastFreezeReplenishedWeek:
      rows.streakState?.last_freeze_replenished_week ?? "",
  };

  const badges: ProgressSnapshot["badges"] = {};
  for (const row of rows.badgeUnlocks) {
    badges[row.badge_id] = {
      badgeId: row.badge_id,
      unlockedAt: row.unlocked_at,
    };
  }

  const onboarding: ProgressSnapshot["onboarding"] = {
    ...(profile?.onboarding_started_at
      ? { startedAt: profile.onboarding_started_at }
      : {}),
    ...(profile?.onboarding_last_route
      ? { lastRoute: profile.onboarding_last_route }
      : {}),
  };

  return migrateLegacyProgressSnapshot({
    schemaVersion: STORAGE_SCHEMA_VERSION,
    learningStates,
    srsCards,
    wrongAnswers,
    examAttempts,
    bookmarks,
    preferences: {
      locale: profile?.locale ?? defaults.preferences.locale,
      theme: profile?.theme ?? defaults.preferences.theme,
      showFurigana: profile?.show_furigana ?? defaults.preferences.showFurigana,
      showRomaji: profile?.show_romaji ?? defaults.preferences.showRomaji,
      dailyGoal: toDailyGoal(profile?.daily_goal_kind, profile?.daily_goal_target),
    },
    unitProgress,
    streak,
    dailyActivity,
    badges,
    onboarding,
  });
}

export function isSupabaseRowsEmpty(rows: SupabaseProgressRows): boolean {
  return (
    rows.userProfile === null &&
    rows.learningStates.length === 0 &&
    rows.srsCards.length === 0 &&
    rows.wrongAnswers.length === 0 &&
    rows.examAttempts.length === 0 &&
    rows.bookmarks.length === 0 &&
    rows.unitProgress.length === 0 &&
    rows.dailyActivity.length === 0 &&
    rows.streakState === null &&
    rows.badgeUnlocks.length === 0
  );
}
