import { mergeProgressSnapshots } from "@/lib/backup";
import type { ProgressSnapshot } from "@/lib/storage";
import type { SupabaseConfig } from "./config";
import {
  isSupabaseRowsEmpty,
  snapshotToSupabaseRows,
  supabaseRowsToSnapshot,
  type BadgeUnlockRow,
  type BookmarkRow,
  type DailyActivityRow,
  type ExamAttemptRow,
  type LearningStateRow,
  type SrsCardRow,
  type StreakStateRow,
  type SupabaseProgressRows,
  type UnitProgressRow,
  type UserProfileRow,
  type WrongAnswerRow,
} from "./mapper";

export type SyncStatus =
  | "local-only"
  | "syncing"
  | "synced"
  | "pending"
  | "error";

export type CloudErrorCode = "offline" | "unauthorized" | "server_error";

export type CloudPullResult =
  | { ok: true; snapshot: ProgressSnapshot | null }
  | { ok: false; code: CloudErrorCode; message: string };

export type CloudPushResult =
  | { ok: true; syncedAt: string }
  | { ok: false; code: CloudErrorCode; message: string };

export interface CloudProgressAdapter {
  pullSnapshot(): Promise<CloudPullResult>;
  pushSnapshot(snapshot: ProgressSnapshot): Promise<CloudPushResult>;
}

export interface MemoryCloudAdapter extends CloudProgressAdapter {
  setFailMode(mode: CloudErrorCode | null): void;
  getStoredSnapshot(): ProgressSnapshot | null;
}

export function createMemoryCloudAdapter(options?: {
  initialSnapshot?: ProgressSnapshot | null;
  failMode?: CloudErrorCode | null;
}): MemoryCloudAdapter {
  let stored: ProgressSnapshot | null = options?.initialSnapshot
    ? structuredClone(options.initialSnapshot)
    : null;
  let failMode: CloudErrorCode | null = options?.failMode ?? null;

  return {
    setFailMode(mode) {
      failMode = mode;
    },
    getStoredSnapshot() {
      return stored ? structuredClone(stored) : null;
    },
    async pullSnapshot(): Promise<CloudPullResult> {
      if (failMode) {
        return {
          ok: false,
          code: failMode,
          message: `Simulated ${failMode} error on pull.`,
        };
      }
      return {
        ok: true,
        snapshot: stored ? structuredClone(stored) : null,
      };
    },
    async pushSnapshot(snapshot: ProgressSnapshot): Promise<CloudPushResult> {
      if (failMode) {
        return {
          ok: false,
          code: failMode,
          message: `Simulated ${failMode} error on push.`,
        };
      }
      stored = structuredClone(snapshot);
      return { ok: true, syncedAt: new Date().toISOString() };
    },
  };
}

export function createSupabasePostgrestAdapter(
  config: SupabaseConfig,
  userId: string,
  accessToken: string,
  fetchImpl: typeof fetch = fetch,
): CloudProgressAdapter {
  const baseHeaders: HeadersInit = {
    apikey: config.anonKey,
    Authorization: `Bearer ${accessToken}`,
    "Content-Type": "application/json",
  };

  async function selectTable<T>(table: string): Promise<T[]> {
    const url = `${config.url}/rest/v1/${table}?user_id=eq.${encodeURIComponent(userId)}&select=*`;
    const res = await fetchImpl(url, {
      method: "GET",
      headers: baseHeaders,
      cache: "no-store",
    });
    if (res.status === 401 || res.status === 403) {
      throw Object.assign(new Error("Unauthorized"), { code: "unauthorized" as const });
    }
    if (!res.ok) {
      throw Object.assign(new Error(`PostgREST select ${table} failed (${res.status})`), {
        code: "server_error" as const,
      });
    }
    return (await res.json()) as T[];
  }

  async function upsertTable<T>(
    table: string,
    rows: T[],
    onConflict: string,
  ): Promise<void> {
    if (rows.length === 0) return;
    const url = `${config.url}/rest/v1/${table}?on_conflict=${encodeURIComponent(onConflict)}`;
    const res = await fetchImpl(url, {
      method: "POST",
      headers: {
        ...baseHeaders,
        Prefer: "resolution=merge-duplicates,return=minimal",
      },
      body: JSON.stringify(rows),
    });
    if (res.status === 401 || res.status === 403) {
      throw Object.assign(new Error("Unauthorized"), { code: "unauthorized" as const });
    }
    if (!res.ok) {
      throw Object.assign(new Error(`PostgREST upsert ${table} failed (${res.status})`), {
        code: "server_error" as const,
      });
    }
  }

  async function deleteRemovedRows(
    table: string,
    keyColumn: string,
    keepKeys: string[],
  ): Promise<void> {
    const encodedUser = encodeURIComponent(userId);
    const url =
      keepKeys.length > 0
        ? `${config.url}/rest/v1/${table}?user_id=eq.${encodedUser}&${keyColumn}=not.in.(${keepKeys.map((k) => `"${k.replace(/"/g, '\\"')}"`).join(",")})`
        : `${config.url}/rest/v1/${table}?user_id=eq.${encodedUser}`;
    const res = await fetchImpl(url, {
      method: "DELETE",
      headers: {
        ...baseHeaders,
        Prefer: "return=minimal",
      },
    });
    if (!res.ok && res.status !== 404) {
      throw Object.assign(new Error(`PostgREST delete ${table} failed (${res.status})`), {
        code: "server_error" as const,
      });
    }
  }

  function classifyError(error: unknown): { code: CloudErrorCode; message: string } {
    if (error && typeof error === "object" && "code" in error) {
      const code = (error as { code?: string }).code;
      if (code === "unauthorized" || code === "offline" || code === "server_error") {
        return {
          code,
          message: error instanceof Error ? error.message : String(error),
        };
      }
    }
    if (error instanceof TypeError) {
      return { code: "offline", message: error.message || "Network unavailable." };
    }
    return {
      code: "server_error",
      message: error instanceof Error ? error.message : "Cloud request failed.",
    };
  }

  return {
    async pullSnapshot(): Promise<CloudPullResult> {
      try {
        const [
          userProfiles,
          learningStates,
          srsCards,
          wrongAnswers,
          examAttempts,
          bookmarks,
          unitProgress,
          dailyActivity,
          streakStates,
          badgeUnlocks,
        ] = await Promise.all([
          selectTable<UserProfileRow>("user_profiles"),
          selectTable<LearningStateRow>("learning_states"),
          selectTable<SrsCardRow>("srs_cards"),
          selectTable<WrongAnswerRow>("wrong_answers"),
          selectTable<ExamAttemptRow>("exam_attempts"),
          selectTable<BookmarkRow>("bookmarks"),
          selectTable<UnitProgressRow>("unit_progress"),
          selectTable<DailyActivityRow>("daily_activity"),
          selectTable<StreakStateRow>("streak_state"),
          selectTable<BadgeUnlockRow>("badge_unlocks"),
        ]);

        const rows: SupabaseProgressRows = {
          userProfile: userProfiles[0] ?? null,
          learningStates,
          srsCards,
          wrongAnswers,
          examAttempts,
          bookmarks,
          unitProgress,
          dailyActivity,
          streakState: streakStates[0] ?? null,
          badgeUnlocks,
        };

        if (isSupabaseRowsEmpty(rows)) {
          return { ok: true, snapshot: null };
        }

        return { ok: true, snapshot: supabaseRowsToSnapshot(rows) };
      } catch (error) {
        const classified = classifyError(error);
        return { ok: false, ...classified };
      }
    },

    async pushSnapshot(snapshot: ProgressSnapshot): Promise<CloudPushResult> {
      const nowIso = new Date().toISOString();
      try {
        const rows = snapshotToSupabaseRows(userId, snapshot, nowIso);
        await Promise.all([
          rows.userProfile
            ? upsertTable("user_profiles", [rows.userProfile], "user_id")
            : Promise.resolve(),
          upsertTable("learning_states", rows.learningStates, "user_id,item_id"),
          upsertTable("srs_cards", rows.srsCards, "user_id,item_id"),
          upsertTable("wrong_answers", rows.wrongAnswers, "user_id,question_id"),
          upsertTable("exam_attempts", rows.examAttempts, "attempt_id"),
          upsertTable("bookmarks", rows.bookmarks, "user_id,item_id"),
          upsertTable("unit_progress", rows.unitProgress, "user_id,unit_id"),
          upsertTable("daily_activity", rows.dailyActivity, "user_id,activity_date"),
          rows.streakState
            ? upsertTable("streak_state", [rows.streakState], "user_id")
            : Promise.resolve(),
          upsertTable("badge_unlocks", rows.badgeUnlocks, "user_id,badge_id"),
        ]);

        // Keep removals (unbookmark / deleted wrong answer) consistent with latest snapshot
        await Promise.all([
          deleteRemovedRows(
            "bookmarks",
            "item_id",
            rows.bookmarks.map((r) => r.item_id),
          ),
          deleteRemovedRows(
            "wrong_answers",
            "question_id",
            rows.wrongAnswers.map((r) => r.question_id),
          ),
        ]);

        return { ok: true, syncedAt: nowIso };
      } catch (error) {
        const classified = classifyError(error);
        return { ok: false, ...classified };
      }
    },
  };
}

export function createApiCloudAdapter(
  fetchImpl: typeof fetch = fetch,
): CloudProgressAdapter {
  return {
    async pullSnapshot(): Promise<CloudPullResult> {
      try {
        const res = await fetchImpl("/api/sync/progress", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
        });
        if (res.status === 401) {
          return { ok: false, code: "unauthorized", message: "Not authenticated." };
        }
        if (!res.ok) {
          return {
            ok: false,
            code: "server_error",
            message: `Sync pull failed (${res.status}).`,
          };
        }
        const data = (await res.json()) as { snapshot: ProgressSnapshot | null };
        return { ok: true, snapshot: data.snapshot ?? null };
      } catch (error) {
        return {
          ok: false,
          code: "offline",
          message: error instanceof Error ? error.message : "Network unavailable.",
        };
      }
    },

    async pushSnapshot(snapshot: ProgressSnapshot): Promise<CloudPushResult> {
      if (typeof navigator !== "undefined" && navigator.onLine === false) {
        return {
          ok: false,
          code: "offline",
          message: "Device is offline.",
        };
      }
      try {
        const res = await fetchImpl("/api/sync/progress", {
          method: "PUT",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ snapshot }),
        });
        if (res.status === 401) {
          return { ok: false, code: "unauthorized", message: "Not authenticated." };
        }
        if (!res.ok) {
          return {
            ok: false,
            code: "server_error",
            message: `Sync push failed (${res.status}).`,
          };
        }
        const data = (await res.json()) as { syncedAt?: string };
        return { ok: true, syncedAt: data.syncedAt ?? new Date().toISOString() };
      } catch (error) {
        return {
          ok: false,
          code: "offline",
          message: error instanceof Error ? error.message : "Network unavailable.",
        };
      }
    },
  };
}

export interface SyncCoordinator {
  getStatus(): SyncStatus;
  getLastSyncedAt(): string | null;
  getLastError(): string | null;
  mergeOnLogin(
    localSnapshot: ProgressSnapshot,
  ): Promise<{ ok: boolean; snapshot: ProgressSnapshot; status: SyncStatus; error?: string }>;
  schedulePush(snapshot: ProgressSnapshot): void;
  flushPush(
    snapshot: ProgressSnapshot,
  ): Promise<{ ok: boolean; status: SyncStatus; error?: string }>;
  flushPending(): Promise<{ ok: boolean; status: SyncStatus; error?: string }>;
  retry(): Promise<{ ok: boolean; status: SyncStatus; error?: string }>;
  dispose(): void;
}

export function createSyncCoordinator(options: {
  adapter: CloudProgressAdapter | null;
  debounceMs?: number;
  onStatusChange?: (status: SyncStatus, meta: { lastSyncedAt: string | null; error: string | null }) => void;
}): SyncCoordinator {
  const { adapter, debounceMs = 1200, onStatusChange } = options;

  let status: SyncStatus = adapter ? "synced" : "local-only";
  let lastSyncedAt: string | null = null;
  let lastError: string | null = null;
  let pendingSnapshot: ProgressSnapshot | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let inFlight: Promise<{ ok: boolean; status: SyncStatus; error?: string }> | null = null;

  function setStatus(next: SyncStatus, error: string | null = null) {
    status = next;
    lastError = error;
    onStatusChange?.(status, { lastSyncedAt, error: lastError });
  }

  function clearTimer() {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  }

  async function executePush(
    snapshot: ProgressSnapshot,
  ): Promise<{ ok: boolean; status: SyncStatus; error?: string }> {
    if (!adapter) {
      setStatus("local-only", null);
      return { ok: true, status: "local-only" };
    }

    pendingSnapshot = snapshot;
    setStatus("syncing", null);

    const result = await adapter.pushSnapshot(snapshot);
    if (result.ok) {
      lastSyncedAt = result.syncedAt;
      if (pendingSnapshot === snapshot) {
        pendingSnapshot = null;
      }
      setStatus("synced", null);
      return { ok: true, status: "synced" };
    }

    const nextStatus: SyncStatus = result.code === "offline" ? "pending" : "error";
    setStatus(nextStatus, result.message);
    return { ok: false, status: nextStatus, error: result.message };
  }

  async function flushPush(
    snapshot: ProgressSnapshot,
  ): Promise<{ ok: boolean; status: SyncStatus; error?: string }> {
    clearTimer();
    if (!adapter) {
      setStatus("local-only", null);
      return { ok: true, status: "local-only" };
    }
    const promise = executePush(snapshot);
    inFlight = promise;
    const outcome = await promise;
    if (inFlight === promise) {
      inFlight = null;
    }
    return outcome;
  }

  function schedulePush(snapshot: ProgressSnapshot) {
    if (!adapter) {
      setStatus("local-only", null);
      return;
    }
    pendingSnapshot = snapshot;
    clearTimer();
    setStatus("pending", null);
    timer = setTimeout(() => {
      timer = null;
      if (pendingSnapshot) {
        void flushPush(pendingSnapshot);
      }
    }, debounceMs);
  }

  async function flushPending(): Promise<{
    ok: boolean;
    status: SyncStatus;
    error?: string;
  }> {
    if (!adapter) {
      setStatus("local-only", null);
      return { ok: true, status: "local-only" };
    }
    clearTimer();
    if (pendingSnapshot) {
      return flushPush(pendingSnapshot);
    }
    if (inFlight) {
      return inFlight;
    }
    return { ok: true, status };
  }

  async function mergeOnLogin(localSnapshot: ProgressSnapshot): Promise<{
    ok: boolean;
    snapshot: ProgressSnapshot;
    status: SyncStatus;
    error?: string;
  }> {
    if (!adapter) {
      setStatus("local-only", null);
      return { ok: true, snapshot: localSnapshot, status: "local-only" };
    }

    pendingSnapshot = localSnapshot;
    setStatus("syncing", null);

    const pulled = await adapter.pullSnapshot();
    if (!pulled.ok) {
      const nextStatus: SyncStatus = pulled.code === "offline" ? "pending" : "error";
      setStatus(nextStatus, pulled.message);
      return {
        ok: false,
        snapshot: localSnapshot,
        status: nextStatus,
        error: pulled.message,
      };
    }

    const merged = pulled.snapshot
      ? mergeProgressSnapshots(pulled.snapshot, localSnapshot)
      : localSnapshot;

    const pushResult = await flushPush(merged);
    return {
      ok: pushResult.ok,
      snapshot: merged,
      status: pushResult.status,
      ...(pushResult.error ? { error: pushResult.error } : {}),
    };
  }

  async function retry(): Promise<{
    ok: boolean;
    status: SyncStatus;
    error?: string;
  }> {
    if (!adapter) {
      setStatus("local-only", null);
      return { ok: true, status: "local-only" };
    }
    if (pendingSnapshot) {
      return flushPush(pendingSnapshot);
    }
    setStatus("synced", null);
    return { ok: true, status: "synced" };
  }

  return {
    getStatus: () => status,
    getLastSyncedAt: () => lastSyncedAt,
    getLastError: () => lastError,
    mergeOnLogin,
    schedulePush,
    flushPush,
    flushPending,
    retry,
    dispose: () => {
      clearTimer();
    },
  };
}
