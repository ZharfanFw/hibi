"use client";

interface LevelEmptyStateProps {
  message: string;
  resetLabel: string;
  onReset: () => void;
}

export function LevelEmptyState({
  message,
  resetLabel,
  onReset,
}: LevelEmptyStateProps) {
  return (
    <div className="rounded-xl border border-dashed border-border-strong bg-surface p-6 text-center">
      <p className="text-sm text-ink-secondary">{message}</p>
      <button
        type="button"
        onClick={onReset}
        className="mt-3 inline-flex min-h-11 items-center rounded-lg border border-accent/40 bg-accent-soft px-4 text-xs font-semibold text-accent transition-colors hover:bg-accent hover:text-accent-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
      >
        {resetLabel}
      </button>
    </div>
  );
}
