import type { KanjiEntry } from "@/lib/content/schema";
import { KANJI_N4_S1_ALL } from "./kanji-n4-s1-overlay";

/**
 * Aggregated JLPT N4 kanji published in `CONTENT_BUNDLE`.
 * Preserves KANJIDIC2 provenance via `applyKanjiOverlay`.
 */
export const KANJI_N4: readonly KanjiEntry[] = [...KANJI_N4_S1_ALL];
