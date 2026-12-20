"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  mergeProgressSnapshots,
  type ImportMode,
} from "@/lib/backup";
import { applyExamAttempt } from "@/lib/exam-engine";
import {
  removeWrongAnswer as removeWrongAnswerEntry,
  resolveWrongAnswer as resolveWrongAnswerEntry,
} from "@/lib/wrong-answer-bank";
import {
  applyLearningStatus,
  applySrsReview,
  toggleBookmarkItem,
  type SrsRating,
} from "@/lib/srs";
import { applyMeaningfulActivity, getLocalTimezone } from "@/lib/streak";
import { markOnboardingStarted as applyMarkOnboardingStarted } from "@/lib/landing";
import type { LearningUnit } from "@/lib/content/schema";
import {
  applyUnitItemCompletion,
  applyUnitMiniCheckSubmission,
  type MiniCheckResult,
} from "@/lib/unit-progress";
import {
  applyWrongAnswer,
  createBrowserStorageRepository,
  createDefaultSnapshot,
  type DailyGoalOption,
  type ExamAttemptSummary,
  type LearningStatus,
  type ProgressSnapshot,
  type StorageError,
  type ThemePreference,
  type UserPreferences,
  type WrongAnswerSource,
} from "@/lib/storage";
import type { Locale } from "@/lib/i18n";

export type ProviderStatus = "loading" | "ready" | "error";

interface AppPreferencesContextValue {
  status: ProviderStatus;
  snapshot: ProgressSnapshot;
  preferences: UserPreferences;
  error: StorageError | null;
  toggleFurigana: () => void;
  toggleRomaji: () => void;
  cycleTheme: () => void;
  setTheme: (theme: ThemePreference) => void;
  syncLocale: (locale: Locale) => void;
  setDailyGoal: (dailyGoal: DailyGoalOption) => boolean;
  setLearningStatus: (itemId: string, nextStatus: LearningStatus) => boolean;
  toggleBookmark: (itemId: string) => boolean;
  submitSrsReview: (itemId: string, rating: SrsRating) => boolean;
  importProgressSnapshot: (
    incoming: ProgressSnapshot,
    mode: ImportMode,
  ) => boolean;
  recordWrongAnswer: (questionId: string, source: WrongAnswerSource) => boolean;
  resolveWrongAnswer: (questionId: string) => boolean;
  removeWrongAnswer: (questionId: string) => boolean;
  recordExamAttempt: (
    summary: ExamAttemptSummary,
    wrongQuestionIds: readonly string[],
    source: WrongAnswerSource,
  ) => boolean;
  completeUnitItem: (unit: LearningUnit, itemId: string) => boolean;
  submitUnitMiniCheck: (
    unit: LearningUnit,
    answers: Readonly<Record<string, string | undefined>>,
  ) => { ok: boolean; result: MiniCheckResult } | null;
  markOnboardingStarted: (lastRoute?: string) => boolean;
  retryLoad: () => void;
  resetLocalData: () => void;
}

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

export function AppPreferencesProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<ProviderStatus>("loading");
  const [snapshot, setSnapshot] = useState<ProgressSnapshot>(() =>
    createDefaultSnapshot(),
  );
  const [error, setError] = useState<StorageError | null>(null);
  const snapshotRef = useRef<ProgressSnapshot>(snapshot);

  const statusRef = useRef<ProviderStatus>("loading");

  useEffect(() => {
    snapshotRef.current = snapshot;
  }, [snapshot]);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const loadFromStorage = useCallback(() => {
    const repo = createBrowserStorageRepository();
    if (!repo) {
      statusRef.current = "ready";
      setStatus("ready");
      return;
    }

    const result = repo.load();
    if (result.ok) {
      const localTimezone = getLocalTimezone();
      const normalized =
        result.data.streak.activeDates.length === 0 &&
        result.data.streak.frozenDates.length === 0 &&
        result.data.streak.lastFreezeReplenishedWeek === "" &&
        result.data.streak.timezone !== localTimezone
          ? {
              ...result.data,
              streak: {
                ...result.data.streak,
                timezone: localTimezone,
              },
            }
          : result.data;
      if (normalized !== result.data) {
        repo.save(normalized);
      }
      snapshotRef.current = normalized;
      statusRef.current = "ready";
      setSnapshot(normalized);
      setError(null);
      setStatus("ready");
      applyThemeClass(normalized.preferences.theme);
      return;
    }

    statusRef.current = "error";
    setError(result.error);
    setStatus("error");
    applyThemeClass("system");
  }, []);

  useEffect(() => {
    loadFromStorage();
  }, [loadFromStorage]);

  useEffect(() => {
    if (status !== "ready") return;
    applyThemeClass(snapshot.preferences.theme);

    if (snapshot.preferences.theme !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = () => applyThemeClass("system");
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, [snapshot.preferences.theme, status]);

  const updatePreferences = useCallback(
    (updater: (prev: UserPreferences) => Partial<UserPreferences>) => {
      if (statusRef.current !== "ready") return;
      const current = snapshotRef.current;
      const next: ProgressSnapshot = {
        ...current,
        preferences: {
          ...current.preferences,
          ...updater(current.preferences),
        },
      };
      snapshotRef.current = next;
      setSnapshot(next);

      const repo = createBrowserStorageRepository();
      if (!repo) return;

      const result = repo.save(next);
      if (!result.ok) {
        statusRef.current = "error";
        setError(result.error);
        setStatus("error");
      }
    },
    [],
  );

  const toggleFurigana = useCallback(() => {
    updatePreferences((prev) => ({ showFurigana: !prev.showFurigana }));
  }, [updatePreferences]);

  const toggleRomaji = useCallback(() => {
    updatePreferences((prev) => ({ showRomaji: !prev.showRomaji }));
  }, [updatePreferences]);

  const setTheme = useCallback(
    (theme: ThemePreference) => {
      updatePreferences(() => ({ theme }));
      applyThemeClass(theme);
    },
    [updatePreferences],
  );

  const cycleTheme = useCallback(() => {
    const current = snapshotRef.current.preferences.theme;
    const next: ThemePreference =
      current === "light" ? "dark" : current === "dark" ? "system" : "light";
    setTheme(next);
  }, [setTheme]);

  const syncLocale = useCallback(
    (locale: Locale) => {
      if (status !== "ready") return;
      if (snapshotRef.current.preferences.locale === locale) return;
      updatePreferences(() => ({ locale }));
    },
    [status, updatePreferences],
  );

  const persistSnapshot = useCallback((next: ProgressSnapshot): boolean => {
    const repo = createBrowserStorageRepository();
    if (!repo) {
      snapshotRef.current = next;
      setSnapshot(next);
      return true;
    }

    const result = repo.save(next);
    if (!result.ok) {
      statusRef.current = "error";
      setError(result.error);
      setStatus("error");
      return false;
    }
    snapshotRef.current = result.data;
    setSnapshot(result.data);
    return true;
  }, []);

  const persistWithActivity = useCallback(
    (
      updated: ProgressSnapshot,
      event: { minutesEstimate?: number; cardsReviewed?: number },
      now: Date = new Date(),
    ): boolean => {
      const next = applyMeaningfulActivity(
        updated,
        event,
        now,
        getLocalTimezone(),
      );
      return persistSnapshot(next);
    },
    [persistSnapshot],
  );

  const setDailyGoal = useCallback(
    (dailyGoal: DailyGoalOption): boolean => {
      if (statusRef.current !== "ready") return false;
      const current = snapshotRef.current;
      const next: ProgressSnapshot = {
        ...current,
        preferences: {
          ...current.preferences,
          dailyGoal: { ...dailyGoal },
        },
      };
      return persistSnapshot(next);
    },
    [persistSnapshot],
  );

  const setLearningStatus = useCallback(
    (itemId: string, nextStatus: LearningStatus): boolean => {
      if (statusRef.current !== "ready") return false;
      const now = new Date();
      const updated = applyLearningStatus(
        snapshotRef.current,
        itemId,
        nextStatus,
        now,
      );
      const next =
        nextStatus !== "new"
          ? persistWithActivity(updated, { minutesEstimate: 1 }, now)
          : persistSnapshot(updated);
      return next;
    },
    [persistSnapshot, persistWithActivity],
  );

  const toggleBookmark = useCallback(
    (itemId: string): boolean => {
      if (statusRef.current !== "ready") return false;
      const next = toggleBookmarkItem(snapshotRef.current, itemId);
      return persistSnapshot(next);
    },
    [persistSnapshot],
  );

  const submitSrsReview = useCallback(
    (itemId: string, rating: SrsRating): boolean => {
      if (statusRef.current !== "ready") return false;
      const now = new Date();
      const updated = applySrsReview(snapshotRef.current, itemId, rating, now);
      return persistWithActivity(
        updated,
        { minutesEstimate: 1, cardsReviewed: 1 },
        now,
      );
    },
    [persistWithActivity],
  );

  const importProgressSnapshot = useCallback(
    (incoming: ProgressSnapshot, mode: ImportMode): boolean => {
      if (statusRef.current !== "ready") return false;
      const next =
        mode === "merge"
          ? mergeProgressSnapshots(snapshotRef.current, incoming)
          : incoming;
      const ok = persistSnapshot(next);
      if (ok) {
        applyThemeClass(next.preferences.theme);
      }
      return ok;
    },
    [persistSnapshot],
  );

  const recordWrongAnswer = useCallback(
    (questionId: string, source: WrongAnswerSource): boolean => {
      if (statusRef.current !== "ready") return false;
      const now = new Date();
      const updated = applyWrongAnswer(
        snapshotRef.current,
        questionId,
        source,
        now.toISOString(),
      );
      return persistWithActivity(updated, { minutesEstimate: 1 }, now);
    },
    [persistWithActivity],
  );

  const resolveWrongAnswer = useCallback(
    (questionId: string): boolean => {
      if (statusRef.current !== "ready") return false;
      const next = resolveWrongAnswerEntry(snapshotRef.current, questionId);
      if (next === snapshotRef.current) return true;
      return persistSnapshot(next);
    },
    [persistSnapshot],
  );

  const removeWrongAnswer = useCallback(
    (questionId: string): boolean => {
      if (statusRef.current !== "ready") return false;
      const next = removeWrongAnswerEntry(snapshotRef.current, questionId);
      if (next === snapshotRef.current) return true;
      return persistSnapshot(next);
    },
    [persistSnapshot],
  );

  const recordExamAttempt = useCallback(
    (
      summary: ExamAttemptSummary,
      wrongQuestionIds: readonly string[],
      source: WrongAnswerSource,
    ): boolean => {
      if (statusRef.current !== "ready") return false;
      const updated = applyExamAttempt(
        snapshotRef.current,
        summary,
        wrongQuestionIds,
        source,
      );
      return persistWithActivity(updated, { minutesEstimate: 5 }, new Date());
    },
    [persistWithActivity],
  );

  const completeUnitItem = useCallback(
    (unit: LearningUnit, itemId: string): boolean => {
      if (statusRef.current !== "ready") return false;
      const now = new Date();
      const next = applyUnitItemCompletion(
        snapshotRef.current,
        unit,
        itemId,
        now,
        getLocalTimezone(),
      );
      if (next === snapshotRef.current) return true;
      return persistSnapshot(next);
    },
    [persistSnapshot],
  );

  const submitUnitMiniCheck = useCallback(
    (
      unit: LearningUnit,
      answers: Readonly<Record<string, string | undefined>>,
    ): { ok: boolean; result: MiniCheckResult } | null => {
      if (statusRef.current !== "ready") return null;
      const now = new Date();
      const { snapshot: next, result } = applyUnitMiniCheckSubmission(
        snapshotRef.current,
        unit,
        answers,
        now,
        getLocalTimezone(),
      );
      return { ok: persistSnapshot(next), result };
    },
    [persistSnapshot],
  );

  const markOnboardingStarted = useCallback(
    (lastRoute?: string): boolean => {
      if (statusRef.current === "error") return false;
      if (statusRef.current === "loading") {
        const repo = createBrowserStorageRepository();
        if (!repo) return false;
        const loaded = repo.load();
        if (!loaded.ok) return false;
        const next = applyMarkOnboardingStarted(
          loaded.data,
          new Date(),
          lastRoute,
        );
        const saved = repo.save(next);
        if (!saved.ok) return false;
        snapshotRef.current = saved.data;
        setSnapshot(saved.data);
        return true;
      }
      const next = applyMarkOnboardingStarted(
        snapshotRef.current,
        new Date(),
        lastRoute,
      );
      if (next === snapshotRef.current) return true;
      return persistSnapshot(next);
    },
    [persistSnapshot],
  );

  const retryLoad = useCallback(() => {
    setStatus("loading");
    loadFromStorage();
  }, [loadFromStorage]);

  const resetLocalData = useCallback(() => {
    const repo = createBrowserStorageRepository();
    if (!repo) return;
    const result = repo.reset();
    if (result.ok) {
      setSnapshot(result.data);
      setError(null);
      setStatus("ready");
      applyThemeClass(result.data.preferences.theme);
      return;
    }
    setError(result.error);
    setStatus("error");
  }, []);

  const value = useMemo<AppPreferencesContextValue>(
    () => ({
      status,
      snapshot,
      preferences: snapshot.preferences,
      error,
      toggleFurigana,
      toggleRomaji,
      cycleTheme,
      setTheme,
      syncLocale,
      setDailyGoal,
      setLearningStatus,
      toggleBookmark,
      submitSrsReview,
      importProgressSnapshot,
      recordWrongAnswer,
      resolveWrongAnswer,
      removeWrongAnswer,
      recordExamAttempt,
      completeUnitItem,
      submitUnitMiniCheck,
      markOnboardingStarted,
      retryLoad,
      resetLocalData,
    }),
    [
      completeUnitItem,
      cycleTheme,
      error,
      importProgressSnapshot,
      markOnboardingStarted,
      recordExamAttempt,
      recordWrongAnswer,
      removeWrongAnswer,
      resolveWrongAnswer,
      resetLocalData,
      retryLoad,
      setDailyGoal,
      setLearningStatus,
      setTheme,
      snapshot,
      status,
      submitSrsReview,
      submitUnitMiniCheck,
      syncLocale,
      toggleBookmark,
      toggleFurigana,
      toggleRomaji,
    ],
  );

  return (
    <AppPreferencesContext.Provider value={value}>
      {children}
    </AppPreferencesContext.Provider>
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
