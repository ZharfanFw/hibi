"use client";

import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import type { ActiveTrack } from "@/lib/storage";
import { useAppPreferences } from "./AppPreferencesProvider";

interface TrackSwitcherProps {
  locale: Locale;
  currentTrack: ActiveTrack;
  mode: "link" | "switch";
  onSelectTrack?: (track: ActiveTrack) => void;
}

const TRACK_OPTIONS: readonly {
  id: ActiveTrack;
  segment: "n5" | "n4";
}[] = [
  { id: "jlpt-n5", segment: "n5" },
  { id: "jlpt-n4", segment: "n4" },
];

export function TrackSwitcher({
  locale,
  currentTrack,
  mode,
  onSelectTrack,
}: TrackSwitcherProps) {
  const messages = getMessages(locale);
  const { setActiveTrack } = useAppPreferences();

  function handleSelect(track: ActiveTrack) {
    setActiveTrack(track);
    onSelectTrack?.(track);
  }

  return (
    <div
      role="group"
      aria-label={messages.track.switcherLabel}
      className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-xl border border-border bg-surface p-1"
    >
      {TRACK_OPTIONS.map((option) => {
        const isActive = currentTrack === option.id;
        const label =
          option.id === "jlpt-n4"
            ? messages.track.n4Label
            : messages.track.n5Label;
        const baseClass =
          "inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-lg px-3.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 sm:text-sm lg:min-h-9";
        const stateClass = isActive
          ? "bg-accent text-accent-ink"
          : "text-ink-secondary hover:bg-elevated hover:text-ink";

        if (mode === "link") {
          return (
            <Link
              key={option.id}
              href={`/${locale}/${option.segment}`}
              aria-current={isActive ? "page" : undefined}
              onClick={() => handleSelect(option.id)}
              className={`${baseClass} ${stateClass}`}
            >
              {label}
            </Link>
          );
        }

        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={isActive}
            onClick={() => handleSelect(option.id)}
            className={`${baseClass} ${stateClass}`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
