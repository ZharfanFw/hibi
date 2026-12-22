import { z } from "zod";
import {
  migrateLegacyProgressSnapshot,
  migrateLegacyUnitProgress,
  migrateLegacyWrongAnswers,
} from "./content/legacy-migration";
import {
  LEGACY_STORAGE_SCHEMA_VERSION,
  STORAGE_SCHEMA_VERSION,
  getSchemaVersion,
  migrateV1ToV2,
  progressSnapshotSchema,
  progressSnapshotV1Schema,
  type DailyActivityEntry,
  type DailyGoalOption,
  type ProgressSnapshot,
  type StorageResult,
  type UnitProgressEntry,
} from "./storage";

export type ImportMode = "replace" | "merge";

export interface ProgressBackup extends ProgressSnapshot {
  exportedAt: string;
}

export interface BackupSummary {
  exportedAt: string;
  learningCount: number;
  srsCount: number;
  wrongCount: number;
  examCount: number;
  bookmarkCount: number;
}

const exportedAtSchema = z
  .string()
  .min(1)
  .refine((value) => !Number.isNaN(Date.parse(value)), {
    message: "exportedAt must be a valid date string.",
  });

export const progressBackupSchema = progressSnapshotSchema
  .extend({
    exportedAt: exportedAtSchema,
  })
  .strict();

const legacyProgressBackupSchema = progressSnapshotV1Schema
  .extend({
    exportedAt: exportedAtSchema,
  })
  .strict();

function cloneDailyGoal(goal: DailyGoalOption): DailyGoalOption {
  return { ...goal };
}

function cloneSnapshot(snapshot: ProgressSnapshot): ProgressSnapshot {
  return {
    schemaVersion: STORAGE_SCHEMA_VERSION,
    learningStates: { ...snapshot.learningStates },
    srsCards: Object.fromEntries(
      Object.entries(snapshot.srsCards).map(([id, card]) => [id, { ...card }]),
    ),
    wrongAnswers: Object.fromEntries(
      Object.entries(snapshot.wrongAnswers).map(([id, entry]) => [
        id,
        { ...entry },
      ]),
    ),
    examAttempts: snapshot.examAttempts.map((attempt) => ({ ...attempt })),
    bookmarks: [...snapshot.bookmarks],
    preferences: {
      ...snapshot.preferences,
      dailyGoal: cloneDailyGoal(snapshot.preferences.dailyGoal),
    },
    unitProgress: Object.fromEntries(
      Object.entries(snapshot.unitProgress).map(([id, entry]) => [
        id,
        {
          ...entry,
          completedItemIds: [...entry.completedItemIds],
        },
      ]),
    ),
    streak: {
      ...snapshot.streak,
      activeDates: [...snapshot.streak.activeDates],
      frozenDates: [...snapshot.streak.frozenDates],
    },
    dailyActivity: Object.fromEntries(
      Object.entries(snapshot.dailyActivity).map(([date, entry]) => [
        date,
        { ...entry },
      ]),
    ),
    badges: Object.fromEntries(
      Object.entries(snapshot.badges).map(([id, badge]) => [id, { ...badge }]),
    ),
    onboarding: { ...snapshot.onboarding },
  };
}

export function createBackupPayload(
  snapshot: ProgressSnapshot,
  exportedAt: string = new Date().toISOString(),
): ProgressBackup {
  return {
    ...cloneSnapshot(snapshot),
    exportedAt,
  };
}

export function serializeBackup(
  snapshot: ProgressSnapshot,
  exportedAt: string = new Date().toISOString(),
): string {
  return JSON.stringify(createBackupPayload(snapshot, exportedAt), null, 2);
}

export function parseBackupJson(
  rawJson: string,
): StorageResult<ProgressBackup> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return {
      ok: false,
      error: {
        code: "corrupt_data",
        message: "Backup file is not valid JSON.",
      },
    };
  }

  const version = getSchemaVersion(parsed);

  if (version === LEGACY_STORAGE_SCHEMA_VERSION) {
    const legacyValidated = legacyProgressBackupSchema.safeParse(parsed);
    if (!legacyValidated.success) {
      return {
        ok: false,
        error: {
          code: "invalid_schema",
          message: "Backup file structure does not match Hibi progress schema.",
        },
      };
    }
    const migrated = migrateLegacyProgressSnapshot(
      migrateV1ToV2(legacyValidated.data),
    );
    return {
      ok: true,
      data: {
        ...migrated,
        exportedAt: legacyValidated.data.exportedAt,
      },
    };
  }

  if (version !== null && version !== STORAGE_SCHEMA_VERSION) {
    return {
      ok: false,
      error: {
        code: "incompatible_version",
        message: `Expected backup schema version ${STORAGE_SCHEMA_VERSION}, got ${version}.`,
      },
    };
  }

  const validated = progressBackupSchema.safeParse(parsed);
  if (!validated.success) {
    return {
      ok: false,
      error: {
        code: "invalid_schema",
        message: "Backup file structure does not match Hibi progress schema.",
      },
    };
  }

  const migrated = migrateLegacyProgressSnapshot(validated.data);
  return {
    ok: true,
    data: {
      ...migrated,
      exportedAt: validated.data.exportedAt,
    },
  };
}

export function backupToSnapshot(backup: ProgressBackup): ProgressSnapshot {
  return cloneSnapshot(backup);
}

export function summarizeBackup(backup: ProgressBackup): BackupSummary {
  return {
    exportedAt: backup.exportedAt,
    learningCount: Object.keys(backup.learningStates).length,
    srsCount: Object.keys(backup.srsCards).length,
    wrongCount: Object.keys(backup.wrongAnswers).length,
    examCount: backup.examAttempts.length,
    bookmarkCount: backup.bookmarks.length,
  };
}

function getTimestampMs(iso: string | undefined): number {
  if (!iso) return 0;
  const ms = Date.parse(iso);
  return Number.isNaN(ms) ? 0 : ms;
}

function earliestTimestamp(
  a: string | undefined,
  b: string | undefined,
): string | undefined {
  if (!a) return b;
  if (!b) return a;
  return getTimestampMs(a) <= getTimestampMs(b) ? a : b;
}

function latestTimestamp(
  a: string | undefined,
  b: string | undefined,
): string | undefined {
  if (!a) return b;
  if (!b) return a;
  return getTimestampMs(a) >= getTimestampMs(b) ? a : b;
}

function mergeUnitProgress(
  current: Record<string, UnitProgressEntry>,
  incoming: Record<string, UnitProgressEntry>,
): Record<string, UnitProgressEntry> {
  const merged: Record<string, UnitProgressEntry> = {};
  const ids = Array.from(
    new Set([...Object.keys(current), ...Object.keys(incoming)]),
  ).sort();

  for (const id of ids) {
    const local = current[id];
    const remote = incoming[id];
    if (!local) {
      merged[id] = {
        ...remote,
        completedItemIds: Array.from(new Set(remote.completedItemIds)).sort(),
      };
      continue;
    }
    if (!remote) {
      merged[id] = {
        ...local,
        completedItemIds: Array.from(new Set(local.completedItemIds)).sort(),
      };
      continue;
    }

    const scores = [local.miniCheckBestScore, remote.miniCheckBestScore].filter(
      (score): score is number => score !== undefined,
    );
    const completedAt = earliestTimestamp(local.completedAt, remote.completedAt);
    const lastVisitedAt = latestTimestamp(
      local.lastVisitedAt,
      remote.lastVisitedAt,
    );
    merged[id] = {
      unitId: local.unitId || remote.unitId,
      completedItemIds: Array.from(
        new Set([...local.completedItemIds, ...remote.completedItemIds]),
      ).sort(),
      ...(scores.length > 0 ? { miniCheckBestScore: Math.max(...scores) } : {}),
      miniCheckAttempts: Math.max(
        local.miniCheckAttempts,
        remote.miniCheckAttempts,
      ),
      ...(completedAt ? { completedAt } : {}),
      lastVisitedAt: lastVisitedAt ?? local.lastVisitedAt,
    };
  }

  return merged;
}

function mergeDailyActivity(
  current: Record<string, DailyActivityEntry>,
  incoming: Record<string, DailyActivityEntry>,
): Record<string, DailyActivityEntry> {
  const merged: Record<string, DailyActivityEntry> = {};
  const dates = Array.from(
    new Set([...Object.keys(current), ...Object.keys(incoming)]),
  ).sort();

  for (const date of dates) {
    const local = current[date];
    const remote = incoming[date];
    merged[date] = {
      actions: Math.max(local?.actions ?? 0, remote?.actions ?? 0),
      minutesEstimate: Math.max(
        local?.minutesEstimate ?? 0,
        remote?.minutesEstimate ?? 0,
      ),
      cardsReviewed: Math.max(
        local?.cardsReviewed ?? 0,
        remote?.cardsReviewed ?? 0,
      ),
    };
  }

  return merged;
}

export function mergeProgressSnapshots(
  current: ProgressSnapshot,
  incoming: ProgressSnapshot,
): ProgressSnapshot {
  const srsCards = Object.fromEntries(
    Object.entries(current.srsCards).map(([id, card]) => [id, { ...card }]),
  );
  const learningStates = { ...current.learningStates };

  for (const [id, incomingCard] of Object.entries(incoming.srsCards)) {
    const localCard = srsCards[id];
    if (
      !localCard ||
      getTimestampMs(incomingCard.lastReviewedAt) >
        getTimestampMs(localCard.lastReviewedAt)
    ) {
      srsCards[id] = { ...incomingCard };
    }
  }

  const STATUS_RANK = { new: 0, learning: 1, mastered: 2 } as const;
  for (const [id, incomingState] of Object.entries(incoming.learningStates)) {
    const localState = learningStates[id];
    const incomingNewer =
      getTimestampMs(incoming.srsCards[id]?.lastReviewedAt) >
      getTimestampMs(current.srsCards[id]?.lastReviewedAt);
    if (
      !localState ||
      incomingNewer ||
      STATUS_RANK[incomingState] > STATUS_RANK[localState]
    ) {
      if (incomingState === "new" && !localState) continue;
      learningStates[id] = incomingState;
    }
  }

  const wrongAnswers = migrateLegacyWrongAnswers(
    Object.fromEntries(
      Object.entries(current.wrongAnswers).map(([id, entry]) => [
        id,
        { ...entry },
      ]),
    ),
  ).wrongAnswers;
  for (const [id, incomingEntry] of Object.entries(
    migrateLegacyWrongAnswers(incoming.wrongAnswers).wrongAnswers,
  )) {
    const localEntry = wrongAnswers[id];
    if (!localEntry) {
      wrongAnswers[id] = { ...incomingEntry };
      continue;
    }
    const incomingNewer =
      getTimestampMs(incomingEntry.lastWrongAt) >
      getTimestampMs(localEntry.lastWrongAt);
    wrongAnswers[id] = {
      ...(incomingNewer ? incomingEntry : localEntry),
      wrongCount: Math.max(localEntry.wrongCount, incomingEntry.wrongCount),
    };
  }

  const attemptMap = new Map(
    current.examAttempts.map((attempt) => [
      attempt.attemptId,
      { ...attempt },
    ]),
  );
  for (const attempt of incoming.examAttempts) {
    attemptMap.set(attempt.attemptId, { ...attempt });
  }
  const examAttempts = Array.from(attemptMap.values()).sort(
    (a, b) => getTimestampMs(b.completedAt) - getTimestampMs(a.completedAt),
  );

  const bookmarks = Array.from(
    new Set([...current.bookmarks, ...incoming.bookmarks]),
  );

  const unitProgress = mergeUnitProgress(
    migrateLegacyUnitProgress(current.unitProgress).unitProgress,
    migrateLegacyUnitProgress(incoming.unitProgress).unitProgress,
  );
  const dailyActivity = mergeDailyActivity(
    current.dailyActivity,
    incoming.dailyActivity,
  );

  const activeDates = Array.from(
    new Set([...current.streak.activeDates, ...incoming.streak.activeDates]),
  ).sort();
  const activeDateSet = new Set(activeDates);
  const frozenDates = Array.from(
    new Set([...current.streak.frozenDates, ...incoming.streak.frozenDates]),
  )
    .filter((date) => !activeDateSet.has(date))
    .sort();
  const lastFreezeReplenishedWeek =
    current.streak.lastFreezeReplenishedWeek >=
    incoming.streak.lastFreezeReplenishedWeek
      ? current.streak.lastFreezeReplenishedWeek
      : incoming.streak.lastFreezeReplenishedWeek;
  const sameWeek =
    current.streak.lastFreezeReplenishedWeek ===
    incoming.streak.lastFreezeReplenishedWeek;
  const freezeTokensRemaining = sameWeek
    ? Math.max(
        current.streak.freezeTokensRemaining,
        incoming.streak.freezeTokensRemaining,
      )
    : current.streak.lastFreezeReplenishedWeek === lastFreezeReplenishedWeek
      ? current.streak.freezeTokensRemaining
      : incoming.streak.freezeTokensRemaining;

  const badgeMap = new Map<string, { badgeId: string; unlockedAt: string }>();
  for (const badge of [
    ...Object.values(current.badges),
    ...Object.values(incoming.badges),
  ]) {
    const existing = badgeMap.get(badge.badgeId);
    if (
      !existing ||
      getTimestampMs(badge.unlockedAt) < getTimestampMs(existing.unlockedAt)
    ) {
      badgeMap.set(badge.badgeId, { ...badge });
    }
  }
  const badges = Object.fromEntries(
    Array.from(badgeMap.entries()).sort(([a], [b]) => a.localeCompare(b)),
  );

  const startedAt = earliestTimestamp(
    current.onboarding.startedAt,
    incoming.onboarding.startedAt,
  );
  const lastRoute =
    current.onboarding.lastRoute ?? incoming.onboarding.lastRoute;
  const onboarding = {
    ...(startedAt ? { startedAt } : {}),
    ...(lastRoute ? { lastRoute } : {}),
  };

  return {
    schemaVersion: STORAGE_SCHEMA_VERSION,
    learningStates,
    srsCards,
    wrongAnswers,
    examAttempts,
    bookmarks,
    preferences: {
      ...current.preferences,
      dailyGoal: cloneDailyGoal(
        current.preferences.dailyGoal ?? incoming.preferences.dailyGoal,
      ),
    },
    unitProgress,
    streak: {
      timezone:
        current.streak.timezone || incoming.streak.timezone || "UTC",
      activeDates,
      frozenDates,
      freezeTokensRemaining,
      lastFreezeReplenishedWeek,
    },
    dailyActivity,
    badges,
    onboarding,
  };
}
