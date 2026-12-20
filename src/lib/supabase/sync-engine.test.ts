import { describe, expect, it, vi } from "vitest";
import { createDefaultSnapshot, type ProgressSnapshot } from "@/lib/storage";
import {
  getSupabaseConfig,
  isSupabaseConfigured,
  sanitizeRedirectPath,
} from "./config";
import { snapshotToSupabaseRows, supabaseRowsToSnapshot } from "./mapper";
import {
  createMemoryCloudAdapter,
  createSyncCoordinator,
} from "./sync-engine";

function buildRichSnapshot(overrides: Partial<ProgressSnapshot> = {}): ProgressSnapshot {
  const base = createDefaultSnapshot();
  return {
    ...base,
    learningStates: {
      "kana-h-a": "mastered",
      "vocab-ohayou": "learning",
    },
    srsCards: {
      "vocab-ohayou": {
        repetitions: 2,
        intervalDays: 6,
        easeFactor: 2.5,
        dueAt: "2026-12-27T00:00:00.000Z",
        lastReviewedAt: "2026-12-21T00:00:00.000Z",
        lapses: 0,
      },
    },
    wrongAnswers: {
      "q-unit-1": {
        questionId: "q-unit-1",
        source: "unit",
        wrongCount: 2,
        lastWrongAt: "2026-12-20T12:00:00.000Z",
        resolved: false,
      },
    },
    examAttempts: [
      {
        attemptId: "att-1",
        packageId: "jlpt-n5-mini",
        examType: "jlpt",
        mode: "practice",
        withoutListening: true,
        rawCorrect: 8,
        rawTotal: 10,
        estimatedScore: 144,
        scaleMax: 180,
        passedEstimate: true,
        completedAt: "2026-12-20T10:00:00.000Z",
      },
    ],
    bookmarks: ["kana-h-a", "kanji-nichi"],
    preferences: {
      locale: "id",
      theme: "dark",
      showFurigana: true,
      showRomaji: false,
      dailyGoal: { kind: "cards", target: 20 },
    },
    unitProgress: {
      "n5-u01-greetings": {
        unitId: "n5-u01-greetings",
        completedItemIds: ["vocab-ohayou"],
        miniCheckBestScore: 80,
        miniCheckAttempts: 2,
        completedAt: "2026-12-20T11:00:00.000Z",
        lastVisitedAt: "2026-12-20T11:05:00.000Z",
      },
    },
    streak: {
      timezone: "Asia/Jakarta",
      activeDates: ["2026-12-19", "2026-12-20"],
      frozenDates: ["2026-12-18"],
      freezeTokensRemaining: 1,
      lastFreezeReplenishedWeek: "2026-W51",
    },
    dailyActivity: {
      "2026-12-20": {
        actions: 4,
        minutesEstimate: 12,
        cardsReviewed: 5,
      },
    },
    badges: {
      "unit-n5-01": {
        badgeId: "unit-n5-01",
        unlockedAt: "2026-12-20T11:00:00.000Z",
      },
    },
    onboarding: {
      startedAt: "2026-12-18T08:00:00.000Z",
      lastRoute: "/id/learn",
    },
    ...overrides,
  };
}

describe("supabase config helpers", () => {
  it("disables cloud cleanly when env vars are missing or blank", () => {
    expect(getSupabaseConfig({})).toBeNull();
    expect(
      getSupabaseConfig({
        NEXT_PUBLIC_SUPABASE_URL: "   ",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "key",
      }),
    ).toBeNull();
    expect(
      isSupabaseConfigured({
        NEXT_PUBLIC_SUPABASE_URL: "https://demo.supabase.co/",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key",
      }),
    ).toBe(true);
    expect(
      getSupabaseConfig({
        NEXT_PUBLIC_SUPABASE_URL: "https://demo.supabase.co/",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key",
      }),
    ).toEqual({
      url: "https://demo.supabase.co",
      anonKey: "anon-key",
    });
  });

  it("sanitizes OAuth redirect paths to same-origin relative routes", () => {
    expect(sanitizeRedirectPath("/id/learn", "/id")).toBe("/id/learn");
    expect(sanitizeRedirectPath("https://evil.example/phish", "/id")).toBe("/id");
    expect(sanitizeRedirectPath("//evil.example", "/id")).toBe("/id");
    expect(sanitizeRedirectPath(null, "/en/learn")).toBe("/en/learn");
  });
});

describe("supabase relational mapper", () => {
  it("round-trips a full v2 ProgressSnapshot through relational rows", () => {
    const snapshot = buildRichSnapshot();
    const rows = snapshotToSupabaseRows("user-123", snapshot, "2026-12-21T01:00:00.000Z");

    expect(rows.userProfile?.user_id).toBe("user-123");
    expect(rows.srsCards[0].ease_factor).toBeGreaterThanOrEqual(1.3);
    expect(rows.wrongAnswers[0].source).toBe("unit");
    expect(rows.dailyActivity[0].freeze_used).toBe(false);

    const reconstructed = supabaseRowsToSnapshot(rows);
    expect(reconstructed).toEqual(snapshot);
  });
});

describe("sync coordinator & guest-first merge", () => {
  it("stays local-only when cloud adapter is null (env unconfigured)", async () => {
    const statusChanges: string[] = [];
    const coordinator = createSyncCoordinator({
      adapter: null,
      debounceMs: 50,
      onStatusChange: (status) => statusChanges.push(status),
    });

    const local = buildRichSnapshot();
    const merged = await coordinator.mergeOnLogin(local);
    expect(merged.ok).toBe(true);
    expect(merged.snapshot).toEqual(local);
    expect(coordinator.getStatus()).toBe("local-only");

    coordinator.schedulePush(local);
    await coordinator.flushPending();
    expect(coordinator.getStatus()).toBe("local-only");
    expect(statusChanges.every((s) => s === "local-only")).toBe(true);
  });

  it("merges local guest progress non-destructively with remote snapshot on first login", async () => {
    const remote = buildRichSnapshot({
      learningStates: {
        "kana-h-a": "learning",
        "kana-h-i": "mastered",
      },
      bookmarks: ["kana-h-i"],
      examAttempts: [
        {
          attemptId: "att-1",
          packageId: "jlpt-n5-mini",
          examType: "jlpt",
          mode: "practice",
          withoutListening: true,
          rawCorrect: 8,
          rawTotal: 10,
          estimatedScore: 144,
          scaleMax: 180,
          passedEstimate: true,
          completedAt: "2026-12-20T10:00:00.000Z",
        },
        {
          attemptId: "att-remote",
          packageId: "jft-basic-mini",
          examType: "jft",
          mode: "exam",
          withoutListening: true,
          rawCorrect: 9,
          rawTotal: 10,
          estimatedScore: 220,
          scaleMax: 250,
          passedEstimate: true,
          completedAt: "2026-12-19T10:00:00.000Z",
        },
      ],
      unitProgress: {
        "n5-u01-greetings": {
          unitId: "n5-u01-greetings",
          completedItemIds: ["vocab-konnichiwa"],
          miniCheckBestScore: 90,
          miniCheckAttempts: 1,
          lastVisitedAt: "2026-12-19T11:05:00.000Z",
        },
      },
      streak: {
        timezone: "Asia/Jakarta",
        activeDates: ["2026-12-17", "2026-12-19"],
        frozenDates: [],
        freezeTokensRemaining: 2,
        lastFreezeReplenishedWeek: "2026-W51",
      },
      badges: {
        "hiragana-complete": {
          badgeId: "hiragana-complete",
          unlockedAt: "2026-12-19T12:00:00.000Z",
        },
      },
    });

    const local = buildRichSnapshot();
    const adapter = createMemoryCloudAdapter({ initialSnapshot: remote });
    const coordinator = createSyncCoordinator({
      adapter,
      debounceMs: 50,
    });

    const result = await coordinator.mergeOnLogin(local);
    expect(result.ok).toBe(true);
    expect(coordinator.getStatus()).toBe("synced");

    const merged = result.snapshot;
    expect(merged.learningStates["kana-h-a"]).toBe("mastered");
    expect(merged.learningStates["kana-h-i"]).toBe("mastered");
    expect(new Set(merged.bookmarks)).toEqual(
      new Set(["kana-h-a", "kana-h-i", "kanji-nichi"]),
    );
    expect(merged.examAttempts).toHaveLength(2);
    expect(merged.unitProgress["n5-u01-greetings"].miniCheckBestScore).toBe(90);
    expect(
      new Set(merged.unitProgress["n5-u01-greetings"].completedItemIds),
    ).toEqual(new Set(["vocab-ohayou", "vocab-konnichiwa"]));
    expect(merged.streak.activeDates).toEqual([
      "2026-12-17",
      "2026-12-19",
      "2026-12-20",
    ]);
    expect(Object.keys(merged.badges).sort()).toEqual([
      "hiragana-complete",
      "unit-n5-01",
    ]);

    const storedRemote = await adapter.pullSnapshot();
    expect(storedRemote.ok).toBe(true);
    if (storedRemote.ok) {
      expect(storedRemote.snapshot).toEqual(merged);
    }
  });

  it("debounces regular writes and flushes immediately on demand", async () => {
    vi.useFakeTimers();
    const adapter = createMemoryCloudAdapter();
    const pushSpy = vi.spyOn(adapter, "pushSnapshot");
    const coordinator = createSyncCoordinator({
      adapter,
      debounceMs: 200,
    });

    const first = buildRichSnapshot({ bookmarks: ["kana-h-a"] });
    const second = buildRichSnapshot({ bookmarks: ["kana-h-a", "kana-h-i"] });

    coordinator.schedulePush(first);
    coordinator.schedulePush(second);
    expect(pushSpy).not.toHaveBeenCalled();
    expect(coordinator.getStatus()).toBe("pending");

    await vi.advanceTimersByTimeAsync(200);
    expect(pushSpy).toHaveBeenCalledTimes(1);
    expect(pushSpy).toHaveBeenCalledWith(second);
    expect(coordinator.getStatus()).toBe("synced");

    const immediate = buildRichSnapshot({ bookmarks: ["kana-h-u"] });
    const res = await coordinator.flushPush(immediate);
    expect(res.ok).toBe(true);
    expect(pushSpy).toHaveBeenCalledTimes(2);
    expect(pushSpy).toHaveBeenLastCalledWith(immediate);

    vi.useRealTimers();
  });

  it("marks status pending when offline and recovers cleanly on retry", async () => {
    const adapter = createMemoryCloudAdapter({ failMode: "offline" });
    const coordinator = createSyncCoordinator({
      adapter,
      debounceMs: 50,
    });

    const snapshot = buildRichSnapshot();
    const failed = await coordinator.flushPush(snapshot);
    expect(failed.ok).toBe(false);
    expect(coordinator.getStatus()).toBe("pending");

    adapter.setFailMode(null);
    const recovered = await coordinator.retry();
    expect(recovered.ok).toBe(true);
    expect(coordinator.getStatus()).toBe("synced");
  });

  it("marks status error on server failure and preserves pending snapshot for retry", async () => {
    const adapter = createMemoryCloudAdapter({ failMode: "server_error" });
    const coordinator = createSyncCoordinator({
      adapter,
      debounceMs: 50,
    });

    const snapshot = buildRichSnapshot();
    const failed = await coordinator.flushPush(snapshot);
    expect(failed.ok).toBe(false);
    expect(coordinator.getStatus()).toBe("error");

    adapter.setFailMode(null);
    const recovered = await coordinator.retry();
    expect(recovered.ok).toBe(true);
    expect(coordinator.getStatus()).toBe("synced");
  });
});
