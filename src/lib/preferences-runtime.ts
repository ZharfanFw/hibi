import { mergeProgressSnapshots } from "./backup";
import { applyMeaningfulActivity, getLocalTimezone, type DailyActivityEvent } from "./streak";
import {
  createBrowserStorageRepository,
  createDefaultSnapshot,
  type ProgressSnapshot,
  type StorageError,
  type StorageRepository,
  type StorageResult,
} from "./storage";
import {
  createApiCloudAdapter,
  createSyncCoordinator,
  type SyncCoordinator,
  type SyncStatus,
} from "./supabase/sync-engine";
import type { AuthUserInfo } from "./supabase/auth-cookies";

export type ProviderStatus = "loading" | "ready" | "error";

export interface AuthState {
  configured: boolean;
  status: "loading" | "guest" | "authenticated";
  user: AuthUserInfo | null;
}

export interface SyncStatusMeta {
  lastSyncedAt: string | null;
  error: string | null;
}

export interface SyncState extends SyncStatusMeta {
  status: SyncStatus;
}

export type SyncMode = "none" | "debounced" | "immediate";

export interface StorageAdapter {
  load(): StorageResult<ProgressSnapshot>;
  save(snapshot: ProgressSnapshot): StorageResult<ProgressSnapshot>;
  clear(): StorageResult<ProgressSnapshot>;
}

export type SessionFetchResult =
  | { ok: true; configured: false; authenticated: false; user: null }
  | { ok: true; configured: true; authenticated: false; user: null }
  | { ok: true; configured: true; authenticated: true; user: AuthUserInfo }
  | { ok: false };

export interface SessionAdapter {
  fetchSession(): Promise<SessionFetchResult>;
  logout(): Promise<void>;
}

export interface SyncAdapter {
  schedulePush(snapshot: ProgressSnapshot): void;
  pushNow(
    snapshot: ProgressSnapshot,
  ): Promise<{ ok: boolean; status: SyncStatus; error?: string }>;
  pullAndMerge(localSnapshot: ProgressSnapshot): Promise<{
    ok: boolean;
    snapshot: ProgressSnapshot;
    status: SyncStatus;
    error?: string;
  }>;
  retry(): Promise<{ ok: boolean; status: SyncStatus; error?: string }>;
  dispose(): void;
}

export interface PreferencesRuntimeAdapters {
  getStorage(): StorageAdapter | null;
  session: SessionAdapter;
  createSync(
    onStatusChange: (status: SyncStatus, meta: SyncStatusMeta) => void,
  ): SyncAdapter;
  getNow?: () => Date;
  getTimezone?: () => string;
}

export interface PreferencesRuntimeState {
  status: ProviderStatus;
  snapshot: ProgressSnapshot;
  error: StorageError | null;
  auth: AuthState;
  sync: SyncState;
}

export interface MutationContext {
  now: Date;
  timezone: string;
}

export interface MutationOptions {
  activity?: DailyActivityEvent;
  sync?: SyncMode;
}

export type SnapshotUpdater = (
  current: ProgressSnapshot,
  context: MutationContext,
) => ProgressSnapshot | null;

export interface PreferencesRuntime {
  getState(): PreferencesRuntimeState;
  subscribe(listener: (state: PreferencesRuntimeState) => void): () => void;
  load(): void;
  runReadyMutation(updater: SnapshotUpdater, options?: MutationOptions): boolean;
  runOnboardingStarted(updater: SnapshotUpdater): boolean;
  refreshSession(): Promise<void>;
  retrySync(): Promise<void>;
  logout(options: { clearLocalData: boolean }): Promise<void>;
  resetLocalData(): boolean;
  dispose(): void;
}

const LOCAL_ONLY_SYNC: SyncState = {
  status: "local-only",
  lastSyncedAt: null,
  error: null,
};

export function createStorageAdapterFromRepository(
  repo: StorageRepository,
): StorageAdapter {
  return {
    load: () => repo.load(),
    save: (snapshot) => repo.save(snapshot),
    clear: () => repo.reset(),
  };
}

export function createSyncAdapterFromCoordinator(
  coordinator: SyncCoordinator,
): SyncAdapter {
  return {
    schedulePush: (snapshot) => coordinator.schedulePush(snapshot),
    pushNow: (snapshot) => coordinator.flushPush(snapshot),
    pullAndMerge: (localSnapshot) => coordinator.mergeOnLogin(localSnapshot),
    retry: () => coordinator.retry(),
    dispose: () => coordinator.dispose(),
  };
}

export function createSyncAdapter(
  onStatusChange: (status: SyncStatus, meta: SyncStatusMeta) => void,
): SyncAdapter {
  const coordinator = createSyncCoordinator({
    adapter: createApiCloudAdapter(),
    debounceMs: 1200,
    onStatusChange,
  });
  return createSyncAdapterFromCoordinator(coordinator);
}

export function createBrowserSessionAdapter(
  fetchImpl: typeof fetch = fetch,
): SessionAdapter {
  return {
    async fetchSession(): Promise<SessionFetchResult> {
      if (typeof window === "undefined") {
        return { ok: false };
      }
      const res = await fetchImpl("/api/auth/session", {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
      });
      if (!res.ok) {
        return { ok: false };
      }
      const data = (await res.json()) as {
        configured?: boolean;
        authenticated?: boolean;
        user?: AuthUserInfo | null;
      };
      if (!data.configured) {
        return {
          ok: true,
          configured: false,
          authenticated: false,
          user: null,
        };
      }
      if (!data.authenticated || !data.user) {
        return {
          ok: true,
          configured: true,
          authenticated: false,
          user: null,
        };
      }
      return {
        ok: true,
        configured: true,
        authenticated: true,
        user: data.user,
      };
    },
    async logout(): Promise<void> {
      if (typeof window === "undefined") return;
      await fetchImpl("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
      });
    },
  };
}

export function createBrowserRuntimeAdapters(): PreferencesRuntimeAdapters {
  return {
    getStorage: () => {
      const repo = createBrowserStorageRepository();
      return repo ? createStorageAdapterFromRepository(repo) : null;
    },
    session: createBrowserSessionAdapter(),
    createSync: createSyncAdapter,
    getNow: () => new Date(),
    getTimezone: getLocalTimezone,
  };
}

export function createPreferencesRuntime(
  adapters: PreferencesRuntimeAdapters,
): PreferencesRuntime {
  const getNow = adapters.getNow ?? (() => new Date());
  const getTimezone = adapters.getTimezone ?? getLocalTimezone;

  let state: PreferencesRuntimeState = {
    status: "loading",
    snapshot: createDefaultSnapshot(),
    error: null,
    auth: {
      configured: false,
      status: "loading",
      user: null,
    },
    sync: LOCAL_ONLY_SYNC,
  };

  let activeSync: SyncAdapter | null = null;
  let sessionEpoch = 0;
  const listeners = new Set<(next: PreferencesRuntimeState) => void>();

  function emit(next: PreferencesRuntimeState) {
    state = next;
    for (const listener of listeners) {
      listener(state);
    }
  }

  function resetSyncAdapter() {
    activeSync?.dispose();
    activeSync = null;
  }

  function dispatchSync(snapshot: ProgressSnapshot, mode: SyncMode) {
    if (!activeSync || mode === "none") return;
    if (mode === "immediate") {
      void activeSync.pushNow(snapshot);
    } else {
      activeSync.schedulePush(snapshot);
    }
  }

  function setGuestUnconfigured() {
    resetSyncAdapter();
    emit({
      ...state,
      auth: { configured: false, status: "guest", user: null },
      sync: LOCAL_ONLY_SYNC,
    });
  }

  function load() {
    const storage = adapters.getStorage();
    if (!storage) {
      emit({
        ...state,
        status: "ready",
        error: null,
      });
      return;
    }

    const result = storage.load();
    if (result.ok) {
      const localTimezone = getTimezone();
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
        storage.save(normalized);
      }

      emit({
        ...state,
        status: "ready",
        snapshot: normalized,
        error: null,
      });
      return;
    }

    emit({
      ...state,
      status: "error",
      error: result.error,
    });
  }

  function runReadyMutation(
    updater: SnapshotUpdater,
    options?: MutationOptions,
  ): boolean {
    if (state.status !== "ready") return false;

    const context: MutationContext = {
      now: getNow(),
      timezone: getTimezone(),
    };
    const updated = updater(state.snapshot, context);
    if (updated === null) return true;
    if (updated === state.snapshot && !options?.activity) return true;

    const next = options?.activity
      ? applyMeaningfulActivity(
          updated,
          options.activity,
          context.now,
          context.timezone,
        )
      : updated;

    if (next === state.snapshot) return true;

    const syncMode = options?.sync ?? "debounced";
    const storage = adapters.getStorage();
    if (!storage) {
      emit({
        ...state,
        snapshot: next,
      });
      dispatchSync(next, syncMode);
      return true;
    }

    const saved = storage.save(next);
    if (!saved.ok) {
      emit({
        ...state,
        status: "error",
        error: saved.error,
      });
      return false;
    }

    emit({
      ...state,
      snapshot: saved.data,
    });
    dispatchSync(saved.data, syncMode);
    return true;
  }

  function runOnboardingStarted(updater: SnapshotUpdater): boolean {
    if (state.status === "error") return false;
    if (state.status === "loading") {
      const storage = adapters.getStorage();
      if (!storage) return false;
      const loaded = storage.load();
      if (!loaded.ok) return false;
      const next = updater(loaded.data, {
        now: getNow(),
        timezone: getTimezone(),
      });
      if (next === null || next === loaded.data) return true;
      const saved = storage.save(next);
      if (!saved.ok) return false;
      emit({
        ...state,
        snapshot: saved.data,
      });
      return true;
    }
    return runReadyMutation(updater);
  }

  async function refreshSession(): Promise<void> {
    const epoch = ++sessionEpoch;
    try {
      const result = await adapters.session.fetchSession();
      if (epoch !== sessionEpoch) return;

      if (!result.ok || !result.configured) {
        setGuestUnconfigured();
        return;
      }

      if (!result.authenticated || !result.user) {
        resetSyncAdapter();
        emit({
          ...state,
          auth: { configured: true, status: "guest", user: null },
          sync: LOCAL_ONLY_SYNC,
        });
        return;
      }

      resetSyncAdapter();
      emit({
        ...state,
        auth: { configured: true, status: "authenticated", user: result.user },
      });

      const syncAdapter = adapters.createSync((nextStatus, meta) => {
        if (epoch !== sessionEpoch) return;
        emit({
          ...state,
          sync: {
            status: nextStatus,
            lastSyncedAt: meta.lastSyncedAt,
            error: meta.error,
          },
        });
      });
      activeSync = syncAdapter;

      const baseline = state.snapshot;
      const merged = await syncAdapter.pullAndMerge(baseline);
      if (epoch !== sessionEpoch || activeSync !== syncAdapter) return;

      if (merged.snapshot !== baseline) {
        const localChangedDuringPull = state.snapshot !== baseline;
        const nextSnapshot = localChangedDuringPull
          ? mergeProgressSnapshots(state.snapshot, merged.snapshot)
          : merged.snapshot;
        const storage = adapters.getStorage();
        if (storage) {
          const saved = storage.save(nextSnapshot);
          if (saved.ok) {
            emit({
              ...state,
              snapshot: saved.data,
            });
            if (localChangedDuringPull) {
              syncAdapter.schedulePush(saved.data);
            }
          }
        } else {
          emit({
            ...state,
            snapshot: nextSnapshot,
          });
          if (localChangedDuringPull) {
            syncAdapter.schedulePush(nextSnapshot);
          }
        }
      }
    } catch {
      if (epoch !== sessionEpoch) return;
      setGuestUnconfigured();
    }
  }

  async function retrySync(): Promise<void> {
    if (!activeSync) return;
    await activeSync.retry();
  }

  async function logout(options: { clearLocalData: boolean }): Promise<void> {
    const epoch = ++sessionEpoch;
    try {
      await adapters.session.logout();
    } catch {
      // Proceed to clear client session state even if network fails.
    }
    if (epoch !== sessionEpoch) return;
    resetSyncAdapter();

    let nextState: PreferencesRuntimeState = {
      ...state,
      auth: { configured: state.auth.configured, status: "guest", user: null },
      sync: LOCAL_ONLY_SYNC,
    };

    if (options.clearLocalData) {
      const storage = adapters.getStorage();
      if (storage) {
        const result = storage.clear();
        if (result.ok) {
          nextState = {
            ...nextState,
            snapshot: result.data,
            error: null,
            status: "ready",
          };
        }
      }
    }

    emit(nextState);
  }

  function resetLocalData(): boolean {
    const storage = adapters.getStorage();
    if (!storage) return false;
    const result = storage.clear();
    if (result.ok) {
      emit({
        ...state,
        snapshot: result.data,
        error: null,
        status: "ready",
      });
      activeSync?.schedulePush(result.data);
      return true;
    }
    emit({
      ...state,
      status: "error",
      error: result.error,
    });
    return false;
  }

  function dispose() {
    sessionEpoch += 1;
    resetSyncAdapter();
  }

  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    load,
    runReadyMutation,
    runOnboardingStarted,
    refreshSession,
    retrySync,
    logout,
    resetLocalData,
    dispose,
  };
}
