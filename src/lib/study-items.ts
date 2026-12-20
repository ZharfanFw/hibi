import { ALL_KANA } from "@/data/kana";
import { KANJI_N5 } from "@/data/kanji-n5";
import { VOCAB_N5 } from "@/data/vocab-n5";
import { GRAMMAR_N5 } from "@/data/grammar-n5";
import { N5_UNITS } from "@/data/units-n5";
import { resolveContentHref } from "./content/routes";
import type { BilingualText, Locale } from "./i18n";

export type StudyItemKind = "kana" | "kanji" | "vocab" | "grammar";

export interface StudyItemSummary {
  id: string;
  kind: StudyItemKind;
  front: string;
  reading: string;
  romaji?: string;
  meaning: BilingualText;
  extra?: BilingualText;
}

const STUDY_ITEM_MAP: ReadonlyMap<string, StudyItemSummary> = (() => {
  const map = new Map<string, StudyItemSummary>();

  for (const kana of ALL_KANA) {
    map.set(kana.id, {
      id: kana.id,
      kind: "kana",
      front: kana.char,
      reading: kana.romaji,
      romaji: kana.romaji,
      meaning: {
        id: `${kana.script === "hiragana" ? "Hiragana" : "Katakana"} · ${kana.romaji}`,
        en: `${kana.script === "hiragana" ? "Hiragana" : "Katakana"} · ${kana.romaji}`,
      },
      extra: kana.note,
    });
  }

  for (const kanji of KANJI_N5) {
    const readingParts = [
      ...kanji.onyomi,
      ...kanji.kunyomi,
    ];
    map.set(kanji.id, {
      id: kanji.id,
      kind: "kanji",
      front: kanji.char,
      reading: readingParts.join("・"),
      meaning: kanji.meaning,
    });
  }

  for (const vocab of VOCAB_N5) {
    map.set(vocab.id, {
      id: vocab.id,
      kind: "vocab",
      front: vocab.word,
      reading: vocab.reading,
      romaji: vocab.romaji,
      meaning: vocab.meaning,
    });
  }

  for (const grammar of GRAMMAR_N5) {
    map.set(grammar.id, {
      id: grammar.id,
      kind: "grammar",
      front: grammar.pattern,
      reading: "",
      meaning: grammar.title,
      extra: grammar.explanation,
    });
  }

  return map;
})();

export function getStudyItemById(id: string): StudyItemSummary | null {
  return STUDY_ITEM_MAP.get(id) ?? null;
}

export function getStudyItemHref(id: string, locale: Locale): string | null {
  return resolveContentHref(id, locale);
}

export function getStarterStudyItemIds(): string[] {
  return [
    ...ALL_KANA.slice(0, 3).map((k) => k.id),
    ...KANJI_N5.slice(0, 3).map((k) => k.id),
    ...VOCAB_N5.slice(0, 4).map((v) => v.id),
    ...GRAMMAR_N5.slice(0, 2).map((g) => g.id),
  ];
}

export function getUnitStudyItemIds(unitId: string): ReadonlySet<string> {
  const unit = N5_UNITS.find((u) => u.id === unitId);
  if (!unit) return new Set();
  return new Set([...unit.kanjiIds, ...unit.vocabIds, ...unit.grammarIds]);
}

export function findOrphanStudyItemIds(ids: readonly string[]): string[] {
  return ids.filter((id) => !STUDY_ITEM_MAP.has(id));
}
