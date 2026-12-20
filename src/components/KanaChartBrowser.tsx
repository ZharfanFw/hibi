"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, X } from "lucide-react";
import type { KanaCategory, KanaCol, KanaRow, KanaScript } from "@/lib/content/schema";
import {
  KANA_ROWS_BASIC,
  KANA_ROWS_DAKUTEN,
  KANA_ROWS_HANDAKUTEN,
  KANA_ROWS_YOON,
  KANA_VOWEL_COLS,
  KANA_YOON_COLS,
} from "@/lib/kana-layout";
import type { BilingualText, Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import type { LearningStatus } from "@/lib/storage";
import { useAppPreferences } from "./AppPreferencesProvider";
import { BilingualCopy } from "./BilingualCopy";

export interface KanaChartItem {
  id: string;
  slug: string;
  char: string;
  romaji: string;
  category: KanaCategory;
  row: KanaRow;
  col: KanaCol;
  example?: {
    word: string;
    reading: string;
    romaji: string;
    meaning: BilingualText;
  };
}

interface KanaChartBrowserProps {
  locale: Locale;
  initialScript?: KanaScript;
  hiragana: readonly KanaChartItem[];
  katakana: readonly KanaChartItem[];
}

function getRowLabel(row: KanaRow): string {
  return row === "n-single" ? "n" : row;
}

interface KanaGridSectionProps {
  id: string;
  title: string;
  description: string;
  rows: readonly KanaRow[];
  cols: readonly KanaCol[];
  entries: readonly KanaChartItem[];
  showRomaji: boolean;
  locale: Locale;
  learningStates: Record<string, LearningStatus>;
  selectedId: string | null;
  onSelect: (item: KanaChartItem) => void;
}

function KanaGridSection({
  id,
  title,
  description,
  rows,
  cols,
  entries,
  showRomaji,
  locale,
  learningStates,
  selectedId,
  onSelect,
}: KanaGridSectionProps) {
  const messages = getMessages(locale);
  const byCell = useMemo(() => {
    const map = new Map<string, KanaChartItem>();
    for (const entry of entries) {
      map.set(`${entry.row}:${entry.col}`, entry);
    }
    return map;
  }, [entries]);

  const isFiveCol = cols.length === 5;
  const gridTemplateClass = isFiveCol
    ? "grid-cols-[1.5rem_repeat(5,minmax(0,1fr))] sm:grid-cols-[2.75rem_repeat(5,minmax(0,1fr))]"
    : "grid-cols-[2rem_repeat(3,minmax(0,1fr))] sm:grid-cols-[3.25rem_repeat(3,minmax(0,1fr))]";

  return (
    <section id={id} className="scroll-mt-28 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2 border-b border-border pb-3">
        <div className="space-y-1">
          <h2 className="text-xl font-bold tracking-tight text-ink">{title}</h2>
          <p className="text-sm text-ink-secondary">{description}</p>
        </div>
        <span className="tabular-nums rounded-md border border-border bg-elevated px-2.5 py-1 text-xs font-medium text-ink-secondary">
          {entries.length} {messages.kana.kanaCountLabel}
        </span>
      </div>

      {entries.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border-strong bg-surface p-6 text-sm text-ink-secondary">
          {messages.kana.emptySection}
        </p>
      ) : (
        <div className="rounded-2xl border border-border bg-surface p-2.5 sm:p-4">
          <div className={`grid gap-1 sm:gap-2 ${gridTemplateClass}`}>
            <div aria-hidden="true" />
            {cols.map((col) => (
              <div
                key={col}
                className="pb-1 text-center text-xs font-semibold tracking-wider text-ink-muted uppercase"
              >
                {col}
              </div>
            ))}

            {rows.map((row) => {
              if (row === "n-single") {
                const singleEntry = byCell.get("n-single:single");
                if (!singleEntry) return null;
                return (
                  <div key={row} className="contents">
                    <div className="flex items-center justify-center text-xs font-semibold text-ink-muted uppercase">
                      {getRowLabel(row)}
                    </div>
                    <KanaCell
                      entry={singleEntry}
                      showRomaji={showRomaji}
                      locale={locale}
                      mastery={learningStates[singleEntry.id] ?? "new"}
                      selected={selectedId === singleEntry.id}
                      onSelect={onSelect}
                    />
                    <div className="col-span-4" aria-hidden="true" />
                  </div>
                );
              }

              return (
                <div key={row} className="contents">
                  <div className="flex items-center justify-center text-xs font-semibold text-ink-muted uppercase">
                    {getRowLabel(row)}
                  </div>
                  {cols.map((col) => {
                    const entry = byCell.get(`${row}:${col}`);
                    if (!entry) {
                      return (
                        <div
                          key={`${row}-${col}`}
                          aria-hidden="true"
                          className="min-h-14 rounded-xl border border-dashed border-border/70 bg-canvas/40 sm:min-h-[4.25rem]"
                        />
                      );
                    }
                    return (
                      <KanaCell
                        key={entry.id}
                        entry={entry}
                        showRomaji={showRomaji}
                        locale={locale}
                        mastery={learningStates[entry.id] ?? "new"}
                        selected={selectedId === entry.id}
                        onSelect={onSelect}
                      />
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}

function KanaCell({
  entry,
  showRomaji,
  locale,
  mastery,
  selected,
  onSelect,
}: {
  entry: KanaChartItem;
  showRomaji: boolean;
  locale: Locale;
  mastery: LearningStatus;
  selected: boolean;
  onSelect: (item: KanaChartItem) => void;
}) {
  const messages = getMessages(locale);
  const masteryLabel =
    mastery === "mastered"
      ? messages.learning.statusMastered
      : mastery === "learning"
        ? messages.learning.statusLearning
        : messages.learning.statusNew;
  const dotClass =
    mastery === "mastered"
      ? "bg-success"
      : mastery === "learning"
        ? "bg-accent"
        : "bg-border-strong/60";
  const borderClass = selected
    ? "border-accent bg-accent-soft ring-2 ring-accent/35"
    : mastery === "mastered"
      ? "border-success/50 bg-success-soft/40 hover:border-success"
      : mastery === "learning"
        ? "border-accent/45 bg-accent-soft/30 hover:border-accent"
        : "border-border bg-canvas/60 hover:border-accent/60 hover:bg-accent-soft";

  return (
    <button
      type="button"
      onClick={() => onSelect(entry)}
      aria-pressed={selected}
      aria-label={`${entry.char} (${entry.romaji}) — ${masteryLabel}`}
      className={`group relative flex min-h-14 w-full flex-col items-center justify-center rounded-xl border px-1 py-2 text-center transition-colors active:scale-[0.98] sm:min-h-[4.5rem] sm:px-2 ${borderClass}`}
    >
      <span
        aria-hidden="true"
        title={masteryLabel}
        className={`absolute top-1.5 right-1.5 h-2 w-2 rounded-full ${dotClass}`}
      />
      <span
        className={`jp-text font-medium leading-tight text-ink transition-colors group-hover:text-accent ${
          entry.category === "yoon"
            ? "text-xl sm:text-2xl"
            : "text-2xl sm:text-[1.75rem]"
        }`}
      >
        {entry.char}
      </span>
      {showRomaji ? (
        <span className="mt-1 text-xs font-medium leading-none text-ink-secondary group-hover:text-accent">
          {entry.romaji}
        </span>
      ) : null}
    </button>
  );
}

export function KanaChartBrowser({
  locale,
  initialScript = "hiragana",
  hiragana,
  katakana,
}: KanaChartBrowserProps) {
  const messages = getMessages(locale);
  const { status, snapshot, preferences, toggleRomaji } = useAppPreferences();
  const [script, setScript] = useState<KanaScript>(initialScript);
  const [previewItem, setPreviewItem] = useState<KanaChartItem | null>(null);

  useEffect(() => {
    const syncFromQuery = () => {
      const params = new URLSearchParams(window.location.search);
      const queryScript = params.get("script");
      if (queryScript === "katakana" || queryScript === "hiragana") {
        setScript(queryScript);
      }
    };
    window.addEventListener("popstate", syncFromQuery);
    return () => window.removeEventListener("popstate", syncFromQuery);
  }, []);

  useEffect(() => {
    if (!previewItem) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setPreviewItem(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [previewItem]);

  function selectScript(next: KanaScript) {
    setScript(next);
    setPreviewItem(null);
    const url = new URL(window.location.href);
    url.searchParams.set("script", next);
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
  }

  function handleSelectCell(item: KanaChartItem) {
    setPreviewItem((current) => (current?.id === item.id ? null : item));
  }

  const learningStates: Record<string, LearningStatus> =
    status === "ready" ? snapshot.learningStates : {};

  const activeList = script === "hiragana" ? hiragana : katakana;
  const basic = useMemo(
    () => activeList.filter((item) => item.category === "basic"),
    [activeList],
  );
  const dakuten = useMemo(
    () => activeList.filter((item) => item.category === "dakuten"),
    [activeList],
  );
  const handakuten = useMemo(
    () => activeList.filter((item) => item.category === "handakuten"),
    [activeList],
  );
  const yoon = useMemo(
    () => activeList.filter((item) => item.category === "yoon"),
    [activeList],
  );

  const showRomaji = preferences.showRomaji;
  const toggleDisabled = status !== "ready";

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div
          role="tablist"
          aria-label={messages.kana.scriptTabsLabel}
          className="inline-flex w-full rounded-xl border border-border bg-canvas p-1 sm:w-auto"
        >
          {(["hiragana", "katakana"] as const).map((tab) => {
            const active = script === tab;
            const label =
              tab === "hiragana"
                ? messages.kana.hiraganaTab
                : messages.kana.katakanaTab;
            const sample = tab === "hiragana" ? "あ" : "ア";
            const count = tab === "hiragana" ? hiragana.length : katakana.length;

            return (
              <button
                key={tab}
                id={`tab-${tab}`}
                type="button"
                role="tab"
                tabIndex={active ? 0 : -1}
                aria-selected={active}
                aria-controls="kana-chart-panel"
                onClick={() => selectScript(tab)}
                onKeyDown={(event) => {
                  if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
                    event.preventDefault();
                    const nextTab: KanaScript =
                      tab === "hiragana" ? "katakana" : "hiragana";
                    selectScript(nextTab);
                    document.getElementById(`tab-${nextTab}`)?.focus();
                  }
                }}
                className={`inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors sm:flex-initial ${
                  active
                    ? "bg-accent text-accent-ink"
                    : "text-ink-secondary hover:bg-elevated hover:text-ink"
                }`}
              >
                <span className="jp-text text-base leading-none" aria-hidden="true">
                  {sample}
                </span>
                <span>{label}</span>
                <span
                  className={`tabular-nums rounded px-1.5 py-0.5 text-[11px] leading-none ${
                    active ? "bg-accent-ink/20 text-accent-ink" : "bg-elevated text-ink-muted"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleRomaji}
            aria-pressed={showRomaji}
            disabled={toggleDisabled}
            className={`inline-flex min-h-11 items-center gap-2 rounded-lg border px-3.5 text-xs font-semibold transition-colors disabled:opacity-60 ${
              showRomaji
                ? "border-accent bg-accent-soft text-accent"
                : "border-border bg-canvas text-ink-secondary hover:bg-elevated hover:text-ink"
            }`}
          >
            <span className="font-bold" aria-hidden="true">
              Aa
            </span>
            <span>{messages.kana.romajiToggleLabel}</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary">
            {script === "hiragana"
              ? messages.kana.hiraganaDesc
              : messages.kana.katakanaDesc}
          </p>
          <div
            aria-label={messages.kana.masteryLegendLabel}
            className="flex flex-wrap items-center gap-3 text-xs text-ink-muted"
          >
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-border-strong/60" aria-hidden="true" />
              {messages.learning.statusNew}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-accent" aria-hidden="true" />
              {messages.learning.statusLearning}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-success" aria-hidden="true" />
              {messages.learning.statusMastered}
            </span>
          </div>
        </div>

        <nav
          aria-label={messages.kana.categoryNavLabel}
          className="flex flex-wrap items-center gap-1.5 text-xs font-medium"
        >
          <a
            href="#kana-basic"
            className="inline-flex min-h-11 items-center rounded-lg border border-border bg-surface px-3 text-ink-secondary hover:bg-elevated hover:text-ink"
          >
            {messages.kana.categoryBasic}
          </a>
          <a
            href="#kana-dakuten"
            className="inline-flex min-h-11 items-center rounded-lg border border-border bg-surface px-3 text-ink-secondary hover:bg-elevated hover:text-ink"
          >
            {messages.kana.categoryDakuten}
          </a>
          <a
            href="#kana-handakuten"
            className="inline-flex min-h-11 items-center rounded-lg border border-border bg-surface px-3 text-ink-secondary hover:bg-elevated hover:text-ink"
          >
            {messages.kana.categoryHandakuten}
          </a>
          <a
            href="#kana-yoon"
            className="inline-flex min-h-11 items-center rounded-lg border border-border bg-surface px-3 text-ink-secondary hover:bg-elevated hover:text-ink"
          >
            {messages.kana.categoryYoon}
          </a>
        </nav>
      </div>

      <div
        id="kana-chart-panel"
        role="tabpanel"
        aria-labelledby={`tab-${script}`}
        className="space-y-10"
      >
        <KanaGridSection
          id="kana-basic"
          title={messages.kana.sectionBasic}
          description={messages.kana.sectionBasicDesc}
          rows={KANA_ROWS_BASIC}
          cols={KANA_VOWEL_COLS}
          entries={basic}
          showRomaji={showRomaji}
          locale={locale}
          learningStates={learningStates}
          selectedId={previewItem?.id ?? null}
          onSelect={handleSelectCell}
        />

        <KanaGridSection
          id="kana-dakuten"
          title={messages.kana.sectionDakuten}
          description={messages.kana.sectionDakutenDesc}
          rows={KANA_ROWS_DAKUTEN}
          cols={KANA_VOWEL_COLS}
          entries={dakuten}
          showRomaji={showRomaji}
          locale={locale}
          learningStates={learningStates}
          selectedId={previewItem?.id ?? null}
          onSelect={handleSelectCell}
        />

        <KanaGridSection
          id="kana-handakuten"
          title={messages.kana.sectionHandakuten}
          description={messages.kana.sectionHandakutenDesc}
          rows={KANA_ROWS_HANDAKUTEN}
          cols={KANA_VOWEL_COLS}
          entries={handakuten}
          showRomaji={showRomaji}
          locale={locale}
          learningStates={learningStates}
          selectedId={previewItem?.id ?? null}
          onSelect={handleSelectCell}
        />

        <KanaGridSection
          id="kana-yoon"
          title={messages.kana.sectionYoon}
          description={messages.kana.sectionYoonDesc}
          rows={KANA_ROWS_YOON}
          cols={KANA_YOON_COLS}
          entries={yoon}
          showRomaji={showRomaji}
          locale={locale}
          learningStates={learningStates}
          selectedId={previewItem?.id ?? null}
          onSelect={handleSelectCell}
        />
      </div>

      {previewItem ? (
        <aside
          aria-label={messages.kana.previewTitle}
          className="fixed inset-x-3 bottom-20 z-40 mx-auto max-w-2xl rounded-2xl border border-border-strong bg-surface p-4 shadow-2xl sm:bottom-6 sm:p-5"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 items-center gap-4">
              <div className="jp-text flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-border bg-canvas text-4xl font-medium text-ink">
                {previewItem.char}
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-accent">
                    {messages.kana.previewReadingLabel}: {previewItem.romaji}
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                      (learningStates[previewItem.id] ?? "new") === "mastered"
                        ? "border-success/40 bg-success-soft text-success"
                        : (learningStates[previewItem.id] ?? "new") === "learning"
                          ? "border-accent/40 bg-accent-soft text-accent"
                          : "border-border bg-elevated text-ink-muted"
                    }`}
                  >
                    {(learningStates[previewItem.id] ?? "new") === "mastered"
                      ? messages.learning.statusMastered
                      : (learningStates[previewItem.id] ?? "new") === "learning"
                        ? messages.learning.statusLearning
                        : messages.learning.statusNew}
                  </span>
                </div>
                {previewItem.example ? (
                  <p className="text-sm text-ink-secondary">
                    <span className="font-medium text-ink-muted">
                      {messages.kana.previewExampleLabel}:{" "}
                    </span>
                    <span className="jp-text font-semibold text-ink">
                      {previewItem.example.word}
                    </span>{" "}
                    <span className="text-xs text-ink-muted">
                      ({previewItem.example.reading} · {previewItem.example.romaji})
                    </span>{" "}
                    — <BilingualCopy content={previewItem.example.meaning} locale={locale} />
                  </p>
                ) : null}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setPreviewItem(null)}
              aria-label={messages.kana.previewClose}
              className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg border border-border bg-canvas text-ink-secondary transition-colors hover:bg-elevated hover:text-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <Link
              href={`/${locale}/kana/${previewItem.slug}`}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-accent px-4 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
            >
              {messages.kana.previewStrokeLink}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </aside>
      ) : null}
    </div>
  );
}
