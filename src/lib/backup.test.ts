import { describe, expect, it } from "vitest";
import { STORAGE_SCHEMA_VERSION, createDefaultSnapshot } from "./storage";
import {
  backupToSnapshot,
  createBackupPayload,
  mergeProgressSnapshots,
  parseBackupJson,
  serializeBackup,
  summarizeBackup,
} from "./backup";

describe("progress backup export/import", () => {
  const exportedAt = "2026-12-20T06:30:00.000Z";

  it("round-trips a full snapshot through export, parse, and restore", () => {
    const snapshot = createDefaultSnapshot();
    snapshot.learningStates = {
      "kanji-n5-mizu": "learning",
      "kana-h-a": "mastered",
    };
    snapshot.srsCards = {
      "kanji-n5-mizu": {
        repetitions: 2,
        intervalDays: 6,
        easeFactor: 2.5,
        dueAt: "2026-12-26T06:00:00.000Z",
        lastReviewedAt: "2026-12-20T06:00:00.000Z",
        lapses: 0,
      },
    };
    snapshot.wrongAnswers = {
      "dokkai-n5-1-q1": {
        questionId: "dokkai-n5-1-q1",
        source: "dokkai",
        wrongCount: 2,
        lastWrongAt: "2026-12-20T05:00:00.000Z",
        resolved: false,
      },
    };
    snapshot.examAttempts = [
      {
        attemptId: "att-1",
        packageId: "jlpt-n5-mini",
        examType: "jlpt",
        mode: "exam",
        withoutListening: true,
        rawCorrect: 8,
        rawTotal: 10,
        estimatedScore: 144,
        scaleMax: 180,
        passedEstimate: true,
        completedAt: "2026-12-20T04:00:00.000Z",
      },
    ];
    snapshot.bookmarks = ["kanji-n5-mizu", "vocab-n5-taberu"];
    snapshot.preferences = {
      locale: "en",
      theme: "dark",
      showFurigana: false,
      showRomaji: false,
      dailyGoal: { kind: "cards", target: 20 },
    };
    snapshot.unitProgress = {
      "n5-u01-greetings": {
        unitId: "n5-u01-greetings",
        completedItemIds: ["kanji-n5-mizu"],
        miniCheckBestScore: 80,
        miniCheckAttempts: 2,
        completedAt: "2026-12-20T03:00:00.000Z",
        lastVisitedAt: "2026-12-20T04:00:00.000Z",
      },
    };
    snapshot.streak = {
      timezone: "Asia/Jakarta",
      activeDates: ["2026-12-19", "2026-12-20"],
      frozenDates: ["2026-12-18"],
      freezeTokensRemaining: 1,
      lastFreezeReplenishedWeek: "2026-W51",
    };
    snapshot.dailyActivity = {
      "2026-12-20": { actions: 3, minutesEstimate: 12, cardsReviewed: 8 },
    };
    snapshot.badges = {
      "streak-7": {
        badgeId: "streak-7",
        unlockedAt: "2026-12-20T06:00:00.000Z",
      },
    };
    snapshot.onboarding = {
      startedAt: "2026-12-01T00:00:00.000Z",
      lastRoute: "/id/learn",
    };

    const json = serializeBackup(snapshot, exportedAt);
    const parsed = parseBackupJson(json);

    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    expect(parsed.data.schemaVersion).toBe(STORAGE_SCHEMA_VERSION);
    expect(parsed.data.exportedAt).toBe(exportedAt);
    expect(backupToSnapshot(parsed.data)).toEqual(snapshot);
    expect(summarizeBackup(parsed.data)).toEqual({
      exportedAt,
      learningCount: 2,
      srsCount: 1,
      wrongCount: 1,
      examCount: 1,
      bookmarkCount: 2,
    });
  });

  it("rejects corrupted non-JSON backup files", () => {
    const result = parseBackupJson("{corrupt-backup");
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe("corrupt_data");
  });

  it("rejects backups with incompatible schemaVersion", () => {
    const payload = {
      ...createBackupPayload(createDefaultSnapshot(), exportedAt),
      schemaVersion: 99,
    };
    const result = parseBackupJson(JSON.stringify(payload));
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe("incompatible_version");
  });

  it("rejects backups missing required fields or containing invalid easeFactor", () => {
    const invalidMissing = {
      schemaVersion: STORAGE_SCHEMA_VERSION,
      exportedAt,
      learningStates: {},
    };
    const missingResult = parseBackupJson(JSON.stringify(invalidMissing));
    expect(missingResult.ok).toBe(false);
    if (!missingResult.ok) {
      expect(missingResult.error.code).toBe("invalid_schema");
    }

    const badEase = createBackupPayload(createDefaultSnapshot(), exportedAt);
    badEase.srsCards["kanji-n5-mizu"] = {
      repetitions: 1,
      intervalDays: 1,
      easeFactor: 1.1,
      dueAt: exportedAt,
      lapses: 0,
    };
    const badEaseResult = parseBackupJson(JSON.stringify(badEase));
    expect(badEaseResult.ok).toBe(false);
    if (!badEaseResult.ok) {
      expect(badEaseResult.error.code).toBe("invalid_schema");
    }

    const badDate = createBackupPayload(createDefaultSnapshot(), "not-a-date");
    const badDateResult = parseBackupJson(JSON.stringify(badDate));
    expect(badDateResult.ok).toBe(false);
    if (!badDateResult.ok) {
      expect(badDateResult.error.code).toBe("invalid_schema");
    }

    const extraKey = {
      ...createBackupPayload(createDefaultSnapshot(), exportedAt),
      unexpectedField: true,
    };
    const extraKeyResult = parseBackupJson(JSON.stringify(extraKey));
    expect(extraKeyResult.ok).toBe(false);
    if (!extraKeyResult.ok) {
      expect(extraKeyResult.error.code).toBe("invalid_schema");
    }
  });

  it("migrates legacy v1 backup payloads on parse", () => {
    const legacy = {
      schemaVersion: 1,
      exportedAt,
      learningStates: { "kana-h-a": "mastered" },
      srsCards: {},
      wrongAnswers: {},
      examAttempts: [],
      bookmarks: ["kana-h-a"],
      preferences: {
        locale: "id",
        theme: "light",
        showFurigana: false,
        showRomaji: false,
      },
    };
    const parsed = parseBackupJson(JSON.stringify(legacy));
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.data.schemaVersion).toBe(STORAGE_SCHEMA_VERSION);
    expect(parsed.data.exportedAt).toBe(exportedAt);
    expect(parsed.data.learningStates).toEqual(legacy.learningStates);
    expect(parsed.data.preferences.dailyGoal).toEqual({
      kind: "minutes",
      target: 10,
    });
    expect(parsed.data.badges).toEqual({});
  });

  it("merges v2 unit progress, streak, daily activity, badges, and onboarding deterministically", () => {
    const current = createDefaultSnapshot();
    current.unitProgress = {
      "n5-u01-greetings": {
        unitId: "n5-u01-greetings",
        completedItemIds: ["kanji-a", "vocab-a"],
        miniCheckBestScore: 70,
        miniCheckAttempts: 2,
        completedAt: "2026-12-20T05:00:00.000Z",
        lastVisitedAt: "2026-12-20T06:00:00.000Z",
      },
    };
    current.streak = {
      timezone: "Asia/Jakarta",
      activeDates: ["2026-12-19"],
      frozenDates: ["2026-12-18"],
      freezeTokensRemaining: 1,
      lastFreezeReplenishedWeek: "2026-W51",
    };
    current.dailyActivity = {
      "2026-12-19": { actions: 2, minutesEstimate: 5, cardsReviewed: 4 },
    };
    current.badges = {
      "streak-7": {
        badgeId: "streak-7",
        unlockedAt: "2026-12-20T06:00:00.000Z",
      },
    };
    current.onboarding = {
      startedAt: "2026-12-10T00:00:00.000Z",
      lastRoute: "/id/progress",
    };

    const incoming = createDefaultSnapshot();
    incoming.unitProgress = {
      "n5-u01-greetings": {
        unitId: "n5-u01-greetings",
        completedItemIds: ["vocab-b"],
        miniCheckBestScore: 90,
        miniCheckAttempts: 1,
        completedAt: "2026-12-19T05:00:00.000Z",
        lastVisitedAt: "2026-12-19T06:00:00.000Z",
      },
    };
    incoming.streak = {
      timezone: "Asia/Tokyo",
      activeDates: ["2026-12-18", "2026-12-20"],
      frozenDates: ["2026-12-17"],
      freezeTokensRemaining: 2,
      lastFreezeReplenishedWeek: "2026-W50",
    };
    incoming.dailyActivity = {
      "2026-12-19": { actions: 4, minutesEstimate: 3, cardsReviewed: 9 },
      "2026-12-20": { actions: 1, minutesEstimate: 10, cardsReviewed: 0 },
    };
    incoming.badges = {
      "streak-7": {
        badgeId: "streak-7",
        unlockedAt: "2026-12-19T06:00:00.000Z",
      },
      "kana-complete": {
        badgeId: "kana-complete",
        unlockedAt: "2026-12-20T08:00:00.000Z",
      },
    };
    incoming.onboarding = {
      startedAt: "2026-12-01T00:00:00.000Z",
      lastRoute: "/en/learn",
    };

    const merged = mergeProgressSnapshots(current, incoming);

    expect(merged.unitProgress["n5-u01-greetings"]).toEqual({
      unitId: "n5-u01-greetings",
      completedItemIds: ["kanji-a", "vocab-a", "vocab-b"],
      miniCheckBestScore: 90,
      miniCheckAttempts: 2,
      completedAt: "2026-12-19T05:00:00.000Z",
      lastVisitedAt: "2026-12-20T06:00:00.000Z",
    });
    expect(merged.streak.activeDates).toEqual([
      "2026-12-18",
      "2026-12-19",
      "2026-12-20",
    ]);
    expect(merged.streak.frozenDates).toEqual(["2026-12-17"]);
    expect(merged.dailyActivity).toEqual({
      "2026-12-19": { actions: 4, minutesEstimate: 5, cardsReviewed: 9 },
      "2026-12-20": { actions: 1, minutesEstimate: 10, cardsReviewed: 0 },
    });
    expect(merged.badges).toEqual({
      "kana-complete": {
        badgeId: "kana-complete",
        unlockedAt: "2026-12-20T08:00:00.000Z",
      },
      "streak-7": {
        badgeId: "streak-7",
        unlockedAt: "2026-12-19T06:00:00.000Z",
      },
    });
    expect(merged.onboarding).toEqual({
      startedAt: "2026-12-01T00:00:00.000Z",
      lastRoute: "/id/progress",
    });
    expect(mergeProgressSnapshots(current, incoming)).toEqual(merged);
  });

  it("merges incoming backup into current snapshot without dropping newer local progress", () => {
    const current = createDefaultSnapshot();
    current.learningStates = {
      "kana-h-a": "mastered",
      "kanji-n5-hi": "learning",
    };
    current.srsCards = {
      "kanji-n5-hi": {
        repetitions: 3,
        intervalDays: 15,
        easeFactor: 2.5,
        dueAt: "2027-01-05T00:00:00.000Z",
        lastReviewedAt: "2026-12-20T08:00:00.000Z",
        lapses: 0,
      },
    };
    current.bookmarks = ["kana-h-a"];
    current.preferences.theme = "dark";

    const incoming = createDefaultSnapshot();
    incoming.learningStates = {
      "kana-h-a": "learning",
      "kanji-n5-mizu": "learning",
    };
    incoming.srsCards = {
      "kanji-n5-hi": {
        repetitions: 1,
        intervalDays: 1,
        easeFactor: 2.3,
        dueAt: "2026-12-20T00:00:00.000Z",
        lastReviewedAt: "2026-12-19T08:00:00.000Z",
        lapses: 1,
      },
      "kanji-n5-mizu": {
        repetitions: 0,
        intervalDays: 0,
        easeFactor: 2.5,
        dueAt: "2026-12-20T05:00:00.000Z",
        lapses: 0,
      },
    };
    incoming.bookmarks = ["kana-h-a", "kanji-n5-mizu"];
    incoming.preferences.theme = "light";

    const merged = mergeProgressSnapshots(current, incoming);

    expect(merged.learningStates).toEqual({
      "kana-h-a": "mastered",
      "kanji-n5-hi": "learning",
      "kanji-n5-mizu": "learning",
    });
    expect(merged.srsCards["kanji-n5-hi"].repetitions).toBe(3);
    expect(merged.srsCards["kanji-n5-mizu"]).toBeDefined();
    expect(merged.bookmarks).toEqual(["kana-h-a", "kanji-n5-mizu"]);
    expect(merged.preferences.theme).toBe("dark");
  });
});
