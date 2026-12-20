import type { ContentBundle } from "@/lib/content/schema";
import { DOKKAI_N5 } from "./dokkai-n5";
import { EXAM_PACKAGES } from "./exams-jlpt-n5";
import { GRAMMAR_N5 } from "./grammar-n5";
import { ALL_KANA } from "./kana";
import { KANJI_N5 } from "./kanji-n5";
import { STROKE_ORDER_REFS } from "./stroke-order-refs";
import { VOCAB_N5 } from "./vocab-n5";

export const CONTENT_BUNDLE: ContentBundle = {
  strokeOrderRefs: [...STROKE_ORDER_REFS],
  kana: [...ALL_KANA],
  kanji: [...KANJI_N5],
  vocab: [...VOCAB_N5],
  grammar: [...GRAMMAR_N5],
  dokkai: [...DOKKAI_N5],
  examPackages: [...EXAM_PACKAGES],
};
