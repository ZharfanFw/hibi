import type { VocabEntry } from "@/lib/content/schema";
import { applyVocabOverlay, type VocabOverlayMap } from "@/lib/content/vocab-overlay";
import { IMPORTED_VOCAB_N4_S1 } from "./vocab-n4-s1-imported";
import { VOCAB_N4_S1_OVERLAY_U01 } from "./vocab-n4-s1-overlay-u01";
import { VOCAB_N4_S1_OVERLAY_U02 } from "./vocab-n4-s1-overlay-u02";
import { VOCAB_N4_S1_OVERLAY_U03 } from "./vocab-n4-s1-overlay-u03";
import { VOCAB_N4_S1_OVERLAY_U04 } from "./vocab-n4-s1-overlay-u04";

const VOCAB_N4_S1_OVERLAY: VocabOverlayMap = {
  ...VOCAB_N4_S1_OVERLAY_U01,
  ...VOCAB_N4_S1_OVERLAY_U02,
  ...VOCAB_N4_S1_OVERLAY_U03,
  ...VOCAB_N4_S1_OVERLAY_U04,
};

/**
 * Aggregated JLPT N4 vocabulary published in `CONTENT_BUNDLE`.
 * Applies curated bilingual overlays while preserving original JMdict provenance.
 */
export const VOCAB_N4: readonly VocabEntry[] = applyVocabOverlay(
  IMPORTED_VOCAB_N4_S1,
  VOCAB_N4_S1_OVERLAY,
);
