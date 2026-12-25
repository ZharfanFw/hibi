import type { ChoukaiSlotItem } from "@/data/choukai-n5";
import {
  getDokkaiSlug,
  getGrammarSlug,
  getKanjiSlug,
  getVocabSlug,
} from "@/lib/content/routes";
import type { ContentBundle } from "@/lib/content/schema";
import type { BilingualText } from "@/lib/i18n";

export type SearchItemKind =
  | "kana"
  | "kanji"
  | "vocab"
  | "grammar"
  | "unit"
  | "dokkai"
  | "choukai"
  | "exam";

export interface SearchIndexItem {
  id: string;
  kind: SearchItemKind;
  term: string;
  reading: string;
  romaji?: string;
  meaning: BilingualText;
  meta: string;
  href?: string;
  keywords: string[];
}

export interface SearchIndex {
  version: 1;
  items: SearchIndexItem[];
}

export interface SearchOptions {
  kind?: SearchItemKind | "all";
  limit?: number;
}

const DEFAULT_LIMIT = 24;

function normalizeText(value: string): string {
  return value.trim().toLowerCase().normalize("NFKC");
}

function stripWaveDash(value: string): string {
  return value.replaceAll("〜", "").replaceAll("~", "").trim();
}

function uniqueKeywords(values: readonly (string | undefined)[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of values) {
    if (!raw) continue;
    const trimmed = raw.trim();
    if (!trimmed) continue;
    if (seen.has(trimmed)) continue;
    seen.add(trimmed);
    result.push(trimmed);
  }
  return result;
}

export function buildSearchIndex(
  bundle: ContentBundle,
  choukaiSlots: readonly ChoukaiSlotItem[] = [],
): SearchIndex {
  const items: SearchIndexItem[] = [];

  for (const entry of bundle.kana) {
    const scriptLabel = entry.script === "hiragana" ? "Hiragana" : "Katakana";
    items.push({
      id: entry.id,
      kind: "kana",
      term: entry.char,
      reading: entry.romaji,
      romaji: entry.romaji,
      meaning: {
        id: `${scriptLabel} “${entry.romaji}”`,
        en: `${scriptLabel} “${entry.romaji}”`,
      },
      meta: scriptLabel,
      href: `/kana/${entry.id.slice("kana-".length)}`,
      keywords: uniqueKeywords([
        entry.script,
        entry.category,
        ...entry.examples.flatMap((ex) => [
          ex.word,
          ex.reading,
          ex.romaji,
          ex.meaning.id,
          ex.meaning.en,
        ]),
      ]),
    });
  }

  for (const entry of bundle.kanji) {
    const readings = [...entry.onyomi, ...entry.kunyomi];
    const cleanReadings = readings.map((r) => r.replace(/^-/, ""));
    const readingLabel = [
      entry.onyomi.join("・"),
      entry.kunyomi.join("・"),
    ]
      .filter((part) => part.length > 0)
      .join(" / ");

    items.push({
      id: entry.id,
      kind: "kanji",
      term: entry.char,
      reading: readingLabel,
      meaning: entry.meaning,
      meta: entry.jlptLevel,
      href: `/kanji/${getKanjiSlug(entry)}`,
      keywords: uniqueKeywords([
        ...readings,
        ...cleanReadings,
        ...entry.examples.flatMap((ex) => [
          ex.word,
          ex.reading,
          ex.romaji,
          ex.meaning.id,
          ex.meaning.en,
        ]),
      ]),
    });
  }

  for (const entry of bundle.vocab) {
    items.push({
      id: entry.id,
      kind: "vocab",
      term: entry.word,
      reading: entry.reading,
      romaji: entry.romaji,
      meaning: entry.meaning,
      meta: entry.jlptLevel,
      href: `/vocab/${getVocabSlug(entry)}`,
      keywords: uniqueKeywords([entry.partOfSpeech]),
    });
  }

  for (const entry of bundle.grammar) {
    const stripped = stripWaveDash(entry.pattern);
    items.push({
      id: entry.id,
      kind: "grammar",
      term: entry.pattern,
      reading: stripped !== entry.pattern ? stripped : entry.jlptLevel,
      meaning: entry.title,
      meta: entry.jlptLevel,
      href: `/bunpou/${getGrammarSlug(entry)}`,
      keywords: uniqueKeywords([
        stripped,
        entry.explanation.id,
        entry.explanation.en,
        entry.notes?.id,
        entry.notes?.en,
      ]),
    });
  }

  for (const stage of bundle.stages ?? []) {
    items.push({
      id: stage.id,
      kind: "unit",
      term: `Stage ${stage.order}`,
      reading: stage.level,
      meaning: stage.title,
      meta: `${stage.level} · Stage ${stage.order}`,
      href: `/${stage.level.toLowerCase()}#stage-${stage.order}`,
      keywords: uniqueKeywords([
        "stage",
        "tahap",
        stage.track,
        stage.title.id,
        stage.title.en,
        stage.description.id,
        stage.description.en,
        `stage ${stage.order}`,
      ]),
    });
  }

  for (const unit of bundle.units) {
    const unitKindLabel = unit.unitKind === "review" ? "Review" : `Unit ${unit.order}`;
    items.push({
      id: unit.id,
      kind: "unit",
      term: unitKindLabel,
      reading: unit.level,
      meaning: unit.title,
      meta: `${unit.level} · ${unit.estimatedMinutes}m`,
      href: `/learn/${unit.slug}`,
      keywords: uniqueKeywords([
        unit.slug,
        unit.stageId,
        unit.unitKind,
        unit.title.id,
        unit.title.en,
        unit.summary.id,
        unit.summary.en,
        unit.canDo?.id,
        unit.canDo?.en,
        `unit ${unit.order}`,
      ]),
    });
  }

  for (const entry of bundle.dokkai) {
    const readingText = entry.segments.map((seg) => seg.surface).join("");
    items.push({
      id: entry.id,
      kind: "dokkai",
      term: "読解",
      reading: entry.jlptLevel,
      meaning: entry.title,
      meta: entry.jlptLevel,
      href: `/dokkai/${getDokkaiSlug(entry)}`,
      keywords: uniqueKeywords([
        "dokkai",
        "bacaan",
        "reading",
        entry.title.id,
        entry.title.en,
        entry.translation.id,
        entry.translation.en,
        readingText,
      ]),
    });
  }

  const seenChoukaiIds = new Set<string>();
  const allChoukai = [
    ...(bundle.choukai ?? []),
    ...choukaiSlots,
  ];
  for (const slot of allChoukai) {
    if (seenChoukaiIds.has(slot.id)) continue;
    seenChoukaiIds.add(slot.id);
    const transcriptSurface = slot.segments.map((seg) => seg.surface).join("");
    items.push({
      id: slot.id,
      kind: "choukai",
      term: "聴解",
      reading: slot.jlptLevel,
      meaning: slot.title,
      meta: slot.jlptLevel,
      href: "/choukai",
      keywords: uniqueKeywords([
        "choukai",
        "listening",
        "dengar",
        "mendengarkan",
        slot.title.id,
        slot.title.en,
        slot.context.id,
        slot.context.en,
        slot.audio.transcript?.id,
        slot.audio.transcript?.en,
        transcriptSurface,
      ]),
    });
  }

  for (const pkg of bundle.examPackages) {
    const typeLabel = pkg.examType.toUpperCase();
    items.push({
      id: pkg.id,
      kind: "exam",
      term: typeLabel,
      reading: pkg.sector ?? "",
      meaning: pkg.title,
      meta: pkg.sector ? `${typeLabel} · ${pkg.sector}` : typeLabel,
      href: `/exams/${pkg.id.replace(/^exam-/, "")}`,
      keywords: uniqueKeywords([
        pkg.examType,
        pkg.sector,
        "exam",
        "ujian",
        "simulasi",
        "mock",
        pkg.title.id,
        pkg.title.en,
        pkg.description.id,
        pkg.description.en,
      ]),
    });
  }

  return {
    version: 1,
    items,
  };
}

function splitMeaningTokens(value: string): string[] {
  return value
    .split(/[,;/()]+/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
}

function scoreField(value: string, query: string, weight: number): number {
  if (!value) return 0;
  const normalized = normalizeText(value);
  if (!normalized) return 0;
  if (normalized === query) return weight + 100;
  if (normalized.startsWith(query)) return weight + 60;
  if (normalized.includes(query)) return weight + 20;
  return 0;
}

function scoreItem(item: SearchIndexItem, query: string, queryStripped: string): number {
  let best = 0;

  const termNorm = normalizeText(item.term);
  const termStripped = stripWaveDash(termNorm);
  best = Math.max(best, scoreField(termNorm, query, 120));
  if (queryStripped) {
    best = Math.max(best, scoreField(termStripped, queryStripped, 115));
  }

  if (item.romaji) {
    best = Math.max(best, scoreField(item.romaji, query, 105));
  }

  if (item.reading) {
    best = Math.max(best, scoreField(item.reading, query, 95));
  }

  for (const text of [item.meaning.id, item.meaning.en]) {
    if (!text) continue;
    best = Math.max(best, scoreField(text, query, 80));
    for (const part of splitMeaningTokens(text)) {
      best = Math.max(best, scoreField(part, query, 85));
    }
  }

  for (const keyword of item.keywords) {
    const score = scoreField(keyword, query, 30);
    if (score > best) {
      best = score;
    }
    if (queryStripped && queryStripped !== query) {
      const strippedScore = scoreField(stripWaveDash(keyword), queryStripped, 25);
      if (strippedScore > best) {
        best = strippedScore;
      }
    }
  }

  return best;
}

export function searchIndex(
  index: SearchIndex,
  rawQuery: string,
  options: SearchOptions = {},
): SearchIndexItem[] {
  const query = normalizeText(rawQuery);
  if (!query) return [];

  const queryStripped = stripWaveDash(query);
  const kindFilter = options.kind && options.kind !== "all" ? options.kind : null;
  const limit = options.limit ?? DEFAULT_LIMIT;

  const scored: { item: SearchIndexItem; score: number }[] = [];

  for (const item of index.items) {
    if (kindFilter && item.kind !== kindFilter) continue;
    const score = scoreItem(item, query, queryStripped);
    if (score > 0) {
      scored.push({ item, score });
    }
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.item.term.length !== b.item.term.length) {
      return a.item.term.length - b.item.term.length;
    }
    return a.item.id.localeCompare(b.item.id);
  });

  return scored.slice(0, limit).map((entry) => entry.item);
}
