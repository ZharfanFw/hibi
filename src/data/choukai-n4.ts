import type { ChoukaiEntry } from "@/lib/content/schema";
import { CHOUKAI_N4_S1_R01 } from "./choukai-n4-s1-r01";
import { CHOUKAI_N4_S1_U01 } from "./choukai-n4-s1-u01";
import { CHOUKAI_N4_S1_U02 } from "./choukai-n4-s1-u02";
import { CHOUKAI_N4_S1_U03 } from "./choukai-n4-s1-u03";
import { CHOUKAI_N4_S1_U04 } from "./choukai-n4-s1-u04";

/**
 * Aggregated JLPT N4 choukai listening items published in `CONTENT_BUNDLE`.
 */
export const CHOUKAI_N4: readonly ChoukaiEntry[] = [
  ...CHOUKAI_N4_S1_U01,
  ...CHOUKAI_N4_S1_U02,
  ...CHOUKAI_N4_S1_U03,
  ...CHOUKAI_N4_S1_U04,
  ...CHOUKAI_N4_S1_R01,
];
