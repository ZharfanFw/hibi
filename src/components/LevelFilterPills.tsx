"use client";

import type { LevelFilterValue, LevelSummary } from "@/lib/content/level-scope";
import type { Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";

interface LevelFilterPillsProps {
  locale: Locale;
  value: LevelFilterValue;
  onChange: (next: LevelFilterValue) => void;
  summary: LevelSummary;
}

export function LevelFilterPills({
  locale,
  value,
  onChange,
  summary,
}: LevelFilterPillsProps) {
  if (summary.availableLevels.length <= 1) {
    return null;
  }

  const messages = getMessages(locale);

  const options: readonly { id: LevelFilterValue; label: string; count: number }[] = [
    { id: "all", label: messages.reference.levelAll, count: summary.total },
    ...summary.availableLevels.map((level) => ({
      id: level,
      label: level,
      count: summary.counts[level] ?? 0,
    })),
  ];

  return (
    <div
      role="group"
      aria-label={messages.reference.levelFilterLabel}
      className="flex flex-wrap items-center gap-2"
    >
      <span className="text-xs font-semibold text-ink-muted">
        {messages.reference.levelFilterLabel}:
      </span>
      {options.map((option) => {
        const isSelected = value === option.id;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onChange(option.id)}
            className={`inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 active:scale-[0.98] ${
              isSelected
                ? "border-accent bg-accent text-accent-ink"
                : "border-border bg-surface text-ink-secondary hover:bg-elevated hover:text-ink"
            }`}
          >
            <span>{option.label}</span>
            <span
              className={`tabular-nums rounded px-1.5 py-0.5 text-[11px] leading-none ${
                isSelected
                  ? "bg-accent-ink/20 text-accent-ink"
                  : "bg-elevated text-ink-muted"
              }`}
            >
              {option.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
