"use client";

import { useId, useState } from "react";
import { ChevronDown, ChevronUp, FileText, VolumeX } from "lucide-react";
import type { CrossLinkMap } from "@/lib/content/cross-link";
import type { AudioSlot, TokenSegment } from "@/lib/content/schema";
import type { Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { AnnotatedText } from "./AnnotatedText";
import { BilingualCopy } from "./BilingualCopy";

interface ChoukaiSlotCardProps {
  audio?: AudioSlot;
  segments?: readonly TokenSegment[];
  crossLinks?: CrossLinkMap;
  locale: Locale;
}

export function ChoukaiSlotCard({
  audio,
  segments,
  crossLinks,
  locale,
}: ChoukaiSlotCardProps) {
  const messages = getMessages(locale).choukai;
  const panelId = useId();
  const [showTranscript, setShowTranscript] = useState(false);

  const hasTranscript = Boolean(
    audio?.transcript?.id.trim() || (segments && segments.length > 0),
  );

  return (
    <div className="rounded-2xl border border-dashed border-border-strong bg-elevated/55 p-4 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border-strong bg-surface text-ink-muted"
            aria-hidden="true"
          >
            <VolumeX className="h-5 w-5" />
          </span>
          <div className="min-w-0 space-y-1">
            <span className="inline-flex items-center rounded-full border border-warning/35 bg-warning-soft px-2.5 py-0.5 text-xs font-semibold text-warning">
              {messages.statusBadge}
            </span>
            <p className="text-sm font-semibold text-ink">
              {messages.unavailableTitle}
            </p>
            <p className="max-w-xl text-xs leading-relaxed text-ink-secondary">
              {messages.unavailableBody}
            </p>
            {audio?.durationSec ? (
              <p className="tabular-nums text-[11px] font-medium text-ink-muted">
                {messages.durationLabel}: ~{audio.durationSec}s
              </p>
            ) : null}
          </div>
        </div>

        {hasTranscript ? (
          <button
            type="button"
            aria-expanded={showTranscript}
            aria-controls={panelId}
            onClick={() => setShowTranscript((prev) => !prev)}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-accent/40 bg-accent-soft px-3.5 text-xs font-semibold text-accent transition-colors hover:bg-accent hover:text-accent-ink"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {showTranscript
                ? messages.hideTranscript
                : messages.showTranscript}
            </span>
            {showTranscript ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        ) : null}
      </div>

      {hasTranscript && showTranscript ? (
        <div
          id={panelId}
          className="mt-4 space-y-3 rounded-xl border border-border bg-surface p-4"
        >
          <p className="text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
            {messages.transcriptLabel}
          </p>

          {segments && segments.length > 0 ? (
            <AnnotatedText
              segments={segments}
              locale={locale}
              crossLinks={crossLinks}
              textClassName="jp-text text-lg font-medium leading-relaxed text-ink sm:text-xl"
            />
          ) : null}

          {audio?.transcript ? (
            <div className="border-t border-border pt-3">
              <p className="text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
                {messages.translationLabel}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                <BilingualCopy content={audio.transcript} locale={locale} />
              </p>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
