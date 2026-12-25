"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { mergeProgressSnapshots, type ImportMode } from "@/lib/backup";
import type { LearningUnit } from "@/lib/content/schema";
import { applyExamAttempt } from "@/lib/exam-engine";
import type { Locale } from "@/lib/i18n";
import { markOnboardingStarted as applyMarkOnboardingStarted } from "@/lib/landing";
import {
  createBrowserRuntimeAdapters,
  createPreferencesRuntime,
  type AuthState,
  type PreferencesRuntimeAdapters,
  type PreferencesRuntimeState,
  type ProviderStatus,
  type SyncState,
} from "@/lib/preferences-runtime";
import {
  applyLearningStatus,
  applySrsReview,
  applyUndoSrsReview,
  toggleBookmarkItem,
  type SrsRating,
  type SrsUndoEntry,
} from "@/lib/srs";
import {
  applyWrongAnswer,
  resolveActiveTrack,
  type ActiveTrack,
  type DailyGoalOption,
  type ExamAttemptSummary,
  type LearningStatus,
  type ProgressSnapshot,
  type StorageError,
  type ThemePreference,
  type UserPreferences,
  type WrongAnswerEntry,
  type WrongAnswerSource,
} from "@/lib/storage";
import {
  applyUnitItemCompletion,
  applyUnitItemsCompletion,
  applyUnitMiniCheckSubmission,
  type MiniCheckResult,
} from "@/lib/unit-progress";
import {
  removeWrongAnswer as removeWrongAnswerEntry,
  resolveWrongAnswer as resolveWrongAnswerEntry,
  restoreWrongAnswer as restoreWrongAnswerEntry,
} from "@/lib/wrong-answer-bank";

export type { AuthState, ProviderStatus, SyncState };

export interface PreferencesSliceContextValue {
  preferences: UserPreferences;
  activeTrack: ActiveTrack;
  theme: ThemePreference;
  setPreferences: (
    updater: (prev: UserPreferences) => Partial<UserPreferences>,
  ) => boolean;
  setActiveTrack: (track: ActiveTrack) => void;
  setTheme: (theme: ThemePreference) => void;
  toggleFurigana: () => void;
  toggleRomaji: () => void;
  cycleTheme: () => void;
}

export interface ReadingPreferencesValue {
  showFurigana: boolean;
  showRomaji: boolean;
  toggleFurigana: () => void;
  toggleRomaji: () => void;
}

export interface ActiveTrackValue {
  activeTrack: ActiveTrack;
  setActiveTrack: (track: ActiveTrack) => void;
}

interface AppPreferencesContextValue {
  status: ProviderStatus;
  snapshot: ProgressSnapshot;
  preferences: UserPreferences;
  activeTrack: ActiveTrack;
  error: StorageError | null;
  auth: AuthState;
  sync: SyncState;
  toggleFurigana: () => void;
  toggleRomaji: () => void;
  setActiveTrack: (track: ActiveTrack) => void;
  cycleTheme: () => void;
  setTheme: (theme: ThemePreference) => void;
  syncLocale: (locale: Locale) => void;
  setDailyGoal: (dailyGoal: DailyGoalOption) => boolean;
  setLearningStatus: (itemId: string, nextStatus: LearningStatus) => boolean;
  toggleBookmark: (itemId: string) => boolean;
  submitSrsReview: (itemId: string, rating: SrsRating) => boolean;
  undoSrsReview: (entry: SrsUndoEntry) => boolean;
  recordCramReview: () => boolean;
  importProgressSnapshot: (
    incoming: ProgressSnapshot,
    mode: ImportMode,
  ) => boolean;
  recordWrongAnswer: (questionId: string, source: WrongAnswerSource) => boolean;
  resolveWrongAnswer: (questionId: string) => boolean;
  removeWrongAnswer: (questionId: string) => boolean;
  restoreWrongAnswer: (entry: WrongAnswerEntry) => boolean;
  recordExamAttempt: (
    summary: ExamAttemptSummary,
    wrongQuestionIds: readonly string[],
    source: WrongAnswerSource,
  ) => boolean;
  completeUnitItem: (unit: LearningUnit, itemId: string) => boolean;
  completeUnitItems: (unit: LearningUnit, itemIds: readonly string[]) => boolean;
  submitUnitMiniCheck: (
    unit: LearningUnit,
    answers: Readonly<Record<string, string | undefined>>,
  ) => { ok: boolean; result: MiniCheckResult } | null;
  markOnboardingStarted: (lastRoute?: string) => boolean;
  retrySync: () => Promise<void>;
  refreshAuthSession: () => Promise<void>;
  logout: (options: { clearLocalData: boolean }) => Promise<void>;
  retryLoad: () => void;
  resetLocalData: () => void;
}

const PreferencesSliceContext =
  createContext<PreferencesSliceContextValue | null>(null);
const AppPreferencesContext = createContext<AppPreferencesContextValue | null>(
  null,
);

function applyThemeClass(theme: ThemePreference) {
  if (typeof document === "undefined") return;
  const prefersDark =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  const shouldBeDark = theme === "dark" || (theme === "system" && prefersDark);
  document.documentElement.classList.toggle("dark", shouldBeDark);
}

export function AppPreferencesProvider({
  children,
  runtimeAdapters,
}: {
  children: ReactNode;
  runtimeAdapters?: PreferencesRuntimeAdapters;
}) {
  const [runtime] = useState(() =>
    createPreferencesRuntime(runtimeAdapters ?? createBrowserRuntimeAdapters()),
  );
  const [state, setState] = useState<PreferencesRuntimeState>(() =>
    runtime.getState(),
  );

  const { status, snapshot, error, auth, sync } = state;
  const preferences = snapshot.preferences;
  const activeTrack = resolveActiveTrack(preferences.activeTrack);
  const theme = preferences.theme;

  useEffect(() => {
    const unsubscribe = runtime.subscribe(setState);
    runtime.load();
    return () => {
      unsubscribe();
      runtime.dispose();
    };
  }, [runtime]);

  useEffect(() => {
    if (status !== "ready") return;
    void runtime.refreshSession();
  }, [runtime, status]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleOnline = () => {
      void runtime.retrySync();
    };
    window.addEventListener("online", handleOnline);
    return () => {
      window.removeEventListener("online", handleOnline);
    };
  }, [runtime]);

  useEffect(() => {
    if (status === "error") {
      applyThemeClass("system");
      return;
    }
    if (status !== "ready") return;
    applyThemeClass(theme);

    if (theme !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = () => applyThemeClass("system");
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, [status, theme]);

  const setPreferences = useCallback(
    (updater: (prev: UserPreferences) => Partial<UserPreferences>): boolean =>
      runtime.runReadyMutation((current) => {
        const patch = updater(current.preferences);
        const entries = Object.entries(patch) as [
          keyof UserPreferences,
          UserPreferences[keyof UserPreferences],
        ][];
        if (
          entries.length === 0 ||
          entries.every(([key, val]) => Object.is(current.preferences[key], val))
        ) {
          return null;
        }
        return {
          ...current,
          preferences: {
            ...current.preferences,
            ...patch,
          },
        };
      }),
    [runtime],
  );

  const toggleFurigana = useCallback(() => {
    setPreferences((prev) => ({ showFurigana: !prev.showFurigana }));
  }, [setPreferences]);

  const toggleRomaji = useCallback(() => {
    setPreferences((prev) => ({ showRomaji: !prev.showRomaji }));
  }, [setPreferences]);

  const setActiveTrack = useCallback(
    (track: ActiveTrack) => {
      setPreferences(() => ({ activeTrack: track }));
    },
    [setPreferences],
  );

  const setTheme = useCallback(
    (nextTheme: ThemePreference) => {
      if (setPreferences(() => ({ theme: nextTheme }))) {
        applyThemeClass(nextTheme);
      }
    },
    [setPreferences],
  );

  const cycleTheme = useCallback(() => {
    const current = runtime.getState().snapshot.preferences.theme;
    const next: ThemePreference =
      current === "light" ? "dark" : current === "dark" ? "system" : "light";
    setTheme(next);
  }, [runtime, setTheme]);

  const syncLocale = useCallback(
    (locale: Locale) => {
      setPreferences(() => ({ locale }));
    },
    [setPreferences],
  );

  const setDailyGoal = useCallback(
    (dailyGoal: DailyGoalOption): boolean =>
      runtime.runReadyMutation((current) => ({
        ...current,
        preferences: {
          ...current.preferences,
          dailyGoal: { ...dailyGoal },
        },
      })),
    [runtime],
  );

  const setLearningStatus = useCallback(
    (itemId: string, nextStatus: LearningStatus): boolean =>
      runtime.runReadyMutation(
        (current, { now }) => applyLearningStatus(current, itemId, nextStatus, now),
        nextStatus !== "new" ? { activity: { minutesEstimate: 1 } } : undefined,
      ),
    [runtime],
  );

  const toggleBookmark = useCallback(
    (itemId: string): boolean =>
      runtime.runReadyMutation((current) => toggleBookmarkItem(current, itemId)),
    [runtime],
  );

  const submitSrsReview = useCallback(
    (itemId: string, rating: SrsRating): boolean =>
      runtime.runReadyMutation(
        (current, { now }) => applySrsReview(current, itemId, rating, now),
        { activity: { minutesEstimate: 1, cardsReviewed: 1 }, sync: "immediate" },
      ),
    [runtime],
  );

  const undoSrsReview = useCallback(
    (entry: SrsUndoEntry): boolean =>
      runtime.runReadyMutation(
        (current) => applyUndoSrsReview(current, entry),
        { sync: "immediate" },
      ),
    [runtime],
  );

  const recordCramReview = useCallback(
    (): boolean =>
      runtime.runReadyMutation((current) => current, {
        activity: { minutesEstimate: 0.5, cardsReviewed: 1 },
      }),
    [runtime],
  );

  const importProgressSnapshot = useCallback(
    (incoming: ProgressSnapshot, mode: ImportMode): boolean => {
      const ok = runtime.runReadyMutation((current) =>
        mode === "merge" ? mergeProgressSnapshots(current, incoming) : incoming,
      );
      if (ok) {
        applyThemeClass(runtime.getState().snapshot.preferences.theme);
      }
      return ok;
    },
    [runtime],
  );

  const recordWrongAnswer = useCallback(
    (questionId: string, source: WrongAnswerSource): boolean =>
      runtime.runReadyMutation(
        (current, { now }) =>
          applyWrongAnswer(current, questionId, source, now.toISOString()),
        { activity: { minutesEstimate: 1 } },
      ),
    [runtime],
  );

  const resolveWrongAnswer = useCallback(
    (questionId: string): boolean =>
      runtime.runReadyMutation(
        (current) => {
          const next = resolveWrongAnswerEntry(current, questionId);
          return next === current ? null : next;
        },
        { activity: { minutesEstimate: 1 } },
      ),
    [runtime],
  );

  const removeWrongAnswer = useCallback(
    (questionId: string): boolean =>
      runtime.runReadyMutation((current) =>
        removeWrongAnswerEntry(current, questionId),
      ),
    [runtime],
  );

  const restoreWrongAnswer = useCallback(
    (entry: WrongAnswerEntry): boolean =>
      runtime.runReadyMutation((current) =>
        restoreWrongAnswerEntry(current, entry),
      ),
    [runtime],
  );

  const recordExamAttempt = useCallback(
    (
      summary: ExamAttemptSummary,
      wrongQuestionIds: readonly string[],
      source: WrongAnswerSource,
    ): boolean =>
      runtime.runReadyMutation(
        (current) =>
          applyExamAttempt(current, summary, wrongQuestionIds, source),
        { activity: { minutesEstimate: 5 }, sync: "immediate" },
      ),
    [runtime],
  );

  const completeUnitItem = useCallback(
    (unit: LearningUnit, itemId: string): boolean =>
      runtime.runReadyMutation((current, { now, timezone }) =>
        applyUnitItemCompletion(current, unit, itemId, now, timezone),
      ),
    [runtime],
  );

  const completeUnitItems = useCallback(
    (unit: LearningUnit, itemIds: readonly string[]): boolean =>
      runtime.runReadyMutation((current, { now, timezone }) =>
        applyUnitItemsCompletion(current, unit, itemIds, now, timezone),
      ),
    [runtime],
  );

  const submitUnitMiniCheck = useCallback(
    (
      unit: LearningUnit,
      answers: Readonly<Record<string, string | undefined>>,
    ): { ok: boolean; result: MiniCheckResult } | null => {
      let miniCheckResult: MiniCheckResult | null = null;
      const ok = runtime.runReadyMutation(
        (current, { now, timezone }) => {
          const outcome = applyUnitMiniCheckSubmission(
            current,
            unit,
            answers,
            now,
            timezone,
          );
          miniCheckResult = outcome.result;
          return outcome.snapshot;
        },
        { sync: "immediate" },
      );
      if (miniCheckResult === null) return null;
      return { ok, result: miniCheckResult };
    },
    [runtime],
  );

  const markOnboardingStarted = useCallback(
    (lastRoute?: string): boolean =>
      runtime.runOnboardingStarted((current, { now }) =>
        applyMarkOnboardingStarted(current, now, lastRoute),
      ),
    [runtime],
  );

  const retrySync = useCallback(() => runtime.retrySync(), [runtime]);

  const refreshAuthSession = useCallback(
    () => runtime.refreshSession(),
    [runtime],
  );

  const logout = useCallback(
    (options: { clearLocalData: boolean }) => runtime.logout(options),
    [runtime],
  );

  const retryLoad = useCallback(() => {
    runtime.load();
  }, [runtime]);

  const resetLocalData = useCallback(() => {
    runtime.resetLocalData();
  }, [runtime]);

  const preferencesSliceValue = useMemo<PreferencesSliceContextValue>(
    () => ({
      preferences,
      activeTrack,
      theme,
      setPreferences,
      setActiveTrack,
      setTheme,
      toggleFurigana,
      toggleRomaji,
      cycleTheme,
    }),
    [
      activeTrack,
      cycleTheme,
      preferences,
      setActiveTrack,
      setPreferences,
      setTheme,
      theme,
      toggleFurigana,
      toggleRomaji,
    ],
  );

  const value = useMemo<AppPreferencesContextValue>(
    () => ({
      status,
      snapshot,
      preferences,
      activeTrack,
      error,
      auth,
      sync,
      toggleFurigana,
      toggleRomaji,
      setActiveTrack,
      cycleTheme,
      setTheme,
      syncLocale,
      setDailyGoal,
      setLearningStatus,
      toggleBookmark,
      submitSrsReview,
      undoSrsReview,
      recordCramReview,
      importProgressSnapshot,
      recordWrongAnswer,
      resolveWrongAnswer,
      removeWrongAnswer,
      restoreWrongAnswer,
      recordExamAttempt,
      completeUnitItem,
      completeUnitItems,
      submitUnitMiniCheck,
      markOnboardingStarted,
      retrySync,
      refreshAuthSession,
      logout,
      retryLoad,
      resetLocalData,
    }),
    [
      activeTrack,
      auth,
      completeUnitItem,
      completeUnitItems,
      cycleTheme,
      error,
      importProgressSnapshot,
      logout,
      markOnboardingStarted,
      preferences,
      recordCramReview,
      recordExamAttempt,
      recordWrongAnswer,
      refreshAuthSession,
      removeWrongAnswer,
      resetLocalData,
      resolveWrongAnswer,
      restoreWrongAnswer,
      retryLoad,
      retrySync,
      setActiveTrack,
      setDailyGoal,
      setLearningStatus,
      setTheme,
      snapshot,
      status,
      submitSrsReview,
      submitUnitMiniCheck,
      sync,
      syncLocale,
      toggleBookmark,
      toggleFurigana,
      toggleRomaji,
      undoSrsReview,
    ],
  );

  return (
    <PreferencesSliceContext.Provider value={preferencesSliceValue}>
      <AppPreferencesContext.Provider value={value}>
        {children}
      </AppPreferencesContext.Provider>
    </PreferencesSliceContext.Provider>
  );
}

function usePreferencesSlice(): PreferencesSliceContextValue {
  const ctx = useContext(PreferencesSliceContext);
  if (!ctx) {
    throw new Error(
      "Preferences hooks must be used within AppPreferencesProvider",
    );
  }
  return ctx;
}

export function useReadingPreferences(): ReadingPreferencesValue {
  const { preferences, toggleFurigana, toggleRomaji } = usePreferencesSlice();
  return useMemo(
    () => ({
      showFurigana: preferences.showFurigana,
      showRomaji: preferences.showRomaji,
      toggleFurigana,
      toggleRomaji,
    }),
    [preferences.showFurigana, preferences.showRomaji, toggleFurigana, toggleRomaji],
  );
}

export function useActiveTrack(): ActiveTrackValue {
  const { activeTrack, setActiveTrack } = usePreferencesSlice();
  return useMemo(
    () => ({ activeTrack, setActiveTrack }),
    [activeTrack, setActiveTrack],
  );
}

export function useAppPreferences(): AppPreferencesContextValue {
  const ctx = useContext(AppPreferencesContext);
  if (!ctx) {
    throw new Error(
      "useAppPreferences must be used within AppPreferencesProvider",
    );
  }
  return ctx;
}
