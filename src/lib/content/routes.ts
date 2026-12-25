import type { Locale } from "@/lib/i18n";
import type { ActiveTrack } from "@/lib/storage";
import type {
  ContentBundle,
  DokkaiEntry,
  GrammarEntry,
  KanjiEntry,
  LearningUnit,
  VocabEntry,
} from "./schema";

export const DOMAIN_SLUG_PREFIXES = {
  kanji: /^kanji-n[345]-/,
  vocab: /^vocab-n[345]-/,
  grammar: /^grammar-n[345]-/,
  dokkai: /^dokkai-n[345]-/,
} as const;

export type SlugDomain = keyof typeof DOMAIN_SLUG_PREFIXES;

const LEVEL_PREFIX_ROUTES: ReadonlyArray<{
  prefix: RegExp;
  segment: string;
}> = [
  { prefix: DOMAIN_SLUG_PREFIXES.kanji, segment: "kanji" },
  { prefix: DOMAIN_SLUG_PREFIXES.vocab, segment: "vocab" },
  { prefix: DOMAIN_SLUG_PREFIXES.grammar, segment: "bunpou" },
  { prefix: DOMAIN_SLUG_PREFIXES.dokkai, segment: "dokkai" },
];

const KANJI_PREFIX_RE = DOMAIN_SLUG_PREFIXES.kanji;
const VOCAB_PREFIX_RE = DOMAIN_SLUG_PREFIXES.vocab;
const GRAMMAR_PREFIX_RE = DOMAIN_SLUG_PREFIXES.grammar;
const DOKKAI_PREFIX_RE = DOMAIN_SLUG_PREFIXES.dokkai;

const CANONICAL_UNIT_ID_RE = /^n[345]-s\d+-[ur]\d+-(.+)$/;
const LEGACY_UNIT_ID_RE = /^n[1-5]-u\d+-(.+)$/;
const STAGE_ID_RE = /^n[345]-s\d+$/;

export function getKanjiSlug(entry: Pick<KanjiEntry, "id">): string {
  return entry.id.replace(KANJI_PREFIX_RE, "");
}

export function getVocabSlug(entry: Pick<VocabEntry, "id">): string {
  return entry.id.replace(VOCAB_PREFIX_RE, "");
}

export function getGrammarSlug(entry: Pick<GrammarEntry, "id">): string {
  return entry.id.replace(GRAMMAR_PREFIX_RE, "");
}

export function getDokkaiSlug(entry: Pick<DokkaiEntry, "id">): string {
  return entry.id.replace(DOKKAI_PREFIX_RE, "");
}

export function findKanjiBySlug(
  bundle: Pick<ContentBundle, "kanji">,
  slug: string,
): KanjiEntry | undefined {
  return bundle.kanji.find((entry) => getKanjiSlug(entry) === slug);
}

export function findVocabBySlug(
  bundle: Pick<ContentBundle, "vocab">,
  slug: string,
): VocabEntry | undefined {
  return bundle.vocab.find((entry) => getVocabSlug(entry) === slug);
}

export function findGrammarBySlug(
  bundle: Pick<ContentBundle, "grammar">,
  slug: string,
): GrammarEntry | undefined {
  return bundle.grammar.find((entry) => getGrammarSlug(entry) === slug);
}

export function findDokkaiBySlug(
  bundle: Pick<ContentBundle, "dokkai">,
  slug: string,
): DokkaiEntry | undefined {
  return bundle.dokkai.find((entry) => getDokkaiSlug(entry) === slug);
}

export function findUnitBySlug(
  bundle: Pick<ContentBundle, "units">,
  slug: string,
): LearningUnit | undefined {
  return bundle.units.find((unit) => unit.slug === slug);
}

export function getTrackLevel(track: ActiveTrack): "N5" | "N4" {
  return track === "jlpt-n4" ? "N4" : "N5";
}

export function getUnitTrack(unit: Pick<LearningUnit, "level">): ActiveTrack {
  return unit.level === "N4" ? "jlpt-n4" : "jlpt-n5";
}

export function getTrackRoute(
  track: ActiveTrack,
  locale: Locale,
  stageOrder?: number,
): string {
  const segment = track === "jlpt-n4" ? "n4" : "n5";
  const hash = stageOrder !== undefined ? `#stage-${stageOrder}` : "";
  return `/${locale}/${segment}${hash}`;
}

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
