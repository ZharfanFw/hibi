import { z } from "zod";
import { migrateLegacyProgressSnapshot } from "./content/legacy-migration";
import type { Locale } from "./i18n";

export const STORAGE_KEY = "hibi.progress.v2";
export const LEGACY_STORAGE_KEY = "hibi.progress.v1";
export const STORAGE_SCHEMA_VERSION = 2;
export const LEGACY_STORAGE_SCHEMA_VERSION = 1;

export type ThemePreference = "system" | "light" | "dark";
export type ActiveTrack = "jlpt-n5" | "jlpt-n4";
export type LearningStatus = "new" | "learning" | "mastered";

export const ACTIVE_TRACKS: readonly ActiveTrack[] = ["jlpt-n5", "jlpt-n4"];
export const DEFAULT_ACTIVE_TRACK: ActiveTrack = "jlpt-n5";

export function resolveActiveTrack(track?: ActiveTrack): ActiveTrack {
  return track ?? DEFAULT_ACTIVE_TRACK;
}

export type DailyGoalOption =
  | { kind: "minutes"; target: 5 | 10 | 20 }
  | { kind: "cards"; target: 10 | 20 | 30 };

export const DAILY_GOAL_OPTIONS: readonly DailyGoalOption[] = [
  { kind: "minutes", target: 5 },
  { kind: "minutes", target: 10 },
  { kind: "minutes", target: 20 },
  { kind: "cards", target: 10 },
  { kind: "cards", target: 20 },
  { kind: "cards", target: 30 },
];

export const DEFAULT_DAILY_GOAL: DailyGoalOption = {
  kind: "minutes",
  target: 10,
};

export const DEFAULT_FREEZE_TOKENS_PER_WEEK = 2;

export interface UserPreferences {
  locale: Locale;
  theme: ThemePreference;
  showFurigana: boolean;
  showRomaji: boolean;
  dailyGoal: DailyGoalOption;
  activeTrack?: ActiveTrack;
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
  source: "dokkai" | "jlpt" | "jft" | "ssw" | "unit";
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

export interface UnitProgressEntry {
  unitId: string;
  completedItemIds: string[];
  miniCheckBestScore?: number;
  miniCheckAttempts: number;
  completedAt?: string;
  lastVisitedAt: string;
}

export interface StreakState {
  timezone: string;
  activeDates: string[];
  frozenDates: string[];
  freezeTokensRemaining: number;
  lastFreezeReplenishedWeek: string;
}

export interface DailyActivityEntry {
  actions: number;
  minutesEstimate: number;
  cardsReviewed: number;
}

export interface BadgeUnlock {
  badgeId: string;
  unlockedAt: string;
}

export interface OnboardingState {
  startedAt?: string;
  lastRoute?: string;
}

export interface ProgressSnapshot {
  schemaVersion: number;
  learningStates: Record<string, LearningStatus>;
  srsCards: Record<string, SrsCardState>;
  wrongAnswers: Record<string, WrongAnswerEntry>;
  examAttempts: ExamAttemptSummary[];
  bookmarks: string[];
  preferences: UserPreferences;
  unitProgress: Record<string, UnitProgressEntry>;
  streak: StreakState;
  dailyActivity: Record<string, DailyActivityEntry>;
  badges: Record<string, BadgeUnlock>;
  onboarding: OnboardingState;
}

export interface ProgressSnapshotV1 {
  schemaVersion: 1;
  learningStates: Record<string, LearningStatus>;
  srsCards: Record<string, SrsCardState>;
  wrongAnswers: Record<string, WrongAnswerEntry>;
  examAttempts: ExamAttemptSummary[];
  bookmarks: string[];
  preferences: {
    locale: Locale;
    theme: ThemePreference;
    showFurigana: boolean;
    showRomaji: boolean;
  };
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
  source: z.enum(["dokkai", "jlpt", "jft", "ssw", "unit"]),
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

const basePreferencesSchema = z.object({
  locale: z.enum(["id", "en"]),
  theme: z.enum(["system", "light", "dark"]),
  showFurigana: z.boolean(),
  showRomaji: z.boolean(),
});

export const dailyGoalSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("minutes"),
    target: z.union([z.literal(5), z.literal(10), z.literal(20)]),
  }),
  z.object({
    kind: z.literal("cards"),
    target: z.union([z.literal(10), z.literal(20), z.literal(30)]),
  }),
]);

export const activeTrackSchema = z.enum(["jlpt-n5", "jlpt-n4"]);

export const preferencesSchema = basePreferencesSchema.extend({
  dailyGoal: dailyGoalSchema,
  activeTrack: activeTrackSchema.optional(),
});

const dateKeySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => {
    const [year, month, day] = value.split("-").map(Number);
    const parsed = new Date(Date.UTC(year, month - 1, day));
    return (
      parsed.getUTCFullYear() === year &&
      parsed.getUTCMonth() === month - 1 &&
      parsed.getUTCDate() === day
    );
  }, "Date key must be a valid calendar date.");

export const unitProgressEntrySchema = z.object({
  unitId: z.string().min(1),
  completedItemIds: z.array(z.string().min(1)),
  miniCheckBestScore: z.number().min(0).max(100).optional(),
  miniCheckAttempts: z.number().int().min(0),
  completedAt: z.string().min(1).optional(),
  lastVisitedAt: z.string().min(1),
});

export const streakStateSchema = z.object({
  timezone: z.string().min(1),
  activeDates: z.array(dateKeySchema),
  frozenDates: z.array(dateKeySchema),
  freezeTokensRemaining: z.number().int().min(0).max(2),
  lastFreezeReplenishedWeek: z.string(),
});

const dailyActivityEntrySchema = z.object({
  actions: z.number().int().min(0),
  minutesEstimate: z.number().min(0),
  cardsReviewed: z.number().int().min(0),
});

const badgeUnlockSchema = z.object({
  badgeId: z.string().min(1),
  unlockedAt: z.string().min(1),
});

const onboardingSchema = z.object({
  startedAt: z.string().min(1).optional(),
  lastRoute: z.string().min(1).optional(),
});

export const progressSnapshotSchema = z.object({
  schemaVersion: z.literal(STORAGE_SCHEMA_VERSION),
  learningStates: z.record(z.string(), learningStatusSchema),
  srsCards: z.record(z.string(), srsCardSchema),
  wrongAnswers: z.record(z.string(), wrongAnswerSchema),
  examAttempts: z.array(examAttemptSchema),
  bookmarks: z.array(z.string()),
  preferences: preferencesSchema,
  unitProgress: z.record(z.string(), unitProgressEntrySchema),
  streak: streakStateSchema,
  dailyActivity: z.record(z.string(), dailyActivityEntrySchema),
  badges: z.record(z.string(), badgeUnlockSchema),
  onboarding: onboardingSchema,
});

export const progressSnapshotV1Schema = z.object({
  schemaVersion: z.literal(LEGACY_STORAGE_SCHEMA_VERSION),
  learningStates: z.record(z.string(), learningStatusSchema),
  srsCards: z.record(z.string(), srsCardSchema),
  wrongAnswers: z.record(z.string(), wrongAnswerSchema),
  examAttempts: z.array(examAttemptSchema),
  bookmarks: z.array(z.string()),
  preferences: basePreferencesSchema,
});

export function createDefaultStreakState(timezone = "UTC"): StreakState {
  return {
    timezone,
    activeDates: [],
    frozenDates: [],
    freezeTokensRemaining: DEFAULT_FREEZE_TOKENS_PER_WEEK,
    lastFreezeReplenishedWeek: "",
  };
}

export function createDefaultSnapshot(timezone = "UTC"): ProgressSnapshot {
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
      dailyGoal: { ...DEFAULT_DAILY_GOAL },
    },
    unitProgress: {},
    streak: createDefaultStreakState(timezone),
    dailyActivity: {},
    badges: {},
    onboarding: {},
  };
}

export interface MigrationOptions {
  timezone?: string;
  dailyGoal?: DailyGoalOption;
}

export function migrateV1ToV2(
  snapshot: ProgressSnapshotV1,
  options: MigrationOptions = {},
): ProgressSnapshot {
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
      dailyGoal: {
        ...(options.dailyGoal ?? DEFAULT_DAILY_GOAL),
      },
    },
    unitProgress: {},
    streak: createDefaultStreakState(options.timezone ?? "UTC"),
    dailyActivity: {},
    badges: {},
    onboarding: {},
  };
}

export const migrateSnapshotV1ToV2 = migrateV1ToV2;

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

export function getSchemaVersion(value: unknown): number | null {
  if (
    typeof value === "object" &&
    value !== null &&
    "schemaVersion" in value &&
    typeof value.schemaVersion === "number"
  ) {
    return value.schemaVersion;
  }
  return null;
}

function checkSchemaVersion(value: unknown): StorageError | null {
  const version = getSchemaVersion(value);
  if (version !== null && version !== STORAGE_SCHEMA_VERSION) {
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
  function readRaw(key: string): { ok: true; value: string | null } | {
    ok: false;
    error: StorageError;
  } {
    try {
      return { ok: true, value: store.getItem(key) };
    } catch {
      return {
        ok: false,
        error: {
          code: "read_failed",
          message: "Failed to read local progress storage.",
        },
      };
    }
  }

  function persistMigrated(snapshot: ProgressSnapshot) {
    try {
      store.setItem(storageKey, JSON.stringify(snapshot));
    } catch {
      // The migrated snapshot is still usable in memory even if write-back fails.
    }
  }

  function load(): StorageResult<ProgressSnapshot> {
    const primary = readRaw(storageKey);
    if (!primary.ok) {
      return primary;
    }

    let raw = primary.value;
    let loadedFromLegacyKey = false;
    if (raw === null && storageKey === STORAGE_KEY) {
      const legacy = readRaw(LEGACY_STORAGE_KEY);
      if (!legacy.ok) {
        return legacy;
      }
      raw = legacy.value;
      loadedFromLegacyKey = raw !== null;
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

    const version = getSchemaVersion(parsedJson);
    if (version === LEGACY_STORAGE_SCHEMA_VERSION) {
      const legacyValidated = progressSnapshotV1Schema.safeParse(parsedJson);
      if (!legacyValidated.success) {
        return {
          ok: false,
          error: {
            code: "invalid_schema",
            message: "Stored progress data does not match the expected schema.",
          },
        };
      }
      const migrated = migrateLegacyProgressSnapshot(
        migrateV1ToV2(legacyValidated.data),
      );
      if (loadedFromLegacyKey || storageKey === STORAGE_KEY) {
        persistMigrated(migrated);
      }
      return { ok: true, data: migrated };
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

    const migrated = migrateLegacyProgressSnapshot(validated.data);
    if (loadedFromLegacyKey || migrated !== validated.data) {
      persistMigrated(migrated);
    }

    return { ok: true, data: migrated };
  }

  function save(snapshot: ProgressSnapshot): StorageResult<ProgressSnapshot> {
    const versionError = checkSchemaVersion(snapshot);
    if (versionError) {
      return { ok: false, error: versionError };
    }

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
      if (storageKey === STORAGE_KEY) {
        store.removeItem(LEGACY_STORAGE_KEY);
      }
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
