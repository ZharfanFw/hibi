"use client";

import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import type { DokkaiEntry } from "@/lib/content/schema";
import type { BilingualText, Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { BilingualCopy } from "./BilingualCopy";
import { LevelEmptyState } from "./LevelEmptyState";
import { LevelFilterPills } from "./LevelFilterPills";
import { useLevelScope } from "./useLevelScope";

export interface DokkaiSummaryItem {
  id: string;
  slug: string;
  jlptLevel: DokkaiEntry["jlptLevel"];
  title: BilingualText;
  preview: string;
  questionCount: number;
}

interface DokkaiBrowserProps {
  locale: Locale;
  items: readonly DokkaiSummaryItem[];
}

export function DokkaiBrowser({ locale, items }: DokkaiBrowserProps) {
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
        {messages.dokkai.emptyList}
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
          {visibleItems.length} {messages.dokkai.countLabel}
        </span>
      </div>

      {visibleItems.length === 0 ? (
        <LevelEmptyState
          message={messages.reference.emptyLevelFilter}
          resetLabel={messages.reference.resetLevelFilter}
          onReset={() => setLevelFilter("all")}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((entry, idx) => (
            <Link
              key={entry.id}
              href={`/${locale}/dokkai/${entry.slug}`}
              className="group flex h-full flex-col justify-between rounded-xl border border-border bg-surface p-5 transition-colors hover:border-accent/50 hover:bg-accent-soft/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft text-accent">
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="tabular-nums rounded-md border border-border bg-elevated px-2 py-0.5 text-[11px] font-semibold text-ink-secondary">
                    {entry.jlptLevel} · #{idx + 1}
                  </span>
                </div>

                <h2 className="text-lg font-semibold tracking-tight text-ink">
                  <BilingualCopy content={entry.title} locale={locale} />
                </h2>

                <p className="jp-text line-clamp-2 text-sm text-ink-secondary">
                  {entry.preview}…
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs">
                <span className="tabular-nums text-ink-muted">
                  {entry.questionCount} {messages.dokkai.questionCountUnit}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-accent">
                  {messages.n5.openList}
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
