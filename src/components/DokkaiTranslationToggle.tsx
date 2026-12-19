"use client";

import { useId, useState } from "react";
import { ChevronDown, ChevronUp, Languages } from "lucide-react";
import type { BilingualText, Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { BilingualCopy } from "./BilingualCopy";

interface DokkaiTranslationToggleProps {
  translation: BilingualText;
  locale: Locale;
}

export function DokkaiTranslationToggle({
  translation,
  locale,
}: DokkaiTranslationToggleProps) {
  const messages = getMessages(locale).dokkai;
  const panelId = useId();
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-3">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-strong bg-elevated px-3.5 text-xs font-semibold text-ink transition-colors hover:border-accent/50 hover:bg-accent-soft hover:text-accent"
      >
        <Languages className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{open ? messages.hideTranslation : messages.showTranslation}</span>
        {open ? (
          <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
        )}
      </button>

      {open ? (
        <div
          id={panelId}
          className="rounded-xl border border-border bg-canvas/80 p-4 text-sm leading-relaxed text-ink-secondary"
        >
          <p className="text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
            {messages.translationLabel}
          </p>
          <p className="mt-1 text-ink">
            <BilingualCopy content={translation} locale={locale} />
          </p>
        </div>
      ) : null}
    </div>
  );
}
