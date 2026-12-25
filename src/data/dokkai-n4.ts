import type { DokkaiEntry } from "@/lib/content/schema";
import { DOKKAI_N4_S1_R01 } from "./dokkai-n4-s1-r01";
import { DOKKAI_N4_S1_U01 } from "./dokkai-n4-s1-u01";
import { DOKKAI_N4_S1_U02 } from "./dokkai-n4-s1-u02";
import { DOKKAI_N4_S1_U03 } from "./dokkai-n4-s1-u03";
import { DOKKAI_N4_S1_U04 } from "./dokkai-n4-s1-u04";

/**
 * Aggregated JLPT N4 dokkai reading passages published in `CONTENT_BUNDLE`.
 */
export const DOKKAI_N4: readonly DokkaiEntry[] = [
  ...DOKKAI_N4_S1_U01,
  ...DOKKAI_N4_S1_U02,
  ...DOKKAI_N4_S1_U03,
  ...DOKKAI_N4_S1_U04,
  ...DOKKAI_N4_S1_R01,
];
