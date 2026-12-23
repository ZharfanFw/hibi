import type { VocabOverlayMap } from "@/lib/content/vocab-overlay";
import { VOCAB_N5_OVERLAY_S0 } from "./vocab-n5-overlay-s0";
import { VOCAB_N5_OVERLAY_S1 } from "./vocab-n5-overlay-s1";
import { VOCAB_N5_OVERLAY_S2 } from "./vocab-n5-overlay-s2";
import { VOCAB_N5_OVERLAY_S3 } from "./vocab-n5-overlay-s3";
import { VOCAB_N5_OVERLAY_S4 } from "./vocab-n5-overlay-s4";
import { VOCAB_N5_OVERLAY_S5A } from "./vocab-n5-overlay-s5a";
import { VOCAB_N5_OVERLAY_S5B } from "./vocab-n5-overlay-s5b";

/**
 * Human-curated Indonesian/English overrides for JMdict-imported N5 vocab.
 * Keys match `VocabEntry.id` (e.g. `"vocab-n5-ichi"`).
 * Original JMdict provenance is preserved automatically by `applyVocabOverlay`.
 */
export const VOCAB_N5_OVERLAY: VocabOverlayMap = {
  ...VOCAB_N5_OVERLAY_S0,
  ...VOCAB_N5_OVERLAY_S1,
  ...VOCAB_N5_OVERLAY_S2,
  ...VOCAB_N5_OVERLAY_S3,
  ...VOCAB_N5_OVERLAY_S4,
  ...VOCAB_N5_OVERLAY_S5A,
  ...VOCAB_N5_OVERLAY_S5B,
};
