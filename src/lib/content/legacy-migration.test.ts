import { describe, expect, it } from "vitest";
import { parseBackupJson, mergeProgressSnapshots, serializeBackup } from "@/lib/backup";
import { createDefaultSnapshot, createStorageRepository, type KeyValueStore } from "@/lib/storage";
import { snapshotToSupabaseRows, supabaseRowsToSnapshot } from "@/lib/supabase/mapper";
import {
  LEGACY_UNIT_ID_MAP,
  migrateLegacyProgressSnapshot,
  resolveCanonicalUnitId,
} from "./legacy-migration";

function createMemoryStore(): KeyValueStore {
  const map = new Map<string, string>();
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

describe("legacy unit migration", () => {
  it("maps all 12 legacy n5-u01..u12 IDs to canonical n5-s0..s6 IDs", () => {
    expect(Object.keys(LEGACY_UNIT_ID_MAP)).toHaveLength(12);
    expect(resolveCanonicalUnitId("n5-u01-perkenalan-harian")).toBe("n5-s1-u01-self-intro");
    expect(resolveCanonicalUnitId("n5-u12-sifat-deskripsi-ulasan")).toBe("n5-s3-r01-description-check");
    expect(resolveCanonicalUnitId("n5-s0-u01-sounds-rhythm")).toBe("n5-s0-u01-sounds-rhythm");
  });

  it("merges legacy and canonical progress idempotently without losing data", () => {
    const snapshot = createDefaultSnapshot("Asia/Jakarta");
    snapshot.unitProgress = {
      "n5-u01-perkenalan-harian": {
        unitId: "n5-u01-perkenalan-harian",
        completedItemIds: ["vocab-a", "vocab-b"],
        miniCheckBestScore: 70,
        miniCheckAttempts: 1,
        completedAt: "2026-10-01T00:00:00.000Z",
        lastVisitedAt: "2026-10-01T00:00:00.000Z",
      },
      "n5-s1-u01-self-intro": {
        unitId: "n5-s1-u01-self-intro",
        completedItemIds: ["vocab-b", "vocab-c"],
        miniCheckBestScore: 90,
        miniCheckAttempts: 2,
        completedAt: "2026-10-05T00:00:00.000Z",
        lastVisitedAt: "2026-10-06T00:00:00.000Z",
      },
    };
    snapshot.wrongAnswers = {
      "n5-u01-mini-q1": {
        questionId: "n5-u01-mini-q1",
        source: "unit",
        wrongCount: 2,
        lastWrongAt: "2026-10-02T00:00:00.000Z",
        resolved: false,
      },
    };

    const once = migrateLegacyProgressSnapshot(snapshot);
    const twice = migrateLegacyProgressSnapshot(once);

    expect(once.unitProgress["n5-u01-perkenalan-harian"]).toBeUndefined();
    expect(once.unitProgress["n5-s1-u01-self-intro"]).toEqual({
      unitId: "n5-s1-u01-self-intro",
      completedItemIds: ["vocab-a", "vocab-b", "vocab-c"],
      miniCheckBestScore: 90,
      miniCheckAttempts: 2,
      completedAt: "2026-10-01T00:00:00.000Z",
      lastVisitedAt: "2026-10-06T00:00:00.000Z",
    });
    expect(once.wrongAnswers["n5-u01-mini-q1"].wrongCount).toBe(2);
    expect(twice).toBe(once);
  });

  it("migrates legacy IDs on storage hydration, backup import/merge, and Supabase row mapping", () => {
    const legacy = createDefaultSnapshot("Asia/Jakarta");
    legacy.unitProgress["n5-u04-angka-waktu-kalender"] = {
      unitId: "n5-u04-angka-waktu-kalender",
      completedItemIds: ["kanji-ichi"],
      miniCheckBestScore: 80,
      miniCheckAttempts: 1,
      completedAt: "2026-10-03T00:00:00.000Z",
      lastVisitedAt: "2026-10-03T00:00:00.000Z",
    };

    // Storage hydration
    const store = createMemoryStore();
    const repo = createStorageRepository(store);
    store.setItem("hibi.progress.v2", JSON.stringify(legacy));
    const loaded = repo.load();
    expect(loaded.ok).toBe(true);
    if (loaded.ok) {
      expect(loaded.data.unitProgress["n5-s1-u03-numbers-prices"]?.miniCheckBestScore).toBe(80);
    }

    // Backup parse + merge
    const rawBackup = serializeBackup(legacy, "2026-10-04T00:00:00.000Z");
    const parsedBackup = parseBackupJson(rawBackup);
    expect(parsedBackup.ok).toBe(true);
    if (parsedBackup.ok) {
      expect(parsedBackup.data.unitProgress["n5-s1-u03-numbers-prices"]?.completedItemIds).toEqual(["kanji-ichi"]);
    }
    const merged = mergeProgressSnapshots(createDefaultSnapshot("Asia/Jakarta"), legacy);
    expect(merged.unitProgress["n5-s1-u03-numbers-prices"]?.completedItemIds).toEqual(["kanji-ichi"]);

    // Supabase row mapping
    const rows = snapshotToSupabaseRows("user-1", legacy, "2026-10-04T00:00:00.000Z");
    const roundTripped = supabaseRowsToSnapshot(rows);
    expect(roundTripped.unitProgress["n5-s1-u03-numbers-prices"]?.completedItemIds).toEqual(["kanji-ichi"]);
    expect(roundTripped.unitProgress["n5-u04-angka-waktu-kalender"]).toBeUndefined();
  });
});
