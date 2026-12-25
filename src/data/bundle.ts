import type { ContentBundle } from "@/lib/content/schema";
import { CHOUKAI_N4 } from "./choukai-n4";
import { CHOUKAI_SLOTS_N5 } from "./choukai-n5";
import { CHOUKAI_N5_S0 } from "./choukai-n5-s0";
import { CHOUKAI_N5_S1 } from "./choukai-n5-s1";
import { CHOUKAI_N5_S2 } from "./choukai-n5-s2";
import { CHOUKAI_N5_S3 } from "./choukai-n5-s3";
import { CHOUKAI_N5_S4 } from "./choukai-n5-s4";
import { CHOUKAI_N5_S5 } from "./choukai-n5-s5";
import { CHOUKAI_N5_S6 } from "./choukai-n5-s6";
import { DOKKAI_N4 } from "./dokkai-n4";
import { DOKKAI_N5 } from "./dokkai-n5";
import { DOKKAI_N5_S1 } from "./dokkai-n5-s1";
import { DOKKAI_N5_S2 } from "./dokkai-n5-s2";
import { DOKKAI_N5_S3 } from "./dokkai-n5-s3";
import { DOKKAI_N5_S4 } from "./dokkai-n5-s4";
import { DOKKAI_N5_S5 } from "./dokkai-n5-s5";
import { DOKKAI_N5_S6 } from "./dokkai-n5-s6";
import { EXAM_PACKAGES } from "./exams";
import { GRAMMAR_N4 } from "./grammar-n4";
import { GRAMMAR_N5 } from "./grammar-n5";
import { ALL_KANA } from "./kana";
import { KANJI_N4 } from "./kanji-n4";
import { KANJI_N5 } from "./kanji-n5";
import { STAGES_N4 } from "./stages-n4";
import { N5_STAGES } from "./stages-n5";
import { STROKE_ORDER_REFS } from "./stroke-order-refs";
import { STROKE_ORDER_REFS_N4_S1 } from "./stroke-order-refs-n4-s1";
import { UNITS_N4 } from "./units-n4";
import { N5_UNITS } from "./units-n5";
import { VOCAB_N4 } from "./vocab-n4";
import { VOCAB_N5 } from "./vocab-n5";

export const CONTENT_BUNDLE: ContentBundle = {
  strokeOrderRefs: [...STROKE_ORDER_REFS, ...STROKE_ORDER_REFS_N4_S1],
  kana: [...ALL_KANA],
  kanji: [...KANJI_N5, ...KANJI_N4],
  vocab: [...VOCAB_N5, ...VOCAB_N4],
  grammar: [...GRAMMAR_N5, ...GRAMMAR_N4],
  dokkai: [
    ...DOKKAI_N5,
    ...DOKKAI_N5_S1,
    ...DOKKAI_N5_S2,
    ...DOKKAI_N5_S3,
    ...DOKKAI_N5_S4,
    ...DOKKAI_N5_S5,
    ...DOKKAI_N5_S6,
    ...DOKKAI_N4,
  ],
  choukai: [
    ...CHOUKAI_N5_S0,
    ...CHOUKAI_N5_S1,
    ...CHOUKAI_N5_S2,
    ...CHOUKAI_N5_S3,
    ...CHOUKAI_N5_S4,
    ...CHOUKAI_N5_S5,
    ...CHOUKAI_N5_S6,
    ...CHOUKAI_N4,
  ],
  choukaiSlots: [...CHOUKAI_SLOTS_N5],
  stages: [...N5_STAGES, ...STAGES_N4],
  units: [...N5_UNITS, ...UNITS_N4],
  examPackages: [...EXAM_PACKAGES],
};
