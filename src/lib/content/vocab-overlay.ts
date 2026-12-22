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
  return entries.map((entry) => {
    const override = overlayMap[entry.id];
    if (!override) {
      return entry;
    }

    return {
      ...entry,
      ...(override.meaning !== undefined ? { meaning: override.meaning } : {}),
      ...(override.examples !== undefined ? { examples: override.examples } : {}),
      ...(override.translationStatus !== undefined
        ? { translationStatus: override.translationStatus }
        : {}),
      ...(override.partOfSpeech !== undefined
        ? { partOfSpeech: override.partOfSpeech }
        : {}),
      ...(override.tier !== undefined ? { tier: override.tier } : {}),
      ...(override.pitchAccent !== undefined
        ? { pitchAccent: override.pitchAccent }
        : {}),
      ...(override.audio !== undefined ? { audio: override.audio } : {}),
      // Preserve immutable source identity and attribution metadata.
      id: entry.id,
      word: entry.word,
      reading: entry.reading,
      romaji: entry.romaji,
      jlptLevel: entry.jlptLevel,
      sourceType: entry.sourceType,
      ...(entry.provenance ? { provenance: { ...entry.provenance } } : {}),
    };
  });
}
