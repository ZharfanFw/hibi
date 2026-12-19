import type { KanaCol, KanaRow } from "@/lib/content/schema";

export const KANA_ROWS_BASIC: readonly KanaRow[] = [
  "a",
  "k",
  "s",
  "t",
  "n",
  "h",
  "m",
  "y",
  "r",
  "w",
  "n-single",
];

export const KANA_ROWS_DAKUTEN: readonly KanaRow[] = ["g", "z", "d", "b"];
export const KANA_ROWS_HANDAKUTEN: readonly KanaRow[] = ["p"];
export const KANA_ROWS_YOON: readonly KanaRow[] = [
  "ky",
  "sh",
  "ch",
  "ny",
  "hy",
  "my",
  "ry",
  "gy",
  "j",
  "by",
  "py",
];

export const KANA_VOWEL_COLS: readonly KanaCol[] = ["a", "i", "u", "e", "o"];
export const KANA_YOON_COLS: readonly KanaCol[] = ["a", "u", "o"];
