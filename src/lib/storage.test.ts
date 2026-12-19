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
    });
  });

  it("persists and reloads updated preferences without losing other sections", () => {
    const store = createMemoryStore();
    const repo = createStorageRepository(store);

    const saved = repo.updatePreferences({
      theme: "dark",
      showFurigana: false,
      showRomaji: false,
      locale: "en",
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
