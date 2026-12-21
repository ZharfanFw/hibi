"use client";

import { useEffect, useState } from "react";
import { RotateCcw, Star } from "lucide-react";
import type { QuizQuestion, StarOrderConfig } from "@/lib/content/schema";
import type { Locale } from "@/lib/i18n";
import { BilingualCopy } from "./BilingualCopy";

interface StarOrderWidgetProps {
  questionId: string;
  options: QuizQuestion["options"];
  starOrder: StarOrderConfig;
  selectedOptionId: string | undefined;
  onSelectOption: (optionId: string) => void;
  locale: Locale;
  disabled?: boolean;
}

export function StarOrderWidget({
  questionId,
  options,
  starOrder,
  selectedOptionId,
  onSelectOption,
  locale,
  disabled = false,
}: StarOrderWidgetProps) {
  const isId = locale === "id";
  const [slots, setSlots] = useState<(string | null)[]>([null, null, null, null]);

  // Reset slots when moving to a new question
  useEffect(() => {
    setSlots([null, null, null, null]);
  }, [questionId]);

  const handlePlaceOption = (optionId: string) => {
    if (disabled) return;
    const existingSlot = slots.indexOf(optionId);
    if (existingSlot !== -1) {
      const next = [...slots];
      next[existingSlot] = null;
      setSlots(next);
      if (existingSlot === starOrder.starSlotIndex && selectedOptionId === optionId) {
        // Keep answer synchronized only if cleared from star slot; user can pick again
      }
      return;
    }

    const emptyIdx = slots.indexOf(null);
    if (emptyIdx === -1) return;
    const next = [...slots];
    next[emptyIdx] = optionId;
    setSlots(next);

    if (emptyIdx === starOrder.starSlotIndex) {
      onSelectOption(optionId);
    }
  };

  const handleClearSlot = (slotIndex: number) => {
    if (disabled) return;
    if (slots[slotIndex] === null) return;
    const next = [...slots];
    next[slotIndex] = null;
    setSlots(next);
  };

  const handleReset = () => {
    if (disabled) return;
    setSlots([null, null, null, null]);
  };

  const optionById = new Map(options.map((opt) => [opt.id, opt]));
  const hasAnyPlaced = slots.some((s) => s !== null);

  return (
    <div className="space-y-3 rounded-xl border border-border bg-elevated/40 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-ink-secondary">
          {isId
            ? "Susun 4 potongan ke urutan yang benar. Kotak ★ adalah jawaban Anda."
            : "Arrange the 4 phrases in order. The ★ box sets your answer."}
        </p>
        {hasAnyPlaced && !disabled ? (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-ink-secondary transition-colors hover:border-border-strong hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            {isId ? "Ulangi Susunan" : "Reset Order"}
          </button>
        ) : null}
      </div>

      {/* Sentence slots */}
      <div className="flex flex-wrap items-center gap-2 rounded-lg bg-surface p-3 sm:gap-2.5 sm:p-4">
        {starOrder.prefix ? (
          <span className="jp-text text-base font-medium text-ink sm:text-lg">
            {starOrder.prefix}
          </span>
        ) : null}

        {[0, 1, 2, 3].map((slotIdx) => {
          const isStar = slotIdx === starOrder.starSlotIndex;
          const placedId = slots[slotIdx];
          const placedOpt = placedId ? optionById.get(placedId) : undefined;
          const starDisplayId = isStar && !placedOpt ? selectedOptionId : undefined;
          const fallbackStarOpt = starDisplayId
            ? optionById.get(starDisplayId)
            : undefined;
          const shownOpt = placedOpt ?? fallbackStarOpt;

          return (
            <button
              key={slotIdx}
              type="button"
              disabled={disabled || !placedOpt}
              onClick={() => handleClearSlot(slotIdx)}
              aria-label={
                isStar
                  ? isId
                    ? `Slot bintang ${slotIdx + 1}`
                    : `Star slot ${slotIdx + 1}`
                  : isId
                    ? `Slot ${slotIdx + 1}`
                    : `Slot ${slotIdx + 1}`
              }
              className={`jp-text inline-flex min-h-11 min-w-20 items-center justify-center gap-1 rounded-lg border px-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                isStar
                  ? "border-2 border-accent bg-accent-soft text-accent"
                  : placedOpt
                    ? "border-border-strong bg-elevated text-ink hover:border-accent"
                    : "border-dashed border-border-strong bg-canvas text-ink-muted"
              }`}
            >
              {isStar ? (
                <Star
                  className="h-3.5 w-3.5 shrink-0 fill-current"
                  aria-hidden="true"
                />
              ) : null}
              {shownOpt ? (
                <BilingualCopy content={shownOpt.label} locale={locale} />
              ) : (
                <span className="text-xs font-normal tabular-nums">
                  {slotIdx + 1}
                </span>
              )}
            </button>
          );
        })}

        {starOrder.suffix ? (
          <span className="jp-text text-base font-medium text-ink sm:text-lg">
            {starOrder.suffix}
          </span>
        ) : null}
      </div>

      {/* Draggable/clickable chips */}
      <div className="flex flex-wrap gap-2">
        {options.map((opt, idx) => {
          const placedSlot = slots.indexOf(opt.id);
          const isPlaced = placedSlot !== -1;
          return (
            <button
              key={opt.id}
              type="button"
              disabled={disabled}
              onClick={() => handlePlaceOption(opt.id)}
              aria-pressed={isPlaced}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                isPlaced
                  ? "border-accent/40 bg-accent-soft text-accent"
                  : "border-border-strong bg-surface text-ink hover:border-accent hover:text-accent"
              }`}
            >
              <span className="tabular-nums opacity-70">{idx + 1}.</span>
              <span className="jp-text text-sm font-medium">
                <BilingualCopy content={opt.label} locale={locale} />
              </span>
              {isPlaced ? (
                <span className="rounded bg-accent px-1.5 py-0.5 text-[10px] leading-none text-accent-ink tabular-nums">
                  #{placedSlot + 1}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
