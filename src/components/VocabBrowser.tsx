"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import type { VocabEntry } from "@/lib/content/schema";
import { type BilingualText, type Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { useAppPreferences } from "./AppPreferencesProvider";
import { BilingualCopy } from "./BilingualCopy";
import { KanaRomajiText } from "./KanaRomajiText";

export interface VocabSummaryItem {
  id: string;
  slug: string;
  word: string;
  reading: string;
  romaji: string;
  meaning: BilingualText;
  partOfSpeech: VocabEntry["partOfSpeech"];
  hasConjugation: boolean;
}

interface VocabBrowserProps {
  locale: Locale;
  items: readonly VocabSummaryItem[];
}

const FILTER_ORDER: readonly ("all" | VocabEntry["partOfSpeech"])[] = [
  "all",
  "noun",
  "godan-verb",
  "ichidan-verb",
  "irregular-verb",
  "i-adjective",
  "na-adjective",
  "adverb",
  "expression",
  "counter",
  "particle",
];

export function VocabBrowser({ locale, items }: VocabBrowserProps) {
  const messages = getMessages(locale);
  const { preferences } = useAppPreferences();
  const [activeFilter, setActiveFilter] = useState<"all" | VocabEntry["partOfSpeech"]>("all");

  const countsByPos = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of items) {
      map.set(item.partOfSpeech, (map.get(item.partOfSpeech) ?? 0) + 1);
    }
    return map;
  }, [items]);

  const availableFilters = FILTER_ORDER.filter(
    (key) => key === "all" || (countsByPos.get(key) ?? 0) > 0,
  );

  const visibleItems = useMemo(() => {
    if (activeFilter === "all") return items;
    return items.filter((item) => item.partOfSpeech === activeFilter);
  }, [activeFilter, items]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label={messages.vocab.filterLabel}
          className="flex flex-wrap items-center gap-2"
        >
          {availableFilters.map((filterKey) => {
            const isSelected = activeFilter === filterKey;
            const label =
              filterKey === "all"
                ? messages.vocab.filterAll
                : messages.vocab.posLabels[filterKey];
            const count =
              filterKey === "all"
                ? items.length
                : (countsByPos.get(filterKey) ?? 0);

            return (
              <button
                key={filterKey}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setActiveFilter(filterKey)}
                className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors active:scale-[0.98] ${
                  isSelected
                    ? "border-accent bg-accent text-accent-ink"
                    : "border-border bg-surface text-ink-secondary hover:bg-elevated hover:text-ink"
                }`}
              >
                <span>{label}</span>
                <span
                  className={`tabular-nums rounded px-1.5 py-0.5 text-[11px] leading-none ${
                    isSelected
                      ? "bg-accent-ink/20 text-accent-ink"
                      : "bg-elevated text-ink-muted"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <p className="tabular-nums text-xs font-medium text-ink-muted">
          {visibleItems.length} {messages.vocab.countLabel}
        </p>
      </div>

      {visibleItems.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border-strong bg-surface p-6 text-center">
          <p className="text-sm text-ink-secondary">
            {messages.vocab.emptyFilter}
          </p>
          <button
            type="button"
            onClick={() => setActiveFilter("all")}
            className="mt-3 inline-flex min-h-11 items-center rounded-lg border border-accent/40 bg-accent-soft px-4 text-xs font-semibold text-accent transition-colors hover:bg-accent hover:text-accent-ink"
          >
            {messages.vocab.resetFilter}
          </button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((item) => {
            const hasSeparateReading = item.reading !== item.word;

            return (
              <Link
                key={item.id}
                href={`/${locale}/vocab/${item.slug}`}
                className="group flex h-full flex-col justify-between rounded-xl border border-border bg-surface p-4 transition-colors hover:border-accent/60 hover:bg-accent-soft/40"
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="jp-text text-2xl font-medium text-ink">
                      {hasSeparateReading ? (
                        <ruby>
                          {item.word}
                          {preferences.showFurigana ? (
                            <rt>{item.reading}</rt>
                          ) : null}
                        </ruby>
                      ) : (
                        item.word
                      )}
                    </span>
                    <ArrowRight
                      className="mt-1 h-4 w-4 shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent"
                      aria-hidden="true"
                    />
                  </div>

                  <KanaRomajiText
                    romaji={item.romaji}
                    className="block text-xs font-medium text-accent"
                  />

                  <p className="text-sm leading-snug text-ink-secondary">
                    <BilingualCopy content={item.meaning} locale={locale} />
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2.5 text-[11px]">
                  <span className="rounded bg-elevated px-2 py-0.5 font-medium text-ink-secondary">
                    {messages.vocab.posLabels[item.partOfSpeech]}
                  </span>
                  {item.hasConjugation ? (
                    <span className="font-medium text-accent">
                      {messages.vocab.formMasu} · {messages.vocab.formTe} · {messages.vocab.formNai}
                    </span>
                  ) : null}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
