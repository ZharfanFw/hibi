import type {
  ProgressSnapshot,
  UnitProgressEntry,
  WrongAnswerEntry,
} from "@/lib/storage";

/**
 * Canonical mapping from legacy flat JLPT N5 unit IDs (`n5-u01..u12`)
 * to their successor IDs under the `Track → Stage → Unit` hierarchy.
 */
export const LEGACY_UNIT_ID_MAP: Readonly<Record<string, string>> = {
  "n5-u01-perkenalan-harian": "n5-s1-u01-self-intro",
  "n5-u02-sekolah-belajar": "n5-s2-u02-daily-verbs",
  "n5-u03-makanan-sifat-ajakan": "n5-s3-u01-i-na-adjectives",
  "n5-u04-angka-waktu-kalender": "n5-s1-u03-numbers-prices",
  "n5-u05-arah-posisi-tempat": "n5-s2-u01-places-existence",
  "n5-u06-keluarga-tubuh-orang": "n5-s4-u05-family-health-giving",
  "n5-u07-alam-cuaca-musim": "n5-s3-u02-past-and-reasons",
  "n5-u08-transportasi-kota": "n5-s2-u03-movement-transit",
  "n5-u09-belanja-harga-makan": "n5-s3-u03-compare-and-rank",
  "n5-u10-aktivitas-harian-kerja": "n5-s4-u01-te-form-engine",
  "n5-u11-belajar-komunikasi": "n5-s5-u03-opinions-quotes",
  "n5-u12-sifat-deskripsi-ulasan": "n5-s3-r01-description-check",
};

/**
 * Resolves a legacy unit ID to its canonical successor ID.
 * Returns the input unchanged if it is already canonical or unmapped.
 */
export function resolveCanonicalUnitId(unitId: string): string {
  return LEGACY_UNIT_ID_MAP[unitId] ?? unitId;
}

export function isLegacyUnitId(unitId: string): boolean {
  return Object.prototype.hasOwnProperty.call(LEGACY_UNIT_ID_MAP, unitId);
}

function getTimestampMs(iso: string | undefined): number {
  if (!iso) return 0;
  const ms = Date.parse(iso);
  return Number.isNaN(ms) ? 0 : ms;
}

function earliestTimestamp(
  a: string | undefined,
  b: string | undefined,
): string | undefined {
  if (!a) return b;
  if (!b) return a;
  return getTimestampMs(a) <= getTimestampMs(b) ? a : b;
}

function latestTimestamp(
  a: string | undefined,
  b: string | undefined,
): string | undefined {
  if (!a) return b;
  if (!b) return a;
  return getTimestampMs(a) >= getTimestampMs(b) ? a : b;
}

function mergeTwoUnitEntries(
  canonicalId: string,
  first: UnitProgressEntry,
  second: UnitProgressEntry,
): UnitProgressEntry {
  const scores = [first.miniCheckBestScore, second.miniCheckBestScore].filter(
    (score): score is number => score !== undefined,
  );
  const completedAt = earliestTimestamp(first.completedAt, second.completedAt);
  const lastVisitedAt = latestTimestamp(
    first.lastVisitedAt,
    second.lastVisitedAt,
  );

  return {
    unitId: canonicalId,
    completedItemIds: Array.from(
      new Set([...first.completedItemIds, ...second.completedItemIds]),
    ).sort(),
    ...(scores.length > 0 ? { miniCheckBestScore: Math.max(...scores) } : {}),
    miniCheckAttempts: Math.max(
      first.miniCheckAttempts,
      second.miniCheckAttempts,
    ),
    ...(completedAt ? { completedAt } : {}),
    lastVisitedAt: lastVisitedAt ?? first.lastVisitedAt,
  };
}

/**
 * Idempotently remaps legacy unit progress keys (`n5-u01..u12`) into their
 * canonical `n5-s0..s6` IDs, merging records if both legacy and canonical exist.
 */
export function migrateLegacyUnitProgress(
  unitProgress: Readonly<Record<string, UnitProgressEntry>>,
): {
  unitProgress: Record<string, UnitProgressEntry>;
  changed: boolean;
} {
  let changed = false;
  const migrated: Record<string, UnitProgressEntry> = {};

  for (const [key, entry] of Object.entries(unitProgress)) {
    const sourceId = entry.unitId || key;
    const canonicalId = resolveCanonicalUnitId(sourceId);
    if (key !== canonicalId || entry.unitId !== canonicalId) {
      changed = true;
    }

    const normalized: UnitProgressEntry = {
      ...entry,
      unitId: canonicalId,
      completedItemIds: Array.from(new Set(entry.completedItemIds)).sort(),
    };
    const existing = migrated[canonicalId];
    migrated[canonicalId] = existing
      ? mergeTwoUnitEntries(canonicalId, existing, normalized)
      : normalized;
  }

  return { unitProgress: migrated, changed };
}

/**
 * Preserves all wrong-answer bank records without loss. If a wrong-answer entry
 * uses a raw legacy unit ID as its `questionId`, it is normalized to the
 * canonical unit ID while preserving counts, timestamps, and resolved status.
 */
export function migrateLegacyWrongAnswers(
  wrongAnswers: Readonly<Record<string, WrongAnswerEntry>>,
): {
  wrongAnswers: Record<string, WrongAnswerEntry>;
  changed: boolean;
} {
  let changed = false;
  const migrated: Record<string, WrongAnswerEntry> = {};

  for (const [key, entry] of Object.entries(wrongAnswers)) {
    const canonicalId = resolveCanonicalUnitId(entry.questionId || key);
    if (canonicalId !== key || canonicalId !== entry.questionId) {
      changed = true;
    }
    const existing = migrated[canonicalId];
    if (!existing) {
      migrated[canonicalId] = {
        ...entry,
        questionId: canonicalId,
      };
    } else {
      const incomingNewer =
        getTimestampMs(entry.lastWrongAt) > getTimestampMs(existing.lastWrongAt);
      migrated[canonicalId] = {
        ...(incomingNewer ? entry : existing),
        questionId: canonicalId,
        wrongCount: Math.max(existing.wrongCount, entry.wrongCount),
      };
    }
  }

  return { wrongAnswers: migrated, changed };
}

/**
 * Applies legacy unit ID migrations idempotently to a full ProgressSnapshot.
 */
export function migrateLegacyProgressSnapshot(
  snapshot: ProgressSnapshot,
): ProgressSnapshot {
  const unitResult = migrateLegacyUnitProgress(snapshot.unitProgress);
  const wrongResult = migrateLegacyWrongAnswers(snapshot.wrongAnswers);
  if (!unitResult.changed && !wrongResult.changed) {
    return snapshot;
  }
  return {
    ...snapshot,
    ...(unitResult.changed ? { unitProgress: unitResult.unitProgress } : {}),
    ...(wrongResult.changed ? { wrongAnswers: wrongResult.wrongAnswers } : {}),
  };
}
