"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { resolveContentHref } from "@/lib/content/routes";
import type { VocabEntry } from "@/lib/content/schema";
import type { Locale } from "@/lib/i18n";
import {
  shouldShowSegmentFurigana,
  type ScaffoldingSettings,
} from "@/lib/scaffolding";
import { BilingualCopy } from "./BilingualCopy";

export interface VocabTermCardProps {
  entry: VocabEntry;
  locale: Locale;
  scaffolding: Pick<
    ScaffoldingSettings,
    "showFurigana" | "showRomaji" | "furiganaMode"
  >;
  knownKanjiSet: ReadonlySet<string>;
  openDetailLabel: string;
  variant: "core" | "bonus";
}

export function VocabTermCard({
  entry,
  locale,
  scaffolding,
  knownKanjiSet,
  openDetailLabel,
  variant,
}: VocabTermCardProps) {
  const relatedHref = resolveContentHref(entry.id, locale);
  const showEntryFurigana = shouldShowSegmentFurigana(
    { surface: entry.word, reading: entry.reading },
    scaffolding,
    knownKanjiSet,
  );
  const wordClass =
    variant === "core"
      ? "jp-text text-lg font-semibold text-ink"
      : "jp-text text-base font-semibold text-ink";
  const meaningClass =
    variant === "core" ? "text-sm text-ink" : "text-sm text-ink-secondary";

  return (
    <article className="flex flex-col justify-between gap-2.5 rounded-lg bg-elevated/45 p-4">
      <div className="min-w-0 space-y-1">
        <p className={wordClass}>{entry.word}</p>
        {showEntryFurigana || scaffolding.showRomaji ? (
          <p className="text-xs text-ink-secondary">
            {showEntryFurigana ? entry.reading : null}
            {showEntryFurigana && scaffolding.showRomaji ? " · " : null}
            {scaffolding.showRomaji ? entry.romaji : null}
          </p>
        ) : null}
        <p className={meaningClass}>
          <BilingualCopy content={entry.meaning} locale={locale} />
        </p>
      </div>
      {relatedHref ? (
        <Link
          href={relatedHref}
          className="inline-flex min-h-11 items-center gap-1.5 self-start text-xs font-semibold text-accent hover:underline"
        >
          {openDetailLabel}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      ) : null}
    </article>
  );
}
