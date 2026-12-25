import type { LearningUnit } from "@/lib/content/schema";
import { UNIT_N4_S1_R01 } from "./units-n4-s1-r01";
import { UNIT_N4_S1_U01 } from "./units-n4-s1-u01";
import { UNIT_N4_S1_U02 } from "./units-n4-s1-u02";
import { UNIT_N4_S1_U03 } from "./units-n4-s1-u03";
import { UNIT_N4_S1_U04 } from "./units-n4-s1-u04";

/**
 * Aggregated JLPT N4 Learning Units published in `CONTENT_BUNDLE`.
 */
export const UNITS_N4: readonly LearningUnit[] = [
  UNIT_N4_S1_U01,
  UNIT_N4_S1_U02,
  UNIT_N4_S1_U03,
  UNIT_N4_S1_U04,
  UNIT_N4_S1_R01,
];
