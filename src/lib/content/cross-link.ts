import type { BilingualText, Locale } from "@/lib/i18n";
import { resolveContentHref } from "./routes";
import type { ContentBundle, TokenSegment } from "./schema";

export type CrossLinkKind = "kana" | "kanji" | "vocab" | "grammar" | "dokkai";

export interface RelatedKanjiLink {
  char: string;
  href: string;
}

export interface CrossLinkInfo {
  id: string;
  kind: CrossLinkKind;
  term: string;
  reading: string;
  meaning: BilingualText;
  href: string;
  strokeOrderHref: string | null;
  relatedKanji: RelatedKanjiLink[];
}

export type CrossLinkMap = Record<string, CrossLinkInfo>;

export function collectSegmentRefIds(
  segments: readonly TokenSegment[],
): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const segment of segments) {
    if (segment.refId && !seen.has(segment.refId)) {
      seen.add(segment.refId);
      result.push(segment.refId);
    }
  }
  return result;
}

function findRelatedKanji(
  word: string,
  kanjiByChar: ReadonlyMap<string, { id: string; char: string }>,
  locale: Locale,
): RelatedKanjiLink[] {
  const seen = new Set<string>();
  const links: RelatedKanjiLink[] = [];
  for (const char of word) {
    if (seen.has(char)) continue;
    const match = kanjiByChar.get(char);
    if (!match) continue;
    const href = resolveContentHref(match.id, locale);
    if (!href) continue;
    seen.add(char);
    links.push({ char: match.char, href });
  }
  return links;
}

export function buildCrossLinkMap(
  bundle: ContentBundle,
  refIds: readonly string[],
  locale: Locale,
): CrossLinkMap {
  if (refIds.length === 0) return {};

  const wanted = new Set(refIds);
  const map: CrossLinkMap = {};
  const kanjiByChar = new Map<string, { id: string; char: string }>();

  for (const entry of bundle.kanji) {
    kanjiByChar.set(entry.char, { id: entry.id, char: entry.char });
  }

  for (const entry of bundle.kanji) {
    if (!wanted.has(entry.id)) continue;
    const href = resolveContentHref(entry.id, locale);
    if (!href) continue;
    const readingParts = [
      entry.onyomi.join("・"),
      entry.kunyomi.join("・"),
    ].filter((part) => part.length > 0);
    map[entry.id] = {
      id: entry.id,
      kind: "kanji",
      term: entry.char,
      reading: readingParts.join(" / "),
      meaning: entry.meaning,
      href,
      strokeOrderHref: href,
      relatedKanji: [],
    };
  }

  for (const entry of bundle.vocab) {
    if (!wanted.has(entry.id)) continue;
    const href = resolveContentHref(entry.id, locale);
    if (!href) continue;
    const relatedKanji = findRelatedKanji(entry.word, kanjiByChar, locale);
    map[entry.id] = {
      id: entry.id,
      kind: "vocab",
      term: entry.word,
      reading: entry.reading,
      meaning: entry.meaning,
      href,
      strokeOrderHref: relatedKanji[0]?.href ?? null,
      relatedKanji,
    };
  }

  for (const entry of bundle.kana) {
    if (!wanted.has(entry.id)) continue;
    const href = resolveContentHref(entry.id, locale);
    if (!href) continue;
    map[entry.id] = {
      id: entry.id,
      kind: "kana",
      term: entry.char,
      reading: entry.romaji,
      meaning: {
        id: `${entry.script === "hiragana" ? "Hiragana" : "Katakana"} “${entry.romaji}”`,
        en: `${entry.script === "hiragana" ? "Hiragana" : "Katakana"} “${entry.romaji}”`,
      },
      href,
      strokeOrderHref: href,
      relatedKanji: [],
    };
  }

  for (const entry of bundle.grammar) {
    if (!wanted.has(entry.id)) continue;
    const href = resolveContentHref(entry.id, locale);
    if (!href) continue;
    map[entry.id] = {
      id: entry.id,
      kind: "grammar",
      term: entry.pattern,
      reading: entry.jlptLevel,
      meaning: entry.title,
      href,
      strokeOrderHref: null,
      relatedKanji: [],
    };
  }

  for (const entry of bundle.dokkai) {
    if (!wanted.has(entry.id)) continue;
    const href = resolveContentHref(entry.id, locale);
    if (!href) continue;
    map[entry.id] = {
      id: entry.id,
      kind: "dokkai",
      term: entry.title.id,
      reading: entry.jlptLevel,
      meaning: entry.title,
      href,
      strokeOrderHref: null,
      relatedKanji: [],
    };
  }

  return map;
}
