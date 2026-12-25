import { applyContentOverlay } from "./overlay";
import type { KanjiEntry } from "./schema";

export interface KanjiOverlayEntry {
  meaning?: KanjiEntry["meaning"];
  examples?: KanjiEntry["examples"];
  translationStatus?: KanjiEntry["translationStatus"];
  tier?: KanjiEntry["tier"];
  pitchAccent?: KanjiEntry["pitchAccent"];
}

export type KanjiOverlayMap = Readonly<Record<string, KanjiOverlayEntry>>;

/**
 * Merges curated Indonesian/English kanji glosses and unit-anchored examples
 * onto imported KANJIDIC2 entries without mutating source provenance.
 */
export function applyKanjiOverlay(
  entries: readonly KanjiEntry[],
  overlayMap: KanjiOverlayMap,
): KanjiEntry[] {
  return applyContentOverlay(entries, overlayMap, (entry) => ({
    char: entry.char,
    onyomi: [...entry.onyomi],
    kunyomi: [...entry.kunyomi],
    strokeCount: entry.strokeCount,
    strokeOrderRefIds: [...entry.strokeOrderRefIds],
    jlptLevel: entry.jlptLevel,
    sourceType: entry.sourceType,
  }));
}
