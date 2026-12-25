"use client";

import Link from "next/link";
import type { KanjiEntry } from "@/lib/content/schema";
import type { BilingualText, Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { BilingualCopy } from "./BilingualCopy";
import { LevelEmptyState } from "./LevelEmptyState";
import { LevelFilterPills } from "./LevelFilterPills";
import { useLevelScope } from "./useLevelScope";

export interface KanjiSummaryItem {
  id: string;
  slug: string;
  char: string;
  strokeCount: number;
  jlptLevel: KanjiEntry["jlptLevel"];
  meaning: BilingualText;
  primaryReading: string;
}

interface KanjiBrowserProps {
  locale: Locale;
  items: readonly KanjiSummaryItem[];
}

export function KanjiBrowser({ locale, items }: KanjiBrowserProps) {
  const messages = getMessages(locale);
  const {
    levelFilter,
    setLevelFilter,
    summary,
    scopedItems: visibleItems,
  } = useLevelScope(items);

  if (items.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-border-strong bg-surface p-6 text-sm text-ink-secondary">
        {messages.kanji.emptyList}
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <LevelFilterPills
          locale={locale}
          value={levelFilter}
          onChange={setLevelFilter}
          summary={summary}
        />
        <span className="tabular-nums text-xs font-semibold text-ink-secondary">
          {visibleItems.length} {messages.kanji.countLabel}
        </span>
      </div>

      {visibleItems.length === 0 ? (
        <LevelEmptyState
          message={messages.reference.emptyLevelFilter}
          resetLabel={messages.reference.resetLevelFilter}
          onReset={() => setLevelFilter("all")}
        />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {visibleItems.map((entry) => (
            <Link
              key={entry.id}
              href={`/${locale}/kanji/${entry.slug}`}
              className="group flex flex-col justify-between rounded-xl border border-border bg-surface p-4 transition-colors hover:border-accent/60 hover:bg-accent-soft/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="jp-text text-5xl font-medium leading-none text-ink transition-colors group-hover:text-accent">
                  {entry.char}
                </span>
                <div className="flex flex-col items-end gap-1">
                  <span className="tabular-nums rounded bg-elevated px-1.5 py-0.5 text-[11px] font-medium text-ink-muted">
                    {entry.strokeCount}
                  </span>
                  <span className="rounded bg-accent-soft px-1.5 py-0.5 text-[10px] font-semibold text-accent">
                    {entry.jlptLevel}
                  </span>
                </div>
              </div>

              <div className="mt-4 space-y-1">
                <p className="text-sm font-semibold leading-snug text-ink">
                  <BilingualCopy content={entry.meaning} locale={locale} />
                </p>
                <p className="jp-text truncate text-xs text-ink-secondary">
                  {entry.primaryReading}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
