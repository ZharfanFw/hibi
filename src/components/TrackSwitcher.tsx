"use client";

import Link from "next/link";
import { TRACK_DESCRIPTOR_LIST, getTrackRoute } from "@/lib/content/routes";
import type { Locale } from "@/lib/i18n";
import { getMessages, getTrackCopy } from "@/lib/messages";
import type { ActiveTrack } from "@/lib/storage";
import { useActiveTrack } from "./AppPreferencesProvider";

interface TrackSwitcherProps {
  locale: Locale;
  currentTrack: ActiveTrack;
  mode: "link" | "switch";
  onSelectTrack?: (track: ActiveTrack) => void;
}

export function TrackSwitcher({
  locale,
  currentTrack,
  mode,
  onSelectTrack,
}: TrackSwitcherProps) {
  const messages = getMessages(locale);
  const { setActiveTrack } = useActiveTrack();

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
      {TRACK_DESCRIPTOR_LIST.map((descriptor) => {
        const isActive = currentTrack === descriptor.track;
        const label = getTrackCopy(descriptor.track, messages).label;
        const baseClass =
          "inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-lg px-3.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 sm:text-sm lg:min-h-9";
        const stateClass = isActive
          ? "bg-accent text-accent-ink"
          : "text-ink-secondary hover:bg-elevated hover:text-ink";

        if (mode === "link") {
          return (
            <Link
              key={descriptor.track}
              href={getTrackRoute(descriptor.track, locale)}
              aria-current={isActive ? "page" : undefined}
              onClick={() => handleSelect(descriptor.track)}
              className={`${baseClass} ${stateClass}`}
            >
              {label}
            </Link>
          );
        }

        return (
          <button
            key={descriptor.track}
            type="button"
            aria-pressed={isActive}
            onClick={() => handleSelect(descriptor.track)}
            className={`${baseClass} ${stateClass}`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
