import type { GrammarEntry } from "@/lib/content/schema";
import { GRAMMAR_N4_S1_U01 } from "./grammar-n4-s1-u01";
import { GRAMMAR_N4_S1_U02 } from "./grammar-n4-s1-u02";
import { GRAMMAR_N4_S1_U03 } from "./grammar-n4-s1-u03";
import { GRAMMAR_N4_S1_U04 } from "./grammar-n4-s1-u04";

/**
 * Aggregated JLPT N4 grammar patterns published in `CONTENT_BUNDLE`.
 */
export const GRAMMAR_N4: readonly GrammarEntry[] = [
  ...GRAMMAR_N4_S1_U01,
  ...GRAMMAR_N4_S1_U02,
  ...GRAMMAR_N4_S1_U03,
  ...GRAMMAR_N4_S1_U04,
];
