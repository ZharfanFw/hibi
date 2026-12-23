import type { ContentBundle } from "@/lib/content/schema";
import { CHOUKAI_N5_S0 } from "./choukai-n5-s0";
import { CHOUKAI_N5_S1 } from "./choukai-n5-s1";
import { CHOUKAI_N5_S2 } from "./choukai-n5-s2";
import { CHOUKAI_N5_S3 } from "./choukai-n5-s3";
import { CHOUKAI_N5_S4 } from "./choukai-n5-s4";
import { CHOUKAI_N5_S5 } from "./choukai-n5-s5";
import { CHOUKAI_N5_S6 } from "./choukai-n5-s6";
import { DOKKAI_N5 } from "./dokkai-n5";
import { DOKKAI_N5_S1 } from "./dokkai-n5-s1";
import { DOKKAI_N5_S2 } from "./dokkai-n5-s2";
import { DOKKAI_N5_S3 } from "./dokkai-n5-s3";
import { DOKKAI_N5_S4 } from "./dokkai-n5-s4";
import { DOKKAI_N5_S5 } from "./dokkai-n5-s5";
import { DOKKAI_N5_S6 } from "./dokkai-n5-s6";
import { EXAM_PACKAGES } from "./exams";
import { GRAMMAR_N5 } from "./grammar-n5";
import { ALL_KANA } from "./kana";
import { KANJI_N5 } from "./kanji-n5";
import { N5_STAGES } from "./stages-n5";
import { STROKE_ORDER_REFS } from "./stroke-order-refs";
import { N5_UNITS } from "./units-n5";
import { VOCAB_N5 } from "./vocab-n5";

export const CONTENT_BUNDLE: ContentBundle = {
  strokeOrderRefs: [...STROKE_ORDER_REFS],
  kana: [...ALL_KANA],
  kanji: [...KANJI_N5],
  vocab: [...VOCAB_N5],
  grammar: [...GRAMMAR_N5],
  dokkai: [...DOKKAI_N5, ...DOKKAI_N5_S1, ...DOKKAI_N5_S2, ...DOKKAI_N5_S3, ...DOKKAI_N5_S4, ...DOKKAI_N5_S5, ...DOKKAI_N5_S6],
  choukai: [...CHOUKAI_N5_S0, ...CHOUKAI_N5_S1, ...CHOUKAI_N5_S2, ...CHOUKAI_N5_S3, ...CHOUKAI_N5_S4, ...CHOUKAI_N5_S5, ...CHOUKAI_N5_S6],
  stages: [...N5_STAGES],
  units: [...N5_UNITS],
  examPackages: [...EXAM_PACKAGES],
};
