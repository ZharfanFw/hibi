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
  restoreWrongAnswer as restoreWrongAnswerEntry,
} from "@/lib/wrong-answer-bank";
import {
  applyLearningStatus,
  applySrsReview,
  applyUndoSrsReview,
  toggleBookmarkItem,
  type SrsRating,
  type SrsUndoEntry,
} from "@/lib/srs";
import { applyMeaningfulActivity, getLocalTimezone } from "@/lib/streak";
import { markOnboardingStarted as applyMarkOnboardingStarted } from "@/lib/landing";
import type { LearningUnit } from "@/lib/content/schema";
import {
  applyUnitItemCompletion,
  applyUnitItemsCompletion,
  applyUnitMiniCheckSubmission,
  type MiniCheckResult,
} from "@/lib/unit-progress";
import {
  applyWrongAnswer,
  createBrowserStorageRepository,
  createDefaultSnapshot,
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
import type { Locale } from "@/lib/i18n";
import {
  createApiCloudAdapter,
  createSyncCoordinator,
  type SyncCoordinator,
  type SyncStatus,
} from "@/lib/supabase/sync-engine";
import type { AuthUserInfo } from "@/lib/supabase/auth-cookies";

export type ProviderStatus = "loading" | "ready" | "error";

export interface AuthState {
  configured: boolean;
  status: "loading" | "guest" | "authenticated";
  user: AuthUserInfo | null;
}

export interface SyncState {
  status: SyncStatus;
  lastSyncedAt: string | null;
  error: string | null;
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
  const [auth, setAuth] = useState<AuthState>({
    configured: false,
    status: "loading",
    user: null,
  });
  const [sync, setSync] = useState<SyncState>({
    status: "local-only",
    lastSyncedAt: null,
    error: null,
  });
  const snapshotRef = useRef<ProgressSnapshot>(snapshot);
  const statusRef = useRef<ProviderStatus>("loading");
  const coordinatorRef = useRef<SyncCoordinator | null>(null);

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

  const refreshAuthSession = useCallback(async () => {
    if (typeof window === "undefined") return;
    try {
      const res = await fetch("/api/auth/session", {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
      });
      if (!res.ok) {
        coordinatorRef.current?.dispose();
        coordinatorRef.current = null;
        setAuth({ configured: false, status: "guest", user: null });
        setSync({ status: "local-only", lastSyncedAt: null, error: null });
        return;
      }

      const data = (await res.json()) as {
        configured?: boolean;
        authenticated?: boolean;
        user?: AuthUserInfo | null;
      };

      if (!data.configured) {
        coordinatorRef.current?.dispose();
        coordinatorRef.current = null;
        setAuth({ configured: false, status: "guest", user: null });
        setSync({ status: "local-only", lastSyncedAt: null, error: null });
        return;
      }

      if (!data.authenticated || !data.user) {
        coordinatorRef.current?.dispose();
        coordinatorRef.current = null;
        setAuth({ configured: true, status: "guest", user: null });
        setSync({ status: "local-only", lastSyncedAt: null, error: null });
        return;
      }

      setAuth({ configured: true, status: "authenticated", user: data.user });

      coordinatorRef.current?.dispose();
      const coordinator = createSyncCoordinator({
        adapter: createApiCloudAdapter(),
        debounceMs: 1200,
        onStatusChange: (nextStatus, meta) => {
          setSync({
            status: nextStatus,
            lastSyncedAt: meta.lastSyncedAt,
            error: meta.error,
          });
        },
      });
      coordinatorRef.current = coordinator;

      const merged = await coordinator.mergeOnLogin(snapshotRef.current);
      if (merged.snapshot !== snapshotRef.current) {
        const repo = createBrowserStorageRepository();
        if (repo) {
          const saved = repo.save(merged.snapshot);
          if (saved.ok) {
            snapshotRef.current = saved.data;
            setSnapshot(saved.data);
            applyThemeClass(saved.data.preferences.theme);
          }
        } else {
          snapshotRef.current = merged.snapshot;
          setSnapshot(merged.snapshot);
          applyThemeClass(merged.snapshot.preferences.theme);
        }
      }
    } catch {
      coordinatorRef.current?.dispose();
      coordinatorRef.current = null;
      setAuth({ configured: false, status: "guest", user: null });
      setSync({ status: "local-only", lastSyncedAt: null, error: null });
    }
  }, []);

  useEffect(() => {
    if (status !== "ready") return;
    void refreshAuthSession();
  }, [status, refreshAuthSession]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleOnline = () => {
      if (coordinatorRef.current) {
        void coordinatorRef.current.retry();
      }
    };
    window.addEventListener("online", handleOnline);
    return () => {
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  useEffect(() => {
    return () => {
      coordinatorRef.current?.dispose();
    };
  }, []);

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
        return;
      }
      coordinatorRef.current?.schedulePush(result.data);
    },
    [],
  );

  const toggleFurigana = useCallback(() => {
    updatePreferences((prev) => ({ showFurigana: !prev.showFurigana }));
  }, [updatePreferences]);

  const toggleRomaji = useCallback(() => {
    updatePreferences((prev) => ({ showRomaji: !prev.showRomaji }));
  }, [updatePreferences]);

  const setActiveTrack = useCallback(
    (track: ActiveTrack) => {
      updatePreferences(() => ({ activeTrack: track }));
    },
    [updatePreferences],
  );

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

  const persistSnapshot = useCallback(
    (
      next: ProgressSnapshot,
      syncMode: "debounced" | "immediate" = "debounced",
    ): boolean => {
      const repo = createBrowserStorageRepository();
      if (!repo) {
        snapshotRef.current = next;
        setSnapshot(next);
        if (coordinatorRef.current) {
          if (syncMode === "immediate") {
            void coordinatorRef.current.flushPush(next);
          } else {
            coordinatorRef.current.schedulePush(next);
          }
        }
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
      if (coordinatorRef.current) {
        if (syncMode === "immediate") {
          void coordinatorRef.current.flushPush(result.data);
        } else {
          coordinatorRef.current.schedulePush(result.data);
        }
      }
      return true;
    },
    [],
  );

  const persistWithActivity = useCallback(
    (
      updated: ProgressSnapshot,
      event: { minutesEstimate?: number; cardsReviewed?: number },
      now: Date = new Date(),
      syncMode: "debounced" | "immediate" = "debounced",
    ): boolean => {
      const next = applyMeaningfulActivity(
        updated,
        event,
        now,
        getLocalTimezone(),
      );
      return persistSnapshot(next, syncMode);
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
        "immediate",
      );
    },
    [persistWithActivity],
  );

  const undoSrsReview = useCallback(
    (entry: SrsUndoEntry): boolean => {
      if (statusRef.current !== "ready") return false;
      const next = applyUndoSrsReview(snapshotRef.current, entry);
      return persistSnapshot(next, "immediate");
    },
    [persistSnapshot],
  );

  const recordCramReview = useCallback((): boolean => {
    if (statusRef.current !== "ready") return false;
    return persistWithActivity(
      snapshotRef.current,
      { minutesEstimate: 0.5, cardsReviewed: 1 },
      new Date(),
    );
  }, [persistWithActivity]);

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
      return persistWithActivity(next, { minutesEstimate: 1 }, new Date());
    },
    [persistWithActivity],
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

  const restoreWrongAnswer = useCallback(
    (entry: WrongAnswerEntry): boolean => {
      if (statusRef.current !== "ready") return false;
      const next = restoreWrongAnswerEntry(snapshotRef.current, entry);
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
      return persistWithActivity(
        updated,
        { minutesEstimate: 5 },
        new Date(),
        "immediate",
      );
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

  const completeUnitItems = useCallback(
    (unit: LearningUnit, itemIds: readonly string[]): boolean => {
      if (statusRef.current !== "ready") return false;
      const now = new Date();
      const next = applyUnitItemsCompletion(
        snapshotRef.current,
        unit,
        itemIds,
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
      return { ok: persistSnapshot(next, "immediate"), result };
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

  const retrySync = useCallback(async () => {
    if (!coordinatorRef.current) return;
    await coordinatorRef.current.retry();
  }, []);

  const logout = useCallback(async (options: { clearLocalData: boolean }) => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
      });
    } catch {
      // Proceed to clear client session state even if network fails.
    }
    coordinatorRef.current?.dispose();
    coordinatorRef.current = null;
    setAuth((prev) => ({ configured: prev.configured, status: "guest", user: null }));
    setSync({ status: "local-only", lastSyncedAt: null, error: null });

    if (options.clearLocalData) {
      const repo = createBrowserStorageRepository();
      if (repo) {
        const result = repo.reset();
        if (result.ok) {
          snapshotRef.current = result.data;
          setSnapshot(result.data);
          setError(null);
          setStatus("ready");
          applyThemeClass(result.data.preferences.theme);
        }
      }
    }
  }, []);

  const retryLoad = useCallback(() => {
    setStatus("loading");
    loadFromStorage();
  }, [loadFromStorage]);

  const resetLocalData = useCallback(() => {
    const repo = createBrowserStorageRepository();
    if (!repo) return;
    const result = repo.reset();
    if (result.ok) {
      snapshotRef.current = result.data;
      setSnapshot(result.data);
      setError(null);
      setStatus("ready");
      applyThemeClass(result.data.preferences.theme);
      coordinatorRef.current?.schedulePush(result.data);
      return;
    }
    setError(result.error);
    setStatus("error");
  }, []);

  const activeTrack = resolveActiveTrack(snapshot.preferences.activeTrack);

  const value = useMemo<AppPreferencesContextValue>(
    () => ({
      status,
      snapshot,
      preferences: snapshot.preferences,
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
      recordExamAttempt,
      recordCramReview,
      recordWrongAnswer,
      refreshAuthSession,
      removeWrongAnswer,
      restoreWrongAnswer,
      resolveWrongAnswer,
      resetLocalData,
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
      undoSrsReview,
      sync,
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
