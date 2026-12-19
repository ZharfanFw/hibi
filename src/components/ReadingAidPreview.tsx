"use client";

import type { Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { useAppPreferences } from "./AppPreferencesProvider";

interface SampleSegment {
  surface: string;
  reading?: string;
  romaji: string;
}

const SAMPLE_SENTENCE: readonly SampleSegment[] = [
  { surface: "毎日", reading: "まいにち", romaji: "mainichi" },
  { surface: "、", romaji: "," },
  { surface: "日本語", reading: "にほんご", romaji: "nihongo" },
  { surface: "を", romaji: "o" },
  { surface: "勉強", reading: "べんきょう", romaji: "benkyō" },
  { surface: "します。", romaji: "shimasu." },
];

const RAW_SAMPLE_ROMAJI = SAMPLE_SENTENCE.map((segment) => segment.romaji)
  .join(" ")
  .replace(/\s+([,.])/g, "$1");
const SAMPLE_ROMAJI =
  RAW_SAMPLE_ROMAJI.charAt(0).toUpperCase() + RAW_SAMPLE_ROMAJI.slice(1);

export function ReadingAidPreview({ locale }: { locale: Locale }) {
  const messages = getMessages(locale);
  const { status, preferences } = useAppPreferences();

  if (status === "loading") {
    return (
      <div
        className="rounded-xl border border-border bg-surface p-5 sm:p-6"
        aria-busy="true"
        aria-label={messages.controls.preferencesLoading}
      >
        <div className="h-3.5 w-36 rounded bg-elevated" />
        <div className="mt-4 h-9 w-full max-w-sm rounded bg-elevated" />
        <div className="mt-3 h-4 w-56 rounded bg-elevated" />
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold tracking-wide text-ink-muted uppercase">
          {messages.home.previewLabel}
        </p>
        <div className="flex items-center gap-2 text-xs text-ink-secondary">
          <span
            className={`rounded-md border px-2 py-0.5 font-medium ${
              preferences.showFurigana
                ? "border-accent/40 bg-accent-soft text-accent"
                : "border-border bg-elevated text-ink-muted"
            }`}
          >
            {preferences.showFurigana
              ? messages.controls.furiganaOn
              : messages.controls.furiganaOff}
          </span>
          <span
            className={`rounded-md border px-2 py-0.5 font-medium ${
              preferences.showRomaji
                ? "border-accent/40 bg-accent-soft text-accent"
                : "border-border bg-elevated text-ink-muted"
            }`}
          >
            {preferences.showRomaji
              ? messages.controls.romajiOn
              : messages.controls.romajiOff}
          </span>
        </div>
      </div>

      <p className="jp-text mt-5 text-2xl font-medium tracking-wide text-ink sm:text-[1.75rem]">
        {SAMPLE_SENTENCE.map((segment, index) =>
          segment.reading ? (
            <ruby key={`${segment.surface}-${index}`}>
              {segment.surface}
              {preferences.showFurigana ? <rt>{segment.reading}</rt> : null}
            </ruby>
          ) : (
            <span key={`${segment.surface}-${index}`}>{segment.surface}</span>
          ),
        )}
      </p>

      {preferences.showRomaji ? (
        <p className="mt-2 text-sm text-ink-secondary">{SAMPLE_ROMAJI}</p>
      ) : null}

      <p className="mt-3 text-base font-medium text-ink">
        {messages.home.previewMeaning}
      </p>
      <p className="mt-3 border-t border-border pt-3 text-xs leading-relaxed text-ink-muted">
        {messages.home.previewHint}
      </p>
    </div>
  );
}
