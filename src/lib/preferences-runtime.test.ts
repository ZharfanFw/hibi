import { describe, expect, it, vi } from "vitest";
import { markOnboardingStarted } from "./landing";
import {
  createPreferencesRuntime,
  type PreferencesRuntimeAdapters,
  type SessionAdapter,
  type SessionFetchResult,
  type StorageAdapter,
  type SyncAdapter,
  type SyncStatusMeta,
} from "./preferences-runtime";
import {
  createDefaultSnapshot,
  type ProgressSnapshot,
  type StorageError,
  type StorageResult,
} from "./storage";
import type { SyncStatus } from "./supabase/sync-engine";

function createMemoryStorageAdapter(initial?: ProgressSnapshot): {
  adapter: StorageAdapter;
  getStored: () => ProgressSnapshot | null;
  setLoadError: (error: StorageError | null) => void;
  setSaveError: (error: StorageError | null) => void;
  setClearError: (error: StorageError | null) => void;
  saveCalls: ProgressSnapshot[];
  clearCount: () => number;
} {
  let stored: ProgressSnapshot | null = initial ? structuredClone(initial) : null;
  let loadError: StorageError | null = null;
  let saveError: StorageError | null = null;
  let clearError: StorageError | null = null;
  const saveCalls: ProgressSnapshot[] = [];
  let clears = 0;

  const adapter: StorageAdapter = {
    load(): StorageResult<ProgressSnapshot> {
      if (loadError) return { ok: false, error: loadError };
      return {
        ok: true,
        data: stored ? structuredClone(stored) : createDefaultSnapshot(),
      };
    },
    save(snapshot: ProgressSnapshot): StorageResult<ProgressSnapshot> {
      saveCalls.push(structuredClone(snapshot));
      if (saveError) return { ok: false, error: saveError };
      stored = structuredClone(snapshot);
      return { ok: true, data: structuredClone(snapshot) };
    },
    clear(): StorageResult<ProgressSnapshot> {
      clears += 1;
      if (clearError) return { ok: false, error: clearError };
      stored = null;
      return { ok: true, data: createDefaultSnapshot() };
    },
  };

  return {
    adapter,
    getStored: () => (stored ? structuredClone(stored) : null),
    setLoadError: (error) => {
      loadError = error;
    },
    setSaveError: (error) => {
      saveError = error;
    },
    setClearError: (error) => {
      clearError = error;
    },
    saveCalls,
    clearCount: () => clears,
  };
}

function createFakeSyncAdapter() {
  const scheduled: ProgressSnapshot[] = [];
  const pushedNow: ProgressSnapshot[] = [];
  let disposed = 0;
  let retried = 0;
  let pullImpl: SyncAdapter["pullAndMerge"] = async (local) => ({
    ok: true,
    snapshot: local,
    status: "synced",
  });

  const adapter: SyncAdapter = {
    schedulePush(snapshot) {
      scheduled.push(structuredClone(snapshot));
    },
    async pushNow(snapshot) {
      pushedNow.push(structuredClone(snapshot));
      return { ok: true, status: "synced" };
    },
    async pullAndMerge(localSnapshot) {
      return pullImpl(localSnapshot);
    },
    async retry() {
      retried += 1;
      return { ok: true, status: "synced" };
    },
    dispose() {
      disposed += 1;
    },
  };

  return {
    adapter,
    scheduled,
    pushedNow,
    getDisposedCount: () => disposed,
    getRetryCount: () => retried,
    setPullAndMerge: (impl: SyncAdapter["pullAndMerge"]) => {
      pullImpl = impl;
    },
  };
}

function createHarness(options?: {
  initial?: ProgressSnapshot;
  storageNull?: boolean;
  sessionResult?: SessionFetchResult;
  sessionReject?: boolean;
  logoutReject?: boolean;
  logoutImpl?: () => Promise<void>;
  now?: Date;
  timezone?: string;
}) {
  const storage = createMemoryStorageAdapter(options?.initial);
  const sync = createFakeSyncAdapter();
  let syncStatusCb: ((status: SyncStatus, meta: SyncStatusMeta) => void) | null =
    null;
  let fetchSessionImpl = async (): Promise<SessionFetchResult> => {
    if (options?.sessionReject) throw new Error("network down");
    return (
      options?.sessionResult ?? {
        ok: true,
        configured: false,
        authenticated: false,
        user: null,
      }
    );
  };
  let logoutCalls = 0;
  const session: SessionAdapter = {
    fetchSession: () => fetchSessionImpl(),
    async logout() {
      logoutCalls += 1;
      if (options?.logoutImpl) {
        await options.logoutImpl();
        return;
      }
      if (options?.logoutReject) throw new Error("logout failed");
    },
  };
  const now = options?.now ?? new Date("2026-12-25T10:00:00.000Z");
  const timezone = options?.timezone ?? "Asia/Jakarta";
  let createSyncCalls = 0;

  const adapters: PreferencesRuntimeAdapters = {
    getStorage: () => (options?.storageNull ? null : storage.adapter),
    session,
    createSync: (onStatusChange) => {
      createSyncCalls += 1;
      syncStatusCb = onStatusChange;
      return sync.adapter;
    },
    getNow: () => now,
    getTimezone: () => timezone,
  };

  const runtime = createPreferencesRuntime(adapters);

  return {
    runtime,
    storage,
    sync,
    getLogoutCalls: () => logoutCalls,
    getCreateSyncCalls: () => createSyncCalls,
    setFetchSessionImpl: (impl: () => Promise<SessionFetchResult>) => {
      fetchSessionImpl = impl;
    },
    emitSyncStatus: (status: SyncStatus, meta: SyncStatusMeta) => {
      syncStatusCb?.(status, meta);
    },
  };
}

describe("preferences runtime", () => {
  it("ignores mutations before ready and when in error state", () => {
    const h = createHarness();
    const updater = vi.fn((current: ProgressSnapshot) => ({
      ...current,
      bookmarks: ["item-1"],
    }));

    expect(h.runtime.getState().status).toBe("loading");
    expect(h.runtime.runReadyMutation(updater)).toBe(false);
    expect(updater).not.toHaveBeenCalled();
    expect(h.storage.saveCalls).toHaveLength(0);
    expect(h.sync.scheduled).toHaveLength(0);

    h.storage.setLoadError({ code: "corrupt_data", message: "bad json" });
    h.runtime.load();
    expect(h.runtime.getState().status).toBe("error");
    expect(h.runtime.runReadyMutation(updater)).toBe(false);
    expect(updater).not.toHaveBeenCalled();
    expect(h.storage.saveCalls).toHaveLength(0);
  });

  it("normalizes default empty streak timezone on load and persists once", () => {
    const h = createHarness({ timezone: "Asia/Jakarta" });
    h.runtime.load();

    expect(h.runtime.getState().status).toBe("ready");
    expect(h.runtime.getState().snapshot.streak.timezone).toBe("Asia/Jakarta");
    expect(h.storage.saveCalls).toHaveLength(1);
    expect(h.storage.getStored()?.streak.timezone).toBe("Asia/Jakarta");
  });

  it("skips storage.save and sync when updater returns null or same reference without activity", () => {
    const h = createHarness();
    h.runtime.load();
    h.storage.saveCalls.length = 0;

    expect(h.runtime.runReadyMutation(() => null)).toBe(true);
    expect(h.runtime.runReadyMutation((current) => current)).toBe(true);
    expect(
      h.runtime.runReadyMutation(() => null, {
        activity: { minutesEstimate: 1 },
      }),
    ).toBe(true);

    expect(h.storage.saveCalls).toHaveLength(0);
    expect(h.sync.scheduled).toHaveLength(0);
    expect(h.sync.pushedNow).toHaveLength(0);
  });

  it("persists and routes sync according to debounced, immediate, or none mode", async () => {
    const h = createHarness({
      sessionResult: {
        ok: true,
        configured: true,
        authenticated: true,
        user: { id: "u-1", email: "user@example.com" },
      },
    });
    h.runtime.load();
    await h.runtime.refreshSession();
    h.storage.saveCalls.length = 0;

    expect(
      h.runtime.runReadyMutation(
        (current) => ({ ...current, bookmarks: ["a"] }),
        { sync: "debounced" },
      ),
    ).toBe(true);
    expect(h.sync.scheduled).toHaveLength(1);
    expect(h.sync.pushedNow).toHaveLength(0);

    expect(
      h.runtime.runReadyMutation(
        (current) => ({ ...current, bookmarks: ["a", "b"] }),
        { sync: "immediate" },
      ),
    ).toBe(true);
    expect(h.sync.scheduled).toHaveLength(1);
    expect(h.sync.pushedNow).toHaveLength(1);
    expect(h.sync.pushedNow[0].bookmarks).toEqual(["a", "b"]);

    expect(
      h.runtime.runReadyMutation(
        (current) => ({ ...current, bookmarks: ["a", "b", "c"] }),
        { sync: "none" },
      ),
    ).toBe(true);
    expect(h.sync.scheduled).toHaveLength(1);
    expect(h.sync.pushedNow).toHaveLength(1);
    expect(h.storage.saveCalls).toHaveLength(3);
  });

  it("applies meaningful activity using injected clock and timezone", () => {
    const h = createHarness({
      now: new Date("2026-12-25T20:30:00.000Z"),
      timezone: "Asia/Jakarta", // 2026-12-26 03:30 WIB
    });
    h.runtime.load();
    h.storage.saveCalls.length = 0;

    // Supports activity-only mutation (like cram review) returning current ref.
    const ok = h.runtime.runReadyMutation((current) => current, {
      activity: { minutesEstimate: 0.5, cardsReviewed: 1 },
    });

    expect(ok).toBe(true);
    const state = h.runtime.getState().snapshot;
    expect(state.dailyActivity["2026-12-26"]).toEqual({
      actions: 1,
      minutesEstimate: 0.5,
      cardsReviewed: 1,
    });
    expect(state.streak.timezone).toBe("Asia/Jakarta");
    expect(h.storage.saveCalls).toHaveLength(1);
  });

  it("returns false on storage save failure without pushing to sync or mutating committed snapshot", async () => {
    const h = createHarness({
      sessionResult: {
        ok: true,
        configured: true,
        authenticated: true,
        user: { id: "u-1", email: "user@example.com" },
      },
    });
    h.runtime.load();
    await h.runtime.refreshSession();
    const before = h.runtime.getState().snapshot;

    h.storage.setSaveError({ code: "write_failed", message: "quota exceeded" });
    const ok = h.runtime.runReadyMutation(
      (current) => ({ ...current, bookmarks: ["should-not-commit"] }),
      { sync: "immediate" },
    );

    expect(ok).toBe(false);
    expect(h.runtime.getState().status).toBe("error");
    expect(h.runtime.getState().error?.code).toBe("write_failed");
    expect(h.runtime.getState().snapshot).toBe(before);
    expect(h.runtime.getState().snapshot.bookmarks).toEqual([]);
    expect(h.sync.scheduled).toHaveLength(0);
    expect(h.sync.pushedNow).toHaveLength(0);
  });

  it("handles authenticated, unauthenticated, unconfigured, and failing session fetches", async () => {
    const h = createHarness({
      sessionResult: {
        ok: true,
        configured: true,
        authenticated: true,
        user: { id: "u-1", email: "a@b.c" },
      },
    });
    h.runtime.load();

    const remoteMerged: ProgressSnapshot = {
      ...createDefaultSnapshot("Asia/Jakarta"),
      bookmarks: ["from-cloud"],
    };
    h.sync.setPullAndMerge(async () => ({
      ok: true,
      snapshot: remoteMerged,
      status: "synced",
    }));

    await h.runtime.refreshSession();
    expect(h.runtime.getState().auth).toEqual({
      configured: true,
      status: "authenticated",
      user: { id: "u-1", email: "a@b.c" },
    });
    expect(h.runtime.getState().snapshot.bookmarks).toEqual(["from-cloud"]);
    expect(h.storage.getStored()?.bookmarks).toEqual(["from-cloud"]);

    h.emitSyncStatus("synced", {
      lastSyncedAt: "2026-12-25T10:00:00.000Z",
      error: null,
    });
    expect(h.runtime.getState().sync.status).toBe("synced");

    // Transitions to unauthenticated (configured: true)
    h.setFetchSessionImpl(async () => ({
      ok: true,
      configured: true,
      authenticated: false,
      user: null,
    }));
    await h.runtime.refreshSession();
    expect(h.sync.getDisposedCount()).toBe(1);
    expect(h.runtime.getState().auth).toEqual({
      configured: true,
      status: "guest",
      user: null,
    });
    expect(h.runtime.getState().sync.status).toBe("local-only");

    // Re-authenticate then simulate network rejection
    h.setFetchSessionImpl(async () => ({
      ok: true,
      configured: true,
      authenticated: true,
      user: { id: "u-1", email: "a@b.c" },
    }));
    await h.runtime.refreshSession();
    h.setFetchSessionImpl(async () => {
      throw new Error("offline");
    });
    await h.runtime.refreshSession();
    expect(h.sync.getDisposedCount()).toBe(2);
    expect(h.runtime.getState().auth).toEqual({
      configured: false,
      status: "guest",
      user: null,
    });
    expect(h.runtime.getState().sync.status).toBe("local-only");

    // { ok: false } response
    h.setFetchSessionImpl(async () => ({ ok: false }));
    await h.runtime.refreshSession();
    expect(h.runtime.getState().auth).toEqual({
      configured: false,
      status: "guest",
      user: null,
    });
  });

  it("clears session and disposes sync safely on logout even if session.logout throws", async () => {
    const h = createHarness({
      initial: {
        ...createDefaultSnapshot("Asia/Jakarta"),
        bookmarks: ["saved-item"],
      },
      sessionResult: {
        ok: true,
        configured: true,
        authenticated: true,
        user: { id: "u-1", email: "a@b.c" },
      },
      logoutReject: true,
    });
    h.runtime.load();
    await h.runtime.refreshSession();

    await h.runtime.logout({ clearLocalData: false });
    expect(h.getLogoutCalls()).toBe(1);
    expect(h.sync.getDisposedCount()).toBe(1);
    expect(h.runtime.getState().auth).toEqual({
      configured: true,
      status: "guest",
      user: null,
    });
    expect(h.runtime.getState().sync.status).toBe("local-only");
    expect(h.runtime.getState().snapshot.bookmarks).toEqual(["saved-item"]);
    expect(h.storage.clearCount()).toBe(0);

    await h.runtime.logout({ clearLocalData: true });
    expect(h.storage.clearCount()).toBe(1);
    expect(h.runtime.getState().snapshot.bookmarks).toEqual([]);
    expect(h.runtime.getState().status).toBe("ready");
  });

  it("ignores stale refreshSession responses that finish after logout", async () => {
    let resolvePull!: (value: {
      ok: boolean;
      snapshot: ProgressSnapshot;
      status: SyncStatus;
    }) => void;
    const h = createHarness({
      sessionResult: {
        ok: true,
        configured: true,
        authenticated: true,
        user: { id: "u-1", email: "a@b.c" },
      },
    });
    h.runtime.load();
    h.sync.setPullAndMerge(
      () =>
        new Promise((resolve) => {
          resolvePull = resolve;
        }),
    );

    const refreshPromise = h.runtime.refreshSession();
    await Promise.resolve();
    await h.runtime.logout({ clearLocalData: false });

    resolvePull({
      ok: true,
      snapshot: {
        ...createDefaultSnapshot("Asia/Jakarta"),
        bookmarks: ["stale-cloud"],
      },
      status: "synced",
    });
    await refreshPromise;

    expect(h.runtime.getState().auth.status).toBe("guest");
    expect(h.runtime.getState().snapshot.bookmarks).toEqual([]);
  });

  it("persists onboarding start during loading and defers to ready mutation once loaded", () => {
    const h = createHarness({
      now: new Date("2026-12-25T10:00:00.000Z"),
    });

    const okWhileLoading = h.runtime.runOnboardingStarted(
      (current, { now }) => markOnboardingStarted(current, now, "/id/learn"),
    );
    expect(okWhileLoading).toBe(true);
    expect(h.runtime.getState().status).toBe("loading");
    expect(h.runtime.getState().snapshot.onboarding.lastRoute).toBe("/id/learn");
    expect(h.storage.getStored()?.onboarding.lastRoute).toBe("/id/learn");
    expect(h.sync.scheduled).toHaveLength(0);

    h.runtime.load();
    expect(
      h.runtime.runOnboardingStarted((current, { now }) =>
        markOnboardingStarted(current, now, "/en/learn"),
      ),
    ).toBe(true);
    expect(h.runtime.getState().snapshot.onboarding.lastRoute).toBe("/en/learn");

    h.storage.setLoadError({ code: "corrupt_data", message: "corrupt" });
    h.runtime.load();
    expect(
      h.runtime.runOnboardingStarted((current, { now }) =>
        markOnboardingStarted(current, now, "/id/n4"),
      ),
    ).toBe(false);
  });

  it("resets local data and schedules sync push when authenticated", async () => {
    const h = createHarness({
      initial: {
        ...createDefaultSnapshot("Asia/Jakarta"),
        bookmarks: ["to-clear"],
      },
      sessionResult: {
        ok: true,
        configured: true,
        authenticated: true,
        user: { id: "u-1", email: "a@b.c" },
      },
    });
    h.runtime.load();
    await h.runtime.refreshSession();

    expect(h.runtime.resetLocalData()).toBe(true);
    expect(h.runtime.getState().snapshot.bookmarks).toEqual([]);
    expect(h.sync.scheduled).toHaveLength(1);
    expect(h.sync.scheduled[0].bookmarks).toEqual([]);

    h.storage.setClearError({ code: "write_failed", message: "blocked" });
    expect(h.runtime.resetLocalData()).toBe(false);
    expect(h.runtime.getState().status).toBe("error");
    expect(h.runtime.getState().error?.code).toBe("write_failed");
  });

  it("merges in-flight local mutations instead of overwriting them when pullAndMerge resolves", async () => {
    let resolvePull!: (value: {
      ok: boolean;
      snapshot: ProgressSnapshot;
      status: SyncStatus;
    }) => void;
    const h = createHarness({
      sessionResult: {
        ok: true,
        configured: true,
        authenticated: true,
        user: { id: "u-1", email: "a@b.c" },
      },
    });
    h.runtime.load();
    h.sync.setPullAndMerge(
      () =>
        new Promise((resolve) => {
          resolvePull = resolve;
        }),
    );
    const refreshPromise = h.runtime.refreshSession();
    await Promise.resolve();
    await Promise.resolve();

    expect(
      h.runtime.runReadyMutation((current) => ({
        ...current,
        bookmarks: [...current.bookmarks, "local-bookmark"],
      })),
    ).toBe(true);

    resolvePull({
      ok: true,
      snapshot: {
        ...createDefaultSnapshot("Asia/Jakarta"),
        bookmarks: ["cloud-bookmark"],
      },
      status: "synced",
    });
    await refreshPromise;

    expect(h.runtime.getState().snapshot.bookmarks.sort()).toEqual([
      "cloud-bookmark",
      "local-bookmark",
    ]);
    expect(h.sync.scheduled.at(-1)?.bookmarks.sort()).toEqual([
      "cloud-bookmark",
      "local-bookmark",
    ]);
  });

  it("ignores stale logout completion when a newer refreshSession started mid-logout", async () => {
    let resolveLogout!: () => void;
    const h = createHarness({
      sessionResult: {
        ok: true,
        configured: true,
        authenticated: true,
        user: { id: "u-1", email: "a@b.c" },
      },
      logoutImpl: () =>
        new Promise<void>((resolve) => {
          resolveLogout = resolve;
        }),
    });
    h.runtime.load();
    await h.runtime.refreshSession();

    const logoutPromise = h.runtime.logout({ clearLocalData: false });
    const reauthPromise = h.runtime.refreshSession();
    resolveLogout();
    await Promise.all([logoutPromise, reauthPromise]);

    expect(h.runtime.getState().auth.status).toBe("authenticated");
  });
});
