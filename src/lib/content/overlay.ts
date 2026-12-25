import type { Provenance } from "./schema";

interface OverlayBaseEntry {
  id: string;
  provenance?: Provenance;
}

function cloneValue<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => cloneValue(item)) as unknown as T;
  }
  if (value !== null && typeof value === "object") {
    const copy: Record<string, unknown> = {};
    for (const [key, entryValue] of Object.entries(value)) {
      copy[key] = cloneValue(entryValue);
    }
    return copy as T;
  }
  return value;
}

/**
 * Shared provenance-preserving merge helper for imported content overlays.
 * Returns untouched entry references when no override exists and clones nested
 * override and provenance objects so source arrays are never mutated.
 */
export function applyContentOverlay<
  T extends OverlayBaseEntry,
  TOverride extends object,
>(
  entries: readonly T[],
  overlayMap: Readonly<Record<string, TOverride>>,
  preserveImmutable: (entry: T) => Partial<T>,
): T[] {
  return entries.map((entry) => {
    if (!Object.hasOwn(overlayMap, entry.id)) {
      return entry;
    }
    const override = overlayMap[entry.id];
    if (!override) {
      return entry;
    }

    const definedOverrides: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(override)) {
      if (value !== undefined) {
        definedOverrides[key] = cloneValue(value);
      }
    }

    return {
      ...entry,
      ...(definedOverrides as Partial<T>),
      ...preserveImmutable(entry),
      id: entry.id,
      ...(entry.provenance ? { provenance: cloneValue(entry.provenance) } : {}),
    };
  });
}
