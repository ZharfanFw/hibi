"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { ArrowRight, PenTool, X } from "lucide-react";
import type { CrossLinkInfo, CrossLinkKind, CrossLinkMap } from "@/lib/content/cross-link";
import type { ReadingPolicy } from "@/lib/exam-engine";
import { resolveContentHref } from "@/lib/content/routes";
import type { FuriganaMode, TokenSegment } from "@/lib/content/schema";
import type { Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import {
  N5_KANJI_SET,
  shouldShowSegmentFurigana,
  splitTrailingPunctuation,
} from "@/lib/scaffolding";
import { useReadingPreferences } from "./AppPreferencesProvider";
import { BilingualCopy } from "./BilingualCopy";

interface AnnotatedTextProps {
  segments: readonly TokenSegment[];
  locale: Locale;
  crossLinks?: CrossLinkMap;
  textClassName?: string;
  romajiClassName?: string;
  readingPolicy?: ReadingPolicy;
  underlineText?: string;
  furiganaMode?: FuriganaMode;
  knownKanjiSet?: ReadonlySet<string>;
  showFurigana?: boolean;
  showRomaji?: boolean;
}

const EMPTY_KANJI_SET: ReadonlySet<string> = new Set<string>();

function formatRomaji(segments: readonly TokenSegment[]): string {
  const joined = segments
    .map((segment) => segment.romaji?.trim() ?? "")
    .filter((part) => part.length > 0)
    .join(" ")
    .replace(/\s+([,.\u3001\u3002!?])/g, "$1");
  if (!joined) return "";
  return joined.charAt(0).toUpperCase() + joined.slice(1);
}

function getKindLabel(kind: CrossLinkKind, locale: Locale): string {
  const messages = getMessages(locale).crossLink;
  switch (kind) {
    case "kana":
      return messages.kindKana;
    case "kanji":
      return messages.kindKanji;
    case "vocab":
      return messages.kindVocab;
    case "grammar":
      return messages.kindGrammar;
    case "dokkai":
      return messages.kindDokkai;
  }
}

function CrossLinkPopover({
  info,
  locale,
  popoverId,
  alignRight,
  onClose,
}: {
  info: CrossLinkInfo;
  locale: Locale;
  popoverId: string;
  alignRight: boolean;
  onClose: () => void;
}) {
  const messages = getMessages(locale).crossLink;
  const kindLabel = getKindLabel(info.kind, locale);

  return (
    <span
      id={popoverId}
      role="dialog"
      aria-label={`${info.term} — ${kindLabel}`}
      className={`fixed inset-x-4 bottom-4 z-50 block rounded-xl border border-border-strong bg-surface p-4 text-left font-sans text-sm font-normal tracking-normal text-ink shadow-lg sm:absolute sm:inset-x-auto sm:top-full sm:bottom-auto sm:mt-2 sm:w-80 ${
        alignRight ? "sm:right-0 sm:left-auto" : "sm:left-0 sm:right-auto"
      }`}
    >
      <span className="flex items-start justify-between gap-2 border-b border-border pb-2.5">
        <span className="min-w-0">
          <span className="inline-flex items-center rounded border border-accent/30 bg-accent-soft px-1.5 py-0.5 text-[11px] font-semibold leading-none text-accent">
            {kindLabel}
          </span>
          <span className="mt-1.5 flex flex-wrap items-baseline gap-2">
            <span className="jp-text text-xl font-semibold leading-snug text-ink">
              {info.term}
            </span>
            {info.reading ? (
              <span className="jp-text text-xs leading-snug text-ink-secondary">
                {info.reading}
              </span>
            ) : null}
          </span>
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label={messages.closeLabel}
          className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg border border-border bg-canvas text-ink-secondary transition-colors hover:bg-elevated hover:text-ink"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </span>

      <span className="mt-2.5 block">
        <span className="block text-[11px] font-medium text-ink-muted">
          {messages.meaningLabel}
        </span>
        <span className="mt-0.5 block text-sm font-medium text-ink">
          <BilingualCopy content={info.meaning} locale={locale} />
        </span>
      </span>

      <span className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3">
        <Link
          href={info.href}
          onClick={onClose}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-accent px-3 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
        >
          {messages.openDetail}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>

        {info.kind === "kanji" || info.kind === "kana" ? (
          info.strokeOrderHref ? (
            <Link
              href={info.strokeOrderHref}
              onClick={onClose}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-strong bg-elevated px-3 text-xs font-semibold text-ink transition-colors hover:border-accent/50 hover:bg-accent-soft hover:text-accent"
            >
              <PenTool className="h-3.5 w-3.5" aria-hidden="true" />
              {messages.openStrokeOrder}
            </Link>
          ) : null
        ) : info.relatedKanji.length > 0 ? (
          <span className="flex flex-wrap items-center gap-1.5">
            <span className="sr-only">{messages.strokeOrderKanjiLabel}:</span>
            {info.relatedKanji.map((kanji) => (
              <Link
                key={kanji.href}
                href={kanji.href}
                onClick={onClose}
                title={`${messages.openStrokeOrder}: ${kanji.char}`}
                aria-label={`${messages.openStrokeOrder}: ${kanji.char}`}
                className="jp-text inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-border-strong bg-elevated px-2.5 text-sm font-medium leading-none text-ink transition-colors hover:border-accent/50 hover:bg-accent-soft hover:text-accent"
              >
                {kanji.char}
              </Link>
            ))}
          </span>
        ) : null}
      </span>
    </span>
  );
}

export function AnnotatedText({
  segments,
  locale,
  crossLinks,
  textClassName = "jp-text text-xl font-medium text-ink sm:text-2xl",
  romajiClassName = "mt-1.5 text-sm text-ink-secondary",
  readingPolicy,
  underlineText,
  furiganaMode,
  knownKanjiSet,
  showFurigana: showFuriganaOverride,
  showRomaji: showRomajiOverride,
}: AnnotatedTextProps) {
  const preferences = useReadingPreferences();
  const baseId = useId();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [alignRight, setAlignRight] = useState(false);
  const disableCrossLinks = readingPolicy?.disableCrossLinks ?? false;
  const showRomaji =
    !(readingPolicy?.forceHideRomaji ?? false) &&
    (showRomajiOverride ?? preferences.showRomaji);
  const showFurigana =
    !(readingPolicy?.forceHideFurigana ?? false) &&
    (showFuriganaOverride ?? preferences.showFurigana);
  const effectiveFuriganaMode: FuriganaMode = readingPolicy?.forceHideFurigana
    ? "selective"
    : (furiganaMode ?? "all");
  const effectiveKnownKanjiSet =
    knownKanjiSet ??
    (effectiveFuriganaMode === "beyond-n5" ? N5_KANJI_SET : EMPTY_KANJI_SET);
  const romajiLine = showRomaji ? formatRomaji(segments) : "";

  useEffect(() => {
    if (activeIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        const prevIndex = activeIndex;
        setActiveIndex(null);
        triggerRefs.current.get(prevIndex)?.focus();
      }
    };

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (containerRef.current && target && !containerRef.current.contains(target)) {
        setActiveIndex(null);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
    };
  }, [activeIndex]);

  return (
    <div ref={containerRef}>
      <p className={textClassName}>
        {segments.map((segment, index) => {
          const { core, trailing } = splitTrailingPunctuation(segment.surface);
          const isUnderlined =
            Boolean(underlineText) &&
            (core === underlineText || segment.surface === underlineText);
          const coreNode = isUnderlined ? (
            <span className="underline decoration-2 decoration-accent underline-offset-4">
              {core}
            </span>
          ) : (
            core
          );
          const showSegmentFurigana = shouldShowSegmentFurigana(
            segment,
            {
              showFurigana,
              furiganaMode: effectiveFuriganaMode,
            },
            effectiveKnownKanjiSet,
          );
          const inner = showSegmentFurigana ? (
            <ruby>
              {coreNode}
              <rt>{segment.reading}</rt>
            </ruby>
          ) : (
            coreNode
          );

          if (disableCrossLinks) {
            return (
              <span key={`${segment.surface}-${index}`}>
                {inner}
                {trailing}
              </span>
            );
          }

          const crossLinkInfo =
            segment.refId && crossLinks ? crossLinks[segment.refId] : undefined;

          if (crossLinkInfo) {
            const isOpen = activeIndex === index;
            const popoverId = `${baseId}-popover-${index}`;
            return (
              <span
                key={`${segment.surface}-${index}`}
                className="relative inline-block align-baseline"
              >
                <button
                  ref={(node) => {
                    if (node) {
                      triggerRefs.current.set(index, node);
                    } else {
                      triggerRefs.current.delete(index);
                    }
                  }}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={isOpen ? popoverId : undefined}
                  aria-haspopup="dialog"
                  onClick={(event) => {
                    if (activeIndex === index) {
                      setActiveIndex(null);
                      return;
                    }
                    const rect = event.currentTarget.getBoundingClientRect();
                    const containerRect = containerRef.current?.getBoundingClientRect();
                    if (containerRect) {
                      setAlignRight(rect.left - containerRect.left > containerRect.width / 2);
                    } else {
                      setAlignRight(rect.left > window.innerWidth / 2);
                    }
                    setActiveIndex(index);
                  }}
                  className={`cursor-pointer rounded px-0.5 text-left underline decoration-dotted underline-offset-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    isOpen
                      ? "bg-accent-soft text-accent decoration-accent decoration-solid"
                      : "text-ink decoration-accent/60 hover:bg-accent-soft hover:text-accent hover:decoration-solid"
                  }`}
                >
                  {inner}
                </button>
                {isOpen ? (
                  <CrossLinkPopover
                    info={crossLinkInfo}
                    locale={locale}
                    popoverId={popoverId}
                    alignRight={alignRight}
                    onClose={() => {
                      setActiveIndex(null);
                      triggerRefs.current.get(index)?.focus();
                    }}
                  />
                ) : null}
                {trailing}
              </span>
            );
          }

          const href = segment.refId
            ? resolveContentHref(segment.refId, locale)
            : null;

          if (href) {
            return (
              <span key={`${segment.surface}-${index}`}>
                <Link
                  href={href}
                  className="rounded px-0.5 text-ink underline decoration-accent/50 decoration-dotted underline-offset-4 transition-colors hover:bg-accent-soft hover:text-accent hover:decoration-solid"
                >
                  {inner}
                </Link>
                {trailing}
              </span>
            );
          }

          return (
            <span key={`${segment.surface}-${index}`}>
              {inner}
              {trailing}
            </span>
          );
        })}
      </p>

      {showRomaji && romajiLine ? (
        <p className={romajiClassName}>{romajiLine}</p>
      ) : null}
    </div>
  );
}
