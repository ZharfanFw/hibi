import { z } from "zod";
import type { Locale } from "./i18n";

export const STORAGE_KEY = "hibi.progress.v1";
export const STORAGE_SCHEMA_VERSION = 1;

export type ThemePreference = "system" | "light" | "dark";
export type LearningStatus = "new" | "learning" | "mastered";

export interface UserPreferences {
  locale: Locale;
  theme: ThemePreference;
  showFurigana: boolean;
  showRomaji: boolean;
}

export interface SrsCardState {
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  dueAt: string;
  lastReviewedAt?: string;
  lapses: number;
}

export type WrongAnswerSource = WrongAnswerEntry["source"];

export interface WrongAnswerEntry {
  questionId: string;
  source: "dokkai" | "jlpt" | "jft" | "ssw";
  wrongCount: number;
  lastWrongAt: string;
  resolved: boolean;
}

export interface ExamAttemptSummary {
  attemptId: string;
  packageId: string;
  examType: "jlpt" | "jft" | "ssw";
  mode: "practice" | "exam";
  withoutListening: boolean;
  rawCorrect: number;
  rawTotal: number;
  estimatedScore: number;
  scaleMax: number;
  passedEstimate: boolean;
  completedAt: string;
}

export interface ProgressSnapshot {
  schemaVersion: number;
  learningStates: Record<string, LearningStatus>;
  srsCards: Record<string, SrsCardState>;
  wrongAnswers: Record<string, WrongAnswerEntry>;
  examAttempts: ExamAttemptSummary[];
  bookmarks: string[];
  preferences: UserPreferences;
}

export type StorageErrorCode =
  | "corrupt_data"
  | "incompatible_version"
  | "invalid_schema"
  | "read_failed"
  | "write_failed";

export interface StorageError {
  code: StorageErrorCode;
  message: string;
}

export type StorageResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: StorageError };

export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface StorageRepository {
  load(): StorageResult<ProgressSnapshot>;
  save(snapshot: ProgressSnapshot): StorageResult<ProgressSnapshot>;
  updatePreferences(
    patch: Partial<UserPreferences>,
  ): StorageResult<ProgressSnapshot>;
  recordWrongAnswer(
    questionId: string,
    source: WrongAnswerSource,
    timestamp?: string,
  ): StorageResult<ProgressSnapshot>;
  reset(): StorageResult<ProgressSnapshot>;
}

const learningStatusSchema = z.enum(["new", "learning", "mastered"]);

const srsCardSchema = z.object({
  repetitions: z.number().int().min(0),
  intervalDays: z.number().min(0),
  easeFactor: z.number().min(1.3),
  dueAt: z.string().min(1),
  lastReviewedAt: z.string().min(1).optional(),
  lapses: z.number().int().min(0),
});

const wrongAnswerSchema = z.object({
  questionId: z.string().min(1),
  source: z.enum(["dokkai", "jlpt", "jft", "ssw"]),
  wrongCount: z.number().int().min(1),
  lastWrongAt: z.string().min(1),
  resolved: z.boolean(),
});

const examAttemptSchema = z.object({
  attemptId: z.string().min(1),
  packageId: z.string().min(1),
  examType: z.enum(["jlpt", "jft", "ssw"]),
  mode: z.enum(["practice", "exam"]),
  withoutListening: z.boolean(),
  rawCorrect: z.number().int().min(0),
  rawTotal: z.number().int().min(0),
  estimatedScore: z.number().min(0),
  scaleMax: z.number().positive(),
  passedEstimate: z.boolean(),
  completedAt: z.string().min(1),
});

export const preferencesSchema = z.object({
  locale: z.enum(["id", "en"]),
  theme: z.enum(["system", "light", "dark"]),
  showFurigana: z.boolean(),
  showRomaji: z.boolean(),
});

export const progressSnapshotSchema = z.object({
  schemaVersion: z.number().int(),
  learningStates: z.record(z.string(), learningStatusSchema),
  srsCards: z.record(z.string(), srsCardSchema),
  wrongAnswers: z.record(z.string(), wrongAnswerSchema),
  examAttempts: z.array(examAttemptSchema),
  bookmarks: z.array(z.string()),
  preferences: preferencesSchema,
});

export function createDefaultSnapshot(): ProgressSnapshot {
  return {
    schemaVersion: STORAGE_SCHEMA_VERSION,
    learningStates: {},
    srsCards: {},
    wrongAnswers: {},
    examAttempts: [],
    bookmarks: [],
    preferences: {
      locale: "id",
      theme: "system",
      showFurigana: true,
      showRomaji: true,
    },
  };
}

export function applyWrongAnswer(
  snapshot: ProgressSnapshot,
  questionId: string,
  source: WrongAnswerSource,
  timestamp = new Date().toISOString(),
): ProgressSnapshot {
  const existing = snapshot.wrongAnswers[questionId];
  const nextEntry: WrongAnswerEntry = {
    questionId,
    source,
    wrongCount: existing ? existing.wrongCount + 1 : 1,
    lastWrongAt: timestamp,
    resolved: false,
  };
  return {
    ...snapshot,
    wrongAnswers: {
      ...snapshot.wrongAnswers,
      [questionId]: nextEntry,
    },
  };
}

function checkSchemaVersion(value: unknown): StorageError | null {
  if (
    typeof value === "object" &&
    value !== null &&
    "schemaVersion" in value &&
    typeof value.schemaVersion === "number" &&
    value.schemaVersion !== STORAGE_SCHEMA_VERSION
  ) {
    return {
      code: "incompatible_version",
      message: `Expected schema version ${STORAGE_SCHEMA_VERSION}.`,
    };
  }
  return null;
}

export function createStorageRepository(
  store: KeyValueStore,
  storageKey = STORAGE_KEY,
): StorageRepository {
  function load(): StorageResult<ProgressSnapshot> {
    let raw: string | null;
    try {
      raw = store.getItem(storageKey);
    } catch {
      return {
        ok: false,
        error: {
          code: "read_failed",
          message: "Failed to read local progress storage.",
        },
      };
    }

    if (raw === null) {
      return { ok: true, data: createDefaultSnapshot() };
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(raw);
    } catch {
      return {
        ok: false,
        error: {
          code: "corrupt_data",
          message: "Stored progress data is not valid JSON.",
        },
      };
    }

    const versionError = checkSchemaVersion(parsedJson);
    if (versionError) {
      return { ok: false, error: versionError };
    }

    const validated = progressSnapshotSchema.safeParse(parsedJson);
    if (!validated.success) {
      return {
        ok: false,
        error: {
          code: "invalid_schema",
          message: "Stored progress data does not match the expected schema.",
        },
      };
    }

    return { ok: true, data: validated.data };
  }

  function save(snapshot: ProgressSnapshot): StorageResult<ProgressSnapshot> {
    const validated = progressSnapshotSchema.safeParse(snapshot);
    if (!validated.success) {
      return {
        ok: false,
        error: {
          code: "invalid_schema",
          message: "Cannot save progress data with invalid schema.",
        },
      };
    }

    const versionError = checkSchemaVersion(validated.data);
    if (versionError) {
      return { ok: false, error: versionError };
    }

    try {
      store.setItem(storageKey, JSON.stringify(validated.data));
      return { ok: true, data: validated.data };
    } catch {
      return {
        ok: false,
        error: {
          code: "write_failed",
          message: "Failed to write local progress storage.",
        },
      };
    }
  }

  function updatePreferences(
    patch: Partial<UserPreferences>,
  ): StorageResult<ProgressSnapshot> {
    const loaded = load();
    if (!loaded.ok) {
      return loaded;
    }
    return save({
      ...loaded.data,
      preferences: {
        ...loaded.data.preferences,
        ...patch,
      },
    });
  }

  function recordWrongAnswer(
    questionId: string,
    source: WrongAnswerSource,
    timestamp?: string,
  ): StorageResult<ProgressSnapshot> {
    const loaded = load();
    if (!loaded.ok) {
      return loaded;
    }
    return save(applyWrongAnswer(loaded.data, questionId, source, timestamp));
  }

  function reset(): StorageResult<ProgressSnapshot> {
    try {
      store.removeItem(storageKey);
      return { ok: true, data: createDefaultSnapshot() };
    } catch {
      return {
        ok: false,
        error: {
          code: "write_failed",
          message: "Failed to clear local progress storage.",
        },
      };
    }
  }

  return { load, save, updatePreferences, recordWrongAnswer, reset };
}

export function createBrowserStorageRepository(): StorageRepository | null {
  if (typeof window === "undefined") {
    return null;
  }
  return createStorageRepository(window.localStorage);
}
