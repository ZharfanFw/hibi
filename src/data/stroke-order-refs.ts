import type { StrokeOrderRef } from "@/lib/content/schema";
import { IMPORTED_STROKE_ORDER_REFS } from "./stroke-order-refs-imported";

const KANA_STROKE_ENTRIES: readonly (readonly [string, number])[] = [
  // Hiragana (74 codepoints)
  ["03042", 3], ["03044", 2], ["03046", 2], ["03048", 2], ["0304a", 3],
  ["0304b", 3], ["0304c", 5], ["0304d", 4], ["0304e", 6], ["0304f", 1],
  ["03050", 3], ["03051", 3], ["03052", 5], ["03053", 2], ["03054", 4],
  ["03055", 3], ["03056", 5], ["03057", 1], ["03058", 3], ["03059", 2],
  ["0305a", 4], ["0305b", 3], ["0305c", 5], ["0305d", 1], ["0305e", 3],
  ["0305f", 4], ["03060", 6], ["03061", 2], ["03062", 4], ["03064", 1],
  ["03065", 3], ["03066", 1], ["03067", 3], ["03068", 2], ["03069", 4],
  ["0306a", 4], ["0306b", 3], ["0306c", 2], ["0306d", 2], ["0306e", 1],
  ["0306f", 3], ["03070", 5], ["03071", 4], ["03072", 1], ["03073", 3],
  ["03074", 2], ["03075", 4], ["03076", 6], ["03077", 5], ["03078", 1],
  ["03079", 3], ["0307a", 2], ["0307b", 4], ["0307c", 6], ["0307d", 5],
  ["0307e", 3], ["0307f", 2], ["03080", 3], ["03081", 2], ["03082", 3],
  ["03083", 3], ["03084", 3], ["03085", 2], ["03086", 2], ["03087", 2],
  ["03088", 2], ["03089", 2], ["0308a", 2], ["0308b", 1], ["0308c", 2],
  ["0308d", 1], ["0308f", 2], ["03092", 3], ["03093", 1],
  // Katakana (74 codepoints)
  ["030a2", 2], ["030a4", 2], ["030a6", 3], ["030a8", 3], ["030aa", 3],
  ["030ab", 2], ["030ac", 4], ["030ad", 3], ["030ae", 5], ["030af", 2],
  ["030b0", 4], ["030b1", 3], ["030b2", 5], ["030b3", 2], ["030b4", 4],
  ["030b5", 3], ["030b6", 5], ["030b7", 3], ["030b8", 5], ["030b9", 2],
  ["030ba", 4], ["030bb", 2], ["030bc", 4], ["030bd", 2], ["030be", 4],
  ["030bf", 3], ["030c0", 5], ["030c1", 3], ["030c2", 5], ["030c4", 3],
  ["030c5", 5], ["030c6", 3], ["030c7", 5], ["030c8", 2], ["030c9", 4],
  ["030ca", 2], ["030cb", 2], ["030cc", 2], ["030cd", 4], ["030ce", 1],
  ["030cf", 2], ["030d0", 4], ["030d1", 3], ["030d2", 2], ["030d3", 4],
  ["030d4", 3], ["030d5", 1], ["030d6", 3], ["030d7", 2], ["030d8", 1],
  ["030d9", 3], ["030da", 2], ["030db", 4], ["030dc", 6], ["030dd", 5],
  ["030de", 2], ["030df", 3], ["030e0", 2], ["030e1", 2], ["030e2", 3],
  ["030e3", 2], ["030e4", 2], ["030e5", 2], ["030e6", 2], ["030e7", 3],
  ["030e8", 3], ["030e9", 2], ["030ea", 2], ["030eb", 2], ["030ec", 1],
  ["030ed", 3], ["030ef", 2], ["030f2", 3], ["030f3", 2],
];

const N5_KANJI_STROKE_ENTRIES: readonly (readonly [string, number])[] = [
  ["065e5", 4], // 日
  ["06708", 4], // 月
  ["0706b", 4], // 火
  ["06c34", 4], // 水
  ["06728", 4], // 木
  ["091d1", 8], // 金
  ["0571f", 3], // 土
  ["04eba", 2], // 人
  ["0672c", 5], // 本
  ["08a9e", 14], // 語
  ["05b66", 8], // 学
  ["0751f", 5], // 生
  ["05148", 6], // 先
  ["05927", 3], // 大
  ["05c0f", 3], // 小
  ["0884c", 6], // 行
  ["06765", 7], // 来
  ["0898b", 7], // 見
  ["098df", 9], // 食
  ["098f2", 12], // 飲
];

export function strokeOrderRefIdForChar(char: string): string {
  const codePoint = char.codePointAt(0);
  if (codePoint === undefined) {
    throw new Error("Cannot derive stroke order reference for empty character.");
  }
  return `svg-${codePoint.toString(16).padStart(5, "0")}`;
}

export const STROKE_ORDER_REFS: readonly StrokeOrderRef[] = [
  ...[...KANA_STROKE_ENTRIES, ...N5_KANJI_STROKE_ENTRIES].map(
    ([codepoint, strokeCount]) => ({
      id: `svg-${codepoint}`,
      char: String.fromCodePoint(parseInt(codepoint, 16)),
      codepoint,
      svgPath: `/kanjivg/${codepoint}.svg`,
      strokeCount,
      sourceType: "kanjivg" as const,
      license: "CC BY-SA 3.0" as const,
    }),
  ),
  ...IMPORTED_STROKE_ORDER_REFS,
];

export const STROKE_ORDER_REF_MAP: ReadonlyMap<string, StrokeOrderRef> = new Map(
  STROKE_ORDER_REFS.map((ref) => [ref.id, ref]),
);
