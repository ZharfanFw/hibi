import type { VocabOverlayMap } from "@/lib/content/vocab-overlay";

/**
 * Human-curated Indonesian/English overrides for JMdict-imported N5 vocab.
 * Keys match `VocabEntry.id` (e.g. `"vocab-n5-ichi"`).
 * Original JMdict provenance is preserved automatically by `applyVocabOverlay`.
 */
export const VOCAB_N5_OVERLAY: VocabOverlayMap = {};
