"use client";

import { useMemo, useState } from "react";
import type { CrossLinkMap } from "@/lib/content/cross-link";
import type { AudioSlot, ChoukaiEntry, TokenSegment } from "@/lib/content/schema";
import type { BilingualText, Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { BilingualCopy } from "./BilingualCopy";
import { ChoukaiSlotCard } from "./ChoukaiSlotCard";
import { LevelFilterPills, type LevelFilterValue } from "./LevelFilterPills";

export interface ChoukaiBrowserItem {
  id: string;
  jlptLevel: ChoukaiEntry["jlptLevel"];
  title: BilingualText;
  context: BilingualText;
  audio: AudioSlot;
  segments: readonly TokenSegment[];
  crossLinks: CrossLinkMap;
}

interface ChoukaiBrowserProps {
  locale: Locale;
  items: readonly ChoukaiBrowserItem[];
}

export function ChoukaiBrowser({ locale, items }: ChoukaiBrowserProps) {
  const messages = getMessages(locale);
  const [levelFilter, setLevelFilter] = useState<LevelFilterValue>("all");

  const counts = useMemo(() => {
    let n5 = 0;
    let n4 = 0;
    for (const item of items) {
      if (item.jlptLevel === "N5") n5 += 1;
      else if (item.jlptLevel === "N4") n4 += 1;
    }
    return { all: items.length, N5: n5, N4: n4 };
  }, [items]);

  const visibleItems = useMemo(() => {
    if (levelFilter === "all") return items;
    return items.filter((item) => item.jlptLevel === levelFilter);
  }, [items, levelFilter]);

  if (items.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-border-strong bg-surface p-6 text-sm text-ink-secondary">
        {messages.choukai.emptyList}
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
          counts={counts}
        />
        <span className="tabular-nums text-xs font-medium text-ink-secondary">
          {visibleItems.length} {messages.n5.itemCountUnit}
        </span>
      </div>

      {visibleItems.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border-strong bg-surface p-6 text-center">
          <p className="text-sm text-ink-secondary">
            {messages.reference.emptyLevelFilter}
          </p>
          <button
            type="button"
            onClick={() => setLevelFilter("all")}
            className="mt-3 inline-flex min-h-11 items-center rounded-lg border border-accent/40 bg-accent-soft px-4 text-xs font-semibold text-accent transition-colors hover:bg-accent hover:text-accent-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
          >
            {messages.reference.resetLevelFilter}
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {visibleItems.map((slot, idx) => (
            <article
              key={slot.id}
              className="space-y-4 rounded-xl border border-border bg-surface p-5 sm:p-6"
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="tabular-nums rounded-md border border-border bg-elevated px-2 py-0.5 text-[11px] font-semibold text-ink-secondary">
                    {slot.jlptLevel} · #{idx + 1}
                  </span>
                </div>
                <h2 className="text-xl font-semibold tracking-tight text-ink">
                  <BilingualCopy content={slot.title} locale={locale} />
                </h2>
                <p className="text-sm text-ink-secondary">
                  <span className="font-medium text-ink-muted">
                    {messages.choukai.contextLabel}:{" "}
                  </span>
                  <BilingualCopy content={slot.context} locale={locale} />
                </p>
              </div>

              <ChoukaiSlotCard
                audio={slot.audio}
                segments={slot.segments}
                crossLinks={slot.crossLinks}
                locale={locale}
              />
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
