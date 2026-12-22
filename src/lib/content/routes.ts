import type { Locale } from "@/lib/i18n";

const LEVEL_PREFIX_ROUTES: ReadonlyArray<{
  prefix: RegExp;
  segment: string;
}> = [
  { prefix: /^kanji-n[345]-/, segment: "kanji" },
  { prefix: /^vocab-n[345]-/, segment: "vocab" },
  { prefix: /^grammar-n[345]-/, segment: "bunpou" },
  { prefix: /^dokkai-n[345]-/, segment: "dokkai" },
];

const CANONICAL_UNIT_ID_RE = /^n[345]-s\d+-[ur]\d+-(.+)$/;
const LEGACY_UNIT_ID_RE = /^n[1-5]-u\d+-(.+)$/;
const STAGE_ID_RE = /^n[345]-s\d+$/;

export function resolveContentHref(refId: string, locale: Locale): string | null {
  for (const rule of LEVEL_PREFIX_ROUTES) {
    if (rule.prefix.test(refId)) {
      return `/${locale}/${rule.segment}/${refId.replace(rule.prefix, "")}`;
    }
  }
  if (refId.startsWith("kana-")) {
    return `/${locale}/kana/${refId.slice("kana-".length)}`;
  }
  if (refId.startsWith("choukai-")) {
    return `/${locale}/choukai`;
  }
  if (refId.startsWith("exam-")) {
    return `/${locale}/exams/${refId.slice("exam-".length)}`;
  }
  const canonicalUnitMatch = CANONICAL_UNIT_ID_RE.exec(refId);
  if (canonicalUnitMatch) {
    return `/${locale}/learn/${canonicalUnitMatch[1]}`;
  }
  const legacyUnitMatch = LEGACY_UNIT_ID_RE.exec(refId);
  if (legacyUnitMatch) {
    return `/${locale}/learn/${legacyUnitMatch[1]}`;
  }
  if (STAGE_ID_RE.test(refId)) {
    return `/${locale}/learn#${refId}`;
  }
  return null;
}
