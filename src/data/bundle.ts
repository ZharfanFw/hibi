import type { ContentBundle } from "@/lib/content/schema";
import { ALL_KANA } from "./kana";
import { STROKE_ORDER_REFS } from "./stroke-order-refs";

export const CONTENT_BUNDLE: ContentBundle = {
  strokeOrderRefs: [...STROKE_ORDER_REFS],
  kana: [...ALL_KANA],
  kanji: [],
  vocab: [],
  grammar: [],
  dokkai: [],
  examPackages: [],
};
