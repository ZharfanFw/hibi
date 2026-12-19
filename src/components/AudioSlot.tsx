"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Volume2, VolumeX } from "lucide-react";
import type { AudioSlot as AudioSlotData } from "@/lib/content/schema";
import type { Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";

interface AudioSlotProps {
  audio?: AudioSlotData;
  locale: Locale;
  label?: string;
}

export function AudioSlot({ audio, locale, label }: AudioSlotProps) {
  const messages = getMessages(locale);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [hasError, setHasError] = useState(false);

  const audioUrl = audio?.url?.trim();
  const displayLabel = label ?? messages.kana.audioLabel;

  useEffect(() => {
    setHasError(false);
  }, [audioUrl]);

  if (!audioUrl || hasError) {
    return (
      <div className="rounded-xl border border-dashed border-border-strong bg-elevated/60 p-4">
        <div className="flex items-start gap-3">
          <span
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-ink-muted"
            aria-hidden="true"
          >
            <VolumeX className="h-4 w-4" />
          </span>
          <div className="min-w-0 space-y-1">
            <p className="text-xs font-semibold tracking-wide text-ink-muted uppercase">
              {displayLabel}
            </p>
            <p className="text-sm font-medium text-ink">
              {messages.kana.audioUnavailableTitle}
            </p>
            <p className="text-xs leading-relaxed text-ink-secondary">
              {messages.kana.audioUnavailableBody}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-elevated/50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-ink-muted uppercase">
          <Volume2 className="h-4 w-4 text-accent" aria-hidden="true" />
          <span>{displayLabel}</span>
        </div>
        <button
          type="button"
          onClick={() => {
            audioRef.current?.play().catch(() => setHasError(true));
          }}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-accent/40 bg-accent-soft px-3.5 text-xs font-semibold text-accent transition-colors hover:bg-accent hover:text-accent-ink"
        >
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
          {messages.kana.audioPlay}
        </button>
      </div>
      <audio
        ref={audioRef}
        src={audioUrl}
        preload="none"
        controls
        onError={() => setHasError(true)}
        className="mt-3 w-full"
      />
    </div>
  );
}
