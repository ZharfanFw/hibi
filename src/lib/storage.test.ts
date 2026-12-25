import { describe, expect, it } from "vitest";
import {
  STORAGE_KEY,
  STORAGE_SCHEMA_VERSION,
  createDefaultSnapshot,
  createStorageRepository,
  type KeyValueStore,
} from "./storage";

function createMemoryStore(initial: Record<string, string> = {}): KeyValueStore {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

describe("storage repository", () => {
  it("returns default snapshot with all expected sections when store is empty", () => {
    const repo = createStorageRepository(createMemoryStore());
    const result = repo.load();

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.data).toEqual(createDefaultSnapshot());
    expect(result.data.schemaVersion).toBe(STORAGE_SCHEMA_VERSION);
    expect(result.data.learningStates).toEqual({});
    expect(result.data.srsCards).toEqual({});
    expect(result.data.wrongAnswers).toEqual({});
    expect(result.data.examAttempts).toEqual([]);
    expect(result.data.bookmarks).toEqual([]);
    expect(result.data.preferences).toEqual({
      locale: "id",
      theme: "system",
      showFurigana: true,
      showRomaji: true,
      dailyGoal: { kind: "minutes", target: 10 },
    });
    expect(result.data.unitProgress).toEqual({});
    expect(result.data.dailyActivity).toEqual({});
    expect(result.data.badges).toEqual({});
    expect(result.data.streak).toEqual({
      timezone: "UTC",
      activeDates: [],
      frozenDates: [],
      freezeTokensRemaining: 2,
      lastFreezeReplenishedWeek: "",
    });
    expect(result.data.onboarding).toEqual({});
  });

  it("persists and reloads updated preferences without losing other sections", () => {
    const store = createMemoryStore();
    const repo = createStorageRepository(store);

    const saved = repo.updatePreferences({
      theme: "dark",
      showFurigana: false,
      showRomaji: false,
      locale: "en",
      dailyGoal: { kind: "cards", target: 20 },
    });

    expect(saved.ok).toBe(true);
    const reloaded = repo.load();
    expect(reloaded.ok).toBe(true);
    if (!reloaded.ok) return;

    expect(reloaded.data.preferences).toEqual({
      locale: "en",
      theme: "dark",
      showFurigana: false,
      showRomaji: false,
      dailyGoal: { kind: "cards", target: 20 },
    });
    expect(reloaded.data.examAttempts).toEqual([]);
  });

  it("returns a recoverable error when stored JSON is corrupted", () => {
    const store = createMemoryStore({ [STORAGE_KEY]: "{not-valid-json" });
    const repo = createStorageRepository(store);

    const result = repo.load();
    expect(result.ok).toBe(false);
    if (result.ok) return;

    expect(result.error.code).toBe("corrupt_data");
  });

  it("returns a recoverable error when schemaVersion does not match", () => {
    const store = createMemoryStore({
      [STORAGE_KEY]: JSON.stringify({
        ...createDefaultSnapshot(),
        schemaVersion: 999,
      }),
    });
    const repo = createStorageRepository(store);

    const result = repo.load();
    expect(result.ok).toBe(false);
    if (result.ok) return;

    expect(result.error.code).toBe("incompatible_version");
  });

  it("migrates legacy v1 data to v2 without losing existing progress", () => {
    const v1 = {
      schemaVersion: 1,
      learningStates: { "kanji-n5-mizu": "mastered" },
      srsCards: {
        "kanji-n5-mizu": {
          repetitions: 2,
          intervalDays: 6,
          easeFactor: 2.5,
          dueAt: "2026-12-26T06:00:00.000Z",
          lastReviewedAt: "2026-12-20T06:00:00.000Z",
          lapses: 0,
        },
      },
      wrongAnswers: {
        "dokkai-n5-1-q1": {
          questionId: "dokkai-n5-1-q1",
          source: "dokkai",
          wrongCount: 2,
          lastWrongAt: "2026-12-20T05:00:00.000Z",
          resolved: false,
        },
      },
      examAttempts: [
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
      ],
      bookmarks: ["kanji-n5-mizu"],
      preferences: {
        locale: "en",
        theme: "dark",
        showFurigana: false,
        showRomaji: true,
      },
    };
    const store = createMemoryStore({
      "hibi.progress.v1": JSON.stringify(v1),
    });
    const repo = createStorageRepository(store);

    const result = repo.load();
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.data.schemaVersion).toBe(2);
    expect(result.data.learningStates).toEqual(v1.learningStates);
    expect(result.data.srsCards).toEqual(v1.srsCards);
    expect(result.data.wrongAnswers).toEqual(v1.wrongAnswers);
    expect(result.data.examAttempts).toEqual(v1.examAttempts);
    expect(result.data.bookmarks).toEqual(v1.bookmarks);
    expect(result.data.preferences).toEqual({
      ...v1.preferences,
      dailyGoal: { kind: "minutes", target: 10 },
    });
    expect(result.data.unitProgress).toEqual({});
    expect(result.data.streak.freezeTokensRemaining).toBe(2);
    expect(result.data.dailyActivity).toEqual({});
    expect(result.data.badges).toEqual({});
    expect(result.data.onboarding).toEqual({});

    const persisted = JSON.parse(store.getItem(STORAGE_KEY) ?? "{}");
    expect(persisted.schemaVersion).toBe(2);
  });

  it("supports unit as a wrong-answer source", () => {
    const repo = createStorageRepository(createMemoryStore());
    const result = repo.recordWrongAnswer(
      "unit-n5-01-q1",
      "unit",
      "2026-12-20T02:00:00.000Z",
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.wrongAnswers["unit-n5-01-q1"].source).toBe("unit");
  });

  it("returns write_failed error when underlying store throws", () => {
    const failingStore: KeyValueStore = {
      getItem: () => null,
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
      removeItem: () => {},
    };
    const repo = createStorageRepository(failingStore);

    const result = repo.updatePreferences({ theme: "dark" });
    expect(result.ok).toBe(false);
    if (result.ok) return;

    expect(result.error.code).toBe("write_failed");
  });

  it("does not overwrite corrupted data when updatePreferences is called", () => {
    const rawCorrupt = "{not-valid-json";
    const store = createMemoryStore({ [STORAGE_KEY]: rawCorrupt });
    const repo = createStorageRepository(store);

    const result = repo.updatePreferences({ theme: "dark" });
    expect(result.ok).toBe(false);
    if (result.ok) return;

    expect(result.error.code).toBe("corrupt_data");
    expect(store.getItem(STORAGE_KEY)).toBe(rawCorrupt);
  });

  it("clears persisted snapshot on reset", () => {
    const store = createMemoryStore();
    const repo = createStorageRepository(store);

    repo.updatePreferences({ theme: "dark" });
    const resetResult = repo.reset();
    expect(resetResult.ok).toBe(true);

    const loaded = repo.load();
    expect(loaded.ok).toBe(true);
    if (!loaded.ok) return;

    expect(loaded.data.preferences.theme).toBe("system");
  });

  it("persists optional activeTrack and stays backward-compatible when omitted", () => {
    const store = createMemoryStore();
    const repo = createStorageRepository(store);

    const initial = repo.load();
    expect(initial.ok).toBe(true);
    if (!initial.ok) return;
    expect(initial.data.preferences.activeTrack).toBeUndefined();

    const updated = repo.updatePreferences({ activeTrack: "jlpt-n4" });
    expect(updated.ok).toBe(true);
    if (!updated.ok) return;
    expect(updated.data.preferences.activeTrack).toBe("jlpt-n4");

    const reloaded = repo.load();
    expect(reloaded.ok).toBe(true);
    if (!reloaded.ok) return;
    expect(reloaded.data.preferences.activeTrack).toBe("jlpt-n4");

    const legacyV2 = createDefaultSnapshot();
    store.setItem(STORAGE_KEY, JSON.stringify(legacyV2));
    const fromLegacyV2 = repo.load();
    expect(fromLegacyV2.ok).toBe(true);
    if (!fromLegacyV2.ok) return;
    expect(fromLegacyV2.data.preferences.activeTrack).toBeUndefined();

    const invalid = createDefaultSnapshot();
    store.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...invalid,
        preferences: { ...invalid.preferences, activeTrack: "jlpt-n1" },
      }),
    );
    const rejected = repo.load();
    expect(rejected.ok).toBe(false);
    if (rejected.ok) return;
    expect(rejected.error.code).toBe("invalid_schema");
  });

  it("records wrong answers and increments wrongCount on repeated mistakes", () => {
    const store = createMemoryStore();
    const repo = createStorageRepository(store);

    const first = repo.recordWrongAnswer(
      "dokkai-n5-1-q1",
      "dokkai",
      "2026-12-20T02:00:00.000Z",
    );
    expect(first.ok).toBe(true);
    if (!first.ok) return;

    expect(first.data.wrongAnswers["dokkai-n5-1-q1"]).toEqual({
      questionId: "dokkai-n5-1-q1",
      source: "dokkai",
      wrongCount: 1,
      lastWrongAt: "2026-12-20T02:00:00.000Z",
      resolved: false,
    });

    const second = repo.recordWrongAnswer(
      "dokkai-n5-1-q1",
      "dokkai",
      "2026-12-20T02:05:00.000Z",
    );
    expect(second.ok).toBe(true);
    if (!second.ok) return;

    expect(second.data.wrongAnswers["dokkai-n5-1-q1"]).toEqual({
      questionId: "dokkai-n5-1-q1",
      source: "dokkai",
      wrongCount: 2,
      lastWrongAt: "2026-12-20T02:05:00.000Z",
      resolved: false,
    });
  });

  it("resets resolved to false when a previously resolved question is answered wrong again", () => {
    const store = createMemoryStore();
    const repo = createStorageRepository(store);

    const seeded = createDefaultSnapshot();
    seeded.wrongAnswers["dokkai-n5-1-q1"] = {
      questionId: "dokkai-n5-1-q1",
      source: "dokkai",
      wrongCount: 1,
      lastWrongAt: "2026-12-19T10:00:00.000Z",
      resolved: true,
    };
    repo.save(seeded);

    const updated = repo.recordWrongAnswer(
      "dokkai-n5-1-q1",
      "dokkai",
      "2026-12-20T02:10:00.000Z",
    );
    expect(updated.ok).toBe(true);
    if (!updated.ok) return;

    expect(updated.data.wrongAnswers["dokkai-n5-1-q1"]).toEqual({
      questionId: "dokkai-n5-1-q1",
      source: "dokkai",
      wrongCount: 2,
      lastWrongAt: "2026-12-20T02:10:00.000Z",
      resolved: false,
    });
  });
});
