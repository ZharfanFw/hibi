"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { GrammarEntry } from "@/lib/content/schema";
import type { BilingualText, Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { BilingualCopy } from "./BilingualCopy";
import { LevelEmptyState } from "./LevelEmptyState";
import { LevelFilterPills } from "./LevelFilterPills";
import { useLevelScope } from "./useLevelScope";

export interface BunpouSummaryItem {
  id: string;
  slug: string;
  pattern: string;
  jlptLevel: GrammarEntry["jlptLevel"];
  title: BilingualText;
  explanation: BilingualText;
  exampleCount: number;
}

interface BunpouBrowserProps {
  locale: Locale;
  items: readonly BunpouSummaryItem[];
}

export function BunpouBrowser({ locale, items }: BunpouBrowserProps) {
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
        {messages.bunpou.emptyList}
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
        <span className="tabular-nums text-xs font-medium text-ink-secondary">
          {visibleItems.length} {messages.bunpou.countLabel}
        </span>
      </div>

      {visibleItems.length === 0 ? (
        <LevelEmptyState
          message={messages.reference.emptyLevelFilter}
          resetLabel={messages.reference.resetLevelFilter}
          onReset={() => setLevelFilter("all")}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {visibleItems.map((entry, idx) => (
            <Link
              key={entry.id}
              href={`/${locale}/bunpou/${entry.slug}`}
              className="group flex h-full flex-col justify-between rounded-xl border border-border bg-surface p-5 transition-colors hover:border-accent/50 hover:bg-accent-soft/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="tabular-nums inline-flex h-7 w-7 items-center justify-center rounded-lg border border-accent/30 bg-accent-soft text-xs font-semibold text-accent">
                    {idx + 1}
                  </span>
                  <span className="rounded-md border border-border bg-elevated px-2 py-0.5 text-[11px] font-semibold text-ink-secondary">
                    {entry.jlptLevel}
                  </span>
                </div>

                <p className="jp-text text-xl font-semibold text-ink sm:text-2xl">
                  {entry.pattern}
                </p>

                <h2 className="text-base font-semibold tracking-tight text-ink">
                  <BilingualCopy content={entry.title} locale={locale} />
                </h2>

                <p className="line-clamp-2 text-sm leading-relaxed text-ink-secondary">
                  <BilingualCopy content={entry.explanation} locale={locale} />
                </p>
              </div>

              <div className="mt-4 flex items-center justify-end gap-1 border-t border-border pt-3 text-xs font-semibold text-accent">
                <span>
                  {entry.exampleCount} {messages.n5.itemCountUnit}
                </span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
