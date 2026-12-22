import type { ContentBundle } from "@/lib/content/schema";
import { CHOUKAI_N5_S0 } from "./choukai-n5-s0";
import { DOKKAI_N5 } from "./dokkai-n5";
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
  dokkai: [...DOKKAI_N5],
  choukai: [...CHOUKAI_N5_S0],
  stages: [...N5_STAGES],
  units: [...N5_UNITS],
  examPackages: [...EXAM_PACKAGES],
};
