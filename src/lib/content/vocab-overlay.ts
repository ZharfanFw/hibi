import { applyContentOverlay } from "./overlay";
import type { VocabEntry } from "./schema";

export interface VocabOverlayEntry {
  meaning?: VocabEntry["meaning"];
  examples?: VocabEntry["examples"];
  translationStatus?: VocabEntry["translationStatus"];
  partOfSpeech?: VocabEntry["partOfSpeech"];
  tier?: VocabEntry["tier"];
  pitchAccent?: VocabEntry["pitchAccent"];
  audio?: VocabEntry["audio"];
}

export type VocabOverlayMap = Readonly<Record<string, VocabOverlayEntry>>;

/**
 * Merges human-curated overrides onto imported vocabulary entries without
 * mutating the source entries or altering original JMdict provenance.
 */
export function applyVocabOverlay(
  entries: readonly VocabEntry[],
  overlayMap: VocabOverlayMap,
): VocabEntry[] {
  return applyContentOverlay(entries, overlayMap, (entry) => ({
    word: entry.word,
    reading: entry.reading,
    romaji: entry.romaji,
    jlptLevel: entry.jlptLevel,
    sourceType: entry.sourceType,
  }));
}
