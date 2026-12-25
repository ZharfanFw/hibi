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

export interface FormatUnitLabelOptions {
  stageOrder?: number;
  includeStage?: boolean;
  orderLabel?: string;
  reviewLabel?: string;
}

export interface TrackDescriptor {
  readonly track: ActiveTrack;
  readonly level: "N5" | "N4";
  readonly segment: "n5" | "n4";
  readonly label: string;
  readonly shortLabel: string;
  readonly formatUnitLabel: (
    unit: Pick<LearningUnit, "order" | "unitKind">,
    options?: FormatUnitLabelOptions,
  ) => string;
}

export const TRACK_DESCRIPTORS: Readonly<Record<ActiveTrack, TrackDescriptor>> = {
  "jlpt-n5": {
    track: "jlpt-n5",
    level: "N5",
    segment: "n5",
    label: "JLPT N5",
    shortLabel: "N5",
    formatUnitLabel: (unit, options) => {
      const orderLabel = options?.orderLabel ?? "Unit";
      const reviewLabel = options?.reviewLabel ?? "Review Unit";
      const unitTag =
        unit.unitKind === "review"
          ? reviewLabel
          : `${orderLabel} ${String(unit.order).padStart(2, "0")}`;
      if (options?.includeStage && options.stageOrder !== undefined) {
        return `Stage ${options.stageOrder} · ${unitTag}`;
      }
      return unitTag;
    },
  },
  "jlpt-n4": {
    track: "jlpt-n4",
    level: "N4",
    segment: "n4",
    label: "JLPT N4",
    shortLabel: "N4",
    formatUnitLabel: (unit, options) => {
      const orderLabel = options?.orderLabel ?? "Unit";
      const reviewLabel = options?.reviewLabel ?? "Review Unit";
      const unitTag =
        unit.unitKind === "review"
          ? reviewLabel
          : `${orderLabel} ${unit.order}`;
      const stagePart =
        options?.stageOrder !== undefined ? `Stage ${options.stageOrder} · ` : "";
      return `N4 · ${stagePart}${unitTag}`;
    },
  },
};

export const TRACK_DESCRIPTOR_LIST: readonly TrackDescriptor[] = [
  TRACK_DESCRIPTORS["jlpt-n5"],
  TRACK_DESCRIPTORS["jlpt-n4"],
];

const TRACK_BY_LEVEL = new Map<string, ActiveTrack>(
  TRACK_DESCRIPTOR_LIST.map((descriptor) => [descriptor.level, descriptor.track]),
);

export function getTrackLevel(track: ActiveTrack): "N5" | "N4" {
  return TRACK_DESCRIPTORS[track].level;
}

export function getUnitTrack(unit: Pick<LearningUnit, "level">): ActiveTrack {
  return TRACK_BY_LEVEL.get(unit.level) ?? "jlpt-n5";
}

export function getTrackRoute(
  track: ActiveTrack,
  locale: Locale,
  stageOrder?: number,
): string {
  const { segment } = TRACK_DESCRIPTORS[track];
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
