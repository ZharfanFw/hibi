"use client";

import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { ArrowRight, Search, X } from "lucide-react";
import type { VocabEntry } from "@/lib/content/schema";
import { type BilingualText, type Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import type { LearningStatus } from "@/lib/storage";
import { useAppPreferences } from "./AppPreferencesProvider";
import { BilingualCopy } from "./BilingualCopy";
import { KanaRomajiText } from "./KanaRomajiText";
import { LevelFilterPills, type LevelFilterValue } from "./LevelFilterPills";

export interface VocabUnitOption {
  id: string;
  order: number;
  level?: VocabEntry["jlptLevel"];
  title: BilingualText;
}

export interface VocabSummaryItem {
  id: string;
  slug: string;
  word: string;
  reading: string;
  romaji: string;
  meaning: BilingualText;
  partOfSpeech: VocabEntry["partOfSpeech"];
  jlptLevel: VocabEntry["jlptLevel"];
  hasConjugation: boolean;
  unitIds?: readonly string[];
}

interface VocabBrowserProps {
  locale: Locale;
  items: readonly VocabSummaryItem[];
  units?: readonly VocabUnitOption[];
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

export function VocabBrowser({ locale, items, units = [] }: VocabBrowserProps) {
  const messages = getMessages(locale);
  const { status: prefsStatus, snapshot, preferences } = useAppPreferences();
  const searchInputId = useId();
  const [query, setQuery] = useState("");
  const [levelFilter, setLevelFilter] = useState<LevelFilterValue>("all");
  const [activeFilter, setActiveFilter] = useState<"all" | VocabEntry["partOfSpeech"]>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | LearningStatus>("all");
  const [unitFilter, setUnitFilter] = useState<string>("all");

  const learningStates: Record<string, LearningStatus> =
    prefsStatus === "ready" ? snapshot.learningStates : {};

  const levelCounts = useMemo(() => {
    let n5 = 0;
    let n4 = 0;
    for (const item of items) {
      if (item.jlptLevel === "N5") n5 += 1;
      else if (item.jlptLevel === "N4") n4 += 1;
    }
    return { all: items.length, N5: n5, N4: n4 };
  }, [items]);

  const levelScopedItems = useMemo(() => {
    if (levelFilter === "all") return items;
    return items.filter((item) => item.jlptLevel === levelFilter);
  }, [items, levelFilter]);

  const visibleUnits = useMemo(() => {
    if (levelFilter === "all") return units;
    return units.filter((unit) => (unit.level ?? "N5") === levelFilter);
  }, [levelFilter, units]);

  const countsByPos = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of levelScopedItems) {
      map.set(item.partOfSpeech, (map.get(item.partOfSpeech) ?? 0) + 1);
    }
    return map;
  }, [levelScopedItems]);

  const availableFilters = FILTER_ORDER.filter(
    (key) => key === "all" || (countsByPos.get(key) ?? 0) > 0,
  );

  const visibleItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase().normalize("NFKC");
    return levelScopedItems.filter((item) => {
      if (activeFilter !== "all" && item.partOfSpeech !== activeFilter) {
        return false;
      }
      if (unitFilter !== "all") {
        if (!item.unitIds || !item.unitIds.includes(unitFilter)) {
          return false;
        }
      }
      if (statusFilter !== "all") {
        const itemStatus: LearningStatus = learningStates[item.id] ?? "new";
        if (itemStatus !== statusFilter) {
          return false;
        }
      }
      if (normalizedQuery) {
        const haystack = [
          item.word,
          item.reading,
          item.romaji,
          item.meaning.id,
          item.meaning.en ?? "",
        ]
          .join(" ")
          .toLowerCase()
          .normalize("NFKC");
        if (!haystack.includes(normalizedQuery)) {
          return false;
        }
      }
      return true;
    });
  }, [activeFilter, learningStates, levelScopedItems, query, statusFilter, unitFilter]);

  function handleLevelChange(nextLevel: LevelFilterValue) {
    setLevelFilter(nextLevel);
    if (nextLevel !== "all" && unitFilter !== "all") {
      const selectedUnit = units.find((u) => u.id === unitFilter);
      if (selectedUnit && (selectedUnit.level ?? "N5") !== nextLevel) {
        setUnitFilter("all");
      }
    }
  }

  function resetAllFilters() {
    setQuery("");
    setLevelFilter("all");
    setActiveFilter("all");
    setStatusFilter("all");
    setUnitFilter("all");
  }

  const statusFilters: readonly { value: "all" | LearningStatus; label: string }[] = [
    { value: "all", label: messages.vocab.filterAll },
    { value: "new", label: messages.learning.statusNew },
    { value: "learning", label: messages.learning.statusLearning },
    { value: "mastered", label: messages.learning.statusMastered },
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-4 rounded-xl border border-border bg-surface p-4 sm:p-5">
        <div className="relative">
          <label htmlFor={searchInputId} className="sr-only">
            {messages.vocab.searchLabel}
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            id={searchInputId}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={messages.vocab.searchPlaceholder}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            className="min-h-11 w-full rounded-xl border border-border bg-canvas pr-12 pl-10 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
          />
          {query.trim().length > 0 ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label={messages.vocab.clearSearch}
              className="absolute top-1/2 right-1 inline-flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-elevated hover:text-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <LevelFilterPills
          locale={locale}
          value={levelFilter}
          onChange={handleLevelChange}
          counts={levelCounts}
        />

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="group"
            aria-label={messages.vocab.statusFilterLabel}
            className="flex flex-wrap items-center gap-2"
          >
            <span className="text-xs font-semibold text-ink-muted">
              {messages.vocab.statusFilterLabel}:
            </span>
            {statusFilters.map((filter) => {
              const selected = statusFilter === filter.value;
              return (
                <button
                  key={filter.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setStatusFilter(filter.value)}
                  className={`inline-flex min-h-11 items-center rounded-lg border px-3 text-xs font-semibold transition-colors active:scale-[0.98] ${
                    selected
                      ? "border-accent bg-accent text-accent-ink"
                      : "border-border bg-canvas text-ink-secondary hover:bg-elevated hover:text-ink"
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>

          {visibleUnits.length > 0 ? (
            <div
              role="group"
              aria-label={messages.vocab.unitFilterLabel}
              className="flex flex-wrap items-center gap-2"
            >
              <span className="text-xs font-semibold text-ink-muted">
                {messages.vocab.unitFilterLabel}:
              </span>
              <button
                type="button"
                aria-pressed={unitFilter === "all"}
                onClick={() => setUnitFilter("all")}
                className={`inline-flex min-h-11 items-center rounded-lg border px-3 text-xs font-semibold transition-colors active:scale-[0.98] ${
                  unitFilter === "all"
                    ? "border-accent bg-accent text-accent-ink"
                    : "border-border bg-canvas text-ink-secondary hover:bg-elevated hover:text-ink"
                }`}
              >
                {messages.vocab.unitAll}
              </button>
              {visibleUnits.map((unit) => {
                const selected = unitFilter === unit.id;
                return (
                  <button
                    key={unit.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setUnitFilter(unit.id)}
                    className={`inline-flex min-h-11 items-center rounded-lg border px-3 text-xs font-semibold transition-colors active:scale-[0.98] ${
                      selected
                        ? "border-accent bg-accent text-accent-ink"
                        : "border-border bg-canvas text-ink-secondary hover:bg-elevated hover:text-ink"
                    }`}
                  >
                    {unit.level === "N4"
                      ? `N4 Unit ${unit.order}`
                      : `Unit ${unit.order}`}
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>
      </div>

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
                ? levelScopedItems.length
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
            onClick={resetAllFilters}
            className="mt-3 inline-flex min-h-11 items-center rounded-lg border border-accent/40 bg-accent-soft px-4 text-xs font-semibold text-accent transition-colors hover:bg-accent hover:text-accent-ink"
          >
            {messages.vocab.resetFilter}
          </button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((item) => {
            const hasSeparateReading = item.reading !== item.word;
            const itemStatus: LearningStatus = learningStates[item.id] ?? "new";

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
                    <div className="flex items-center gap-1.5">
                      {prefsStatus === "ready" && itemStatus !== "new" ? (
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                            itemStatus === "mastered"
                              ? "border-success/40 bg-success-soft text-success"
                              : "border-accent/40 bg-accent-soft text-accent"
                          }`}
                        >
                          {itemStatus === "mastered"
                            ? messages.learning.statusMastered
                            : messages.learning.statusLearning}
                        </span>
                      ) : null}
                      <ArrowRight
                        className="mt-1 h-4 w-4 shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent"
                        aria-hidden="true"
                      />
                    </div>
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
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded bg-accent-soft px-1.5 py-0.5 text-[10px] font-semibold text-accent">
                      {item.jlptLevel}
                    </span>
                    <span className="rounded bg-elevated px-2 py-0.5 font-medium text-ink-secondary">
                      {messages.vocab.posLabels[item.partOfSpeech]}
                    </span>
                  </div>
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
