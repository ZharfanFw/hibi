import type { Locale } from "@/lib/i18n";

export function resolveContentHref(refId: string, locale: Locale): string | null {
  if (refId.startsWith("kanji-n5-")) {
    return `/${locale}/kanji/${refId.slice("kanji-n5-".length)}`;
  }
  if (refId.startsWith("vocab-n5-")) {
    return `/${locale}/vocab/${refId.slice("vocab-n5-".length)}`;
  }
  if (refId.startsWith("kana-")) {
    return `/${locale}/kana/${refId.slice("kana-".length)}`;
  }
  return null;
}
