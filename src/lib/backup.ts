import { z } from "zod";
import {
  STORAGE_SCHEMA_VERSION,
  progressSnapshotSchema,
  type ProgressSnapshot,
  type StorageResult,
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

export const progressBackupSchema = progressSnapshotSchema
  .extend({
    exportedAt: z
      .string()
      .min(1)
      .refine((value) => !Number.isNaN(Date.parse(value)), {
        message: "exportedAt must be a valid date string.",
      }),
  })
  .strict();

export function createBackupPayload(
  snapshot: ProgressSnapshot,
  exportedAt: string = new Date().toISOString(),
): ProgressBackup {
  return {
    schemaVersion: STORAGE_SCHEMA_VERSION,
    exportedAt,
    learningStates: { ...snapshot.learningStates },
    srsCards: { ...snapshot.srsCards },
    wrongAnswers: { ...snapshot.wrongAnswers },
    examAttempts: [...snapshot.examAttempts],
    bookmarks: [...snapshot.bookmarks],
    preferences: { ...snapshot.preferences },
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

  if (
    typeof parsed === "object" &&
    parsed !== null &&
    "schemaVersion" in parsed &&
    typeof parsed.schemaVersion === "number" &&
    parsed.schemaVersion !== STORAGE_SCHEMA_VERSION
  ) {
    return {
      ok: false,
      error: {
        code: "incompatible_version",
        message: `Expected backup schema version ${STORAGE_SCHEMA_VERSION}, got ${parsed.schemaVersion}.`,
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

  return { ok: true, data: validated.data };
}

export function backupToSnapshot(backup: ProgressBackup): ProgressSnapshot {
  return {
    schemaVersion: backup.schemaVersion,
    learningStates: { ...backup.learningStates },
    srsCards: { ...backup.srsCards },
    wrongAnswers: { ...backup.wrongAnswers },
    examAttempts: [...backup.examAttempts],
    bookmarks: [...backup.bookmarks],
    preferences: { ...backup.preferences },
  };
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

export function mergeProgressSnapshots(
  current: ProgressSnapshot,
  incoming: ProgressSnapshot,
): ProgressSnapshot {
  const srsCards = { ...current.srsCards };
  const learningStates = { ...current.learningStates };

  for (const [id, incomingCard] of Object.entries(incoming.srsCards)) {
    const localCard = srsCards[id];
    if (
      !localCard ||
      getTimestampMs(incomingCard.lastReviewedAt) >
        getTimestampMs(localCard.lastReviewedAt)
    ) {
      srsCards[id] = incomingCard;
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

  const wrongAnswers = { ...current.wrongAnswers };
  for (const [id, incomingEntry] of Object.entries(incoming.wrongAnswers)) {
    const localEntry = wrongAnswers[id];
    if (!localEntry) {
      wrongAnswers[id] = incomingEntry;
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
    current.examAttempts.map((attempt) => [attempt.attemptId, attempt]),
  );
  for (const attempt of incoming.examAttempts) {
    attemptMap.set(attempt.attemptId, attempt);
  }
  const examAttempts = Array.from(attemptMap.values()).sort(
    (a, b) => getTimestampMs(b.completedAt) - getTimestampMs(a.completedAt),
  );

  const bookmarks = Array.from(
    new Set([...current.bookmarks, ...incoming.bookmarks]),
  );

  return {
    schemaVersion: STORAGE_SCHEMA_VERSION,
    learningStates,
    srsCards,
    wrongAnswers,
    examAttempts,
    bookmarks,
    preferences: { ...current.preferences },
  };
}
