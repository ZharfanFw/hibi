"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CornerDownLeft,
  Loader2,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { resolveContentHref } from "@/lib/content/routes";
import { type Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { isEditableElement } from "@/lib/navigation";
import {
  searchIndex,
  type SearchIndex,
  type SearchIndexItem,
  type SearchItemKind,
} from "@/lib/search";
import { BilingualCopy } from "./BilingualCopy";

interface GlobalSearchProps {
  locale: Locale;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  triggerVariant?: "default" | "compact";
}

type IndexLoadState = "idle" | "loading" | "ready" | "error";

type FilterKind = SearchItemKind | "all";

let cachedSearchIndex: SearchIndex | null = null;
let inflightSearchIndex: Promise<SearchIndex> | null = null;

function isValidSearchIndex(value: unknown): value is SearchIndex {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<SearchIndex>;
  return candidate.version === 1 && Array.isArray(candidate.items);
}

async function fetchSearchIndex(): Promise<SearchIndex> {
  if (cachedSearchIndex) return cachedSearchIndex;
  if (inflightSearchIndex) return inflightSearchIndex;

  inflightSearchIndex = (async () => {
    const response = await fetch("/search-index.json", {
      headers: { Accept: "application/json" },
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data: unknown = await response.json();
    if (!isValidSearchIndex(data)) {
      throw new Error("Invalid search index format");
    }
    cachedSearchIndex = data;
    return data;
  })().finally(() => {
    inflightSearchIndex = null;
  });

  return inflightSearchIndex;
}

export function GlobalSearch({
  locale,
  open: controlledOpen,
  onOpenChange,
  triggerVariant = "default",
}: GlobalSearchProps) {
  const router = useRouter();
  const messages = getMessages(locale);
  const dialogId = useId();
  const titleId = useId();
  const inputId = useId();
  const listboxId = useId();

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);

  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;
  const setOpen = useCallback(
    (next: boolean) => {
      if (!isControlled) {
        setUncontrolledOpen(next);
      }
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );
  const [loadState, setLoadState] = useState<IndexLoadState>(
    cachedSearchIndex ? "ready" : "idle",
  );
  const [indexData, setIndexData] = useState<SearchIndex | null>(
    cachedSearchIndex,
  );
  const [query, setQuery] = useState("");
  const [activeKind, setActiveKind] = useState<FilterKind>("all");
  const [activeIndex, setActiveIndex] = useState(0);

  const loadIndex = useCallback(async () => {
    if (cachedSearchIndex) {
      setIndexData(cachedSearchIndex);
      setLoadState("ready");
      return;
    }
    setLoadState("loading");
    try {
      const data = await fetchSearchIndex();
      setIndexData(data);
      setLoadState("ready");
    } catch {
      setLoadState("error");
    }
  }, []);

  const openDialog = useCallback(() => {
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setOpen(true);
    setActiveIndex(0);
    void loadIndex();
  }, [loadIndex, setOpen]);

  const closeDialog = useCallback(() => {
    setOpen(false);
    setQuery("");
    setActiveKind("all");
    setActiveIndex(0);
    requestAnimationFrame(() => {
      const target = previousFocusRef.current ?? triggerRef.current;
      target?.focus();
    });
  }, [setOpen]);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
  }, [open]);

  useEffect(() => {
    if (!open || loadState !== "idle") return;
    void loadIndex();
  }, [open, loadState, loadIndex]);

  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      const isModK =
        (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
      const isSlash =
        event.key === "/" &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !isEditableElement(event.target);

      if (isModK || isSlash) {
        event.preventDefault();
        if (open) {
          inputRef.current?.focus();
        } else {
          openDialog();
        }
      }
    };

    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, [open, openDialog]);

  useEffect(() => {
    if (!open) return;
    requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const results = useMemo(() => {
    if (!indexData) return [];
    return searchIndex(indexData, query, { kind: activeKind, limit: 24 });
  }, [indexData, query, activeKind]);

  const clampedActiveIndex =
    results.length === 0 ? -1 : Math.min(activeIndex, results.length - 1);

  useEffect(() => {
    if (!open || clampedActiveIndex < 0) return;
    const option = listRef.current?.querySelector<HTMLElement>(
      `[data-search-index="${clampedActiveIndex}"]`,
    );
    option?.scrollIntoView({ block: "nearest" });
  }, [open, clampedActiveIndex]);

  const navigateToItem = useCallback(
    (item: SearchIndexItem) => {
      const href = item.href
        ? `/${locale}${item.href}`
        : resolveContentHref(item.id, locale);
      if (!href) return;
      setOpen(false);
      setQuery("");
      setActiveKind("all");
      setActiveIndex(0);
      router.push(href);
    },
    [locale, router, setOpen],
  );

  const handleDialogKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closeDialog();
      return;
    }

    if (event.key === "ArrowDown" && results.length > 0) {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
      return;
    }

    if (event.key === "ArrowUp" && results.length > 0) {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
      return;
    }

    if (
      event.key === "Enter" &&
      clampedActiveIndex >= 0 &&
      results[clampedActiveIndex]
    ) {
      const isInputOrDialog =
        event.target === inputRef.current ||
        !(event.target instanceof HTMLButtonElement);
      if (isInputOrDialog) {
        event.preventDefault();
        navigateToItem(results[clampedActiveIndex]);
      }
    }
  };

  const kindLabels: Record<SearchItemKind, string> = {
    kana: messages.search.kindKana,
    kanji: messages.search.kindKanji,
    vocab: messages.search.kindVocab,
    grammar: messages.search.kindGrammar,
    unit: messages.search.kindUnit,
    dokkai: messages.search.kindDokkai,
    choukai: messages.search.kindChoukai,
    exam: messages.search.kindExam,
  };

  const filters: readonly { value: FilterKind; label: string }[] = [
    { value: "all", label: messages.search.filterAll },
    { value: "unit", label: messages.search.kindUnit },
    { value: "kana", label: messages.search.kindKana },
    { value: "kanji", label: messages.search.kindKanji },
    { value: "vocab", label: messages.search.kindVocab },
    { value: "grammar", label: messages.search.kindGrammar },
    { value: "dokkai", label: messages.search.kindDokkai },
    { value: "choukai", label: messages.search.kindChoukai },
    { value: "exam", label: messages.search.kindExam },
  ];

  const hasQuery = query.trim().length > 0;
  const activeDescendantId =
    clampedActiveIndex >= 0 && results[clampedActiveIndex]
      ? `${dialogId}-opt-${results[clampedActiveIndex].id}`
      : undefined;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={openDialog}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? dialogId : undefined}
        aria-label={messages.search.triggerAriaLabel}
        title={`${messages.search.triggerLabel} (Ctrl+K)`}
        className={
          triggerVariant === "compact"
            ? "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg border border-border bg-surface px-2.5 text-xs font-medium text-ink-secondary transition-colors hover:bg-elevated hover:text-ink active:scale-[0.98] sm:px-3"
            : "inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 text-xs font-semibold text-ink-secondary transition-colors hover:bg-elevated hover:text-ink active:scale-[0.98]"
        }
      >
        <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline">{messages.search.triggerLabel}</span>
        <kbd className="hidden rounded border border-border bg-elevated px-1.5 py-0.5 font-sans text-[10px] font-medium text-ink-muted lg:inline">
          ⌘K
        </kbd>
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-3 pt-12 sm:p-6 sm:pt-20"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeDialog();
            }
          }}
        >
          <div
            id={dialogId}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            onKeyDown={handleDialogKeyDown}
            className="flex max-h-[82dvh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-2xl"
          >
            <h2 id={titleId} className="sr-only">
              {messages.search.dialogTitle}
            </h2>

            <div className="flex items-center gap-2 border-b border-border px-3 py-2.5 sm:px-4">
              <Search
                className="h-4 w-4 shrink-0 text-ink-muted"
                aria-hidden="true"
              />
              <label htmlFor={inputId} className="sr-only">
                {messages.search.inputLabel}
              </label>
              <input
                ref={inputRef}
                id={inputId}
                type="search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActiveIndex(0);
                }}
                placeholder={messages.search.placeholder}
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                role="combobox"
                aria-expanded={loadState === "ready" && hasQuery}
                aria-controls={listboxId}
                aria-activedescendant={activeDescendantId}
                className="min-h-11 min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none sm:text-base"
              />
              {hasQuery ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setActiveIndex(0);
                    inputRef.current?.focus();
                  }}
                  aria-label={messages.search.clearQuery}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-elevated hover:text-ink"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : null}
              <button
                type="button"
                onClick={closeDialog}
                aria-label={messages.search.closeLabel}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-border bg-elevated/60 px-2 text-xs font-semibold text-ink-secondary transition-colors hover:bg-elevated hover:text-ink"
              >
                <span className="hidden sm:inline">Esc</span>
                <X className="h-4 w-4 sm:hidden" aria-hidden="true" />
              </button>
            </div>

            <div
              role="group"
              aria-label={messages.search.filterGroupLabel}
              className="flex flex-wrap items-center gap-1.5 border-b border-border bg-canvas/60 px-3 py-2 sm:px-4"
            >
              {filters.map((filter) => {
                const selected = activeKind === filter.value;
                return (
                  <button
                    key={filter.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setActiveKind(filter.value);
                      setActiveIndex(0);
                      inputRef.current?.focus();
                    }}
                    className={`inline-flex min-h-11 shrink-0 items-center rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                      selected
                        ? "border-accent bg-accent-soft text-accent"
                        : "border-border bg-surface text-ink-secondary hover:bg-elevated hover:text-ink"
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-2 sm:p-3">
              {loadState === "loading" ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="flex flex-col items-center justify-center gap-3 px-4 py-12 text-center"
                >
                  <Loader2
                    className="h-6 w-6 animate-spin text-accent"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-ink">
                      {messages.search.loadingTitle}
                    </p>
                    <p className="text-xs text-ink-secondary">
                      {messages.search.loadingBody}
                    </p>
                  </div>
                </div>
              ) : null}

              {loadState === "error" ? (
                <div
                  role="alert"
                  className="flex flex-col items-center justify-center gap-3 rounded-xl border border-danger/30 bg-danger-soft px-4 py-10 text-center"
                >
                  <AlertCircle
                    className="h-6 w-6 text-danger"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-danger">
                      {messages.search.errorTitle}
                    </p>
                    <p className="text-xs text-ink-secondary">
                      {messages.search.errorBody}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      cachedSearchIndex = null;
                      void loadIndex();
                    }}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-4 text-xs font-semibold text-ink transition-colors hover:bg-elevated"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    {messages.search.retry}
                  </button>
                </div>
              ) : null}

              {loadState === "ready" && !hasQuery ? (
                <div className="flex flex-col items-center justify-center gap-2 px-4 py-10 text-center">
                  <p className="text-sm font-semibold text-ink">
                    {messages.search.idleTitle}
                  </p>
                  <p className="max-w-md text-xs text-ink-secondary">
                    {messages.search.idleBody}
                  </p>
                  <div className="mt-2 flex flex-wrap justify-center gap-2">
                    {["水", "mizu", "Unit 1", "JLPT", "です"].map((sample) => (
                      <button
                        key={sample}
                        type="button"
                        onClick={() => {
                          setQuery(sample);
                          setActiveIndex(0);
                          inputRef.current?.focus();
                        }}
                        className="inline-flex min-h-11 items-center rounded-lg border border-border bg-canvas px-3.5 text-xs font-medium text-ink-secondary transition-colors hover:border-accent hover:text-accent"
                      >
                        {sample}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {loadState === "ready" && hasQuery && results.length === 0 ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="flex flex-col items-center justify-center gap-1.5 px-4 py-12 text-center"
                >
                  <p className="text-sm font-semibold text-ink">
                    {messages.search.emptyTitle}
                  </p>
                  <p className="max-w-md text-xs text-ink-secondary">
                    {messages.search.emptyBody}
                  </p>
                </div>
              ) : null}

              {loadState === "ready" && hasQuery && results.length > 0 ? (
                <ul
                  ref={listRef}
                  id={listboxId}
                  role="listbox"
                  aria-label={messages.search.resultsLabel}
                  className="space-y-1"
                >
                  {results.map((item, idx) => {
                    const isSelected = idx === clampedActiveIndex;
                    return (
                      <li
                        key={item.id}
                        id={`${dialogId}-opt-${item.id}`}
                        role="option"
                        aria-selected={isSelected}
                        data-search-index={idx}
                      >
                        <button
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => navigateToItem(item)}
                          className={`flex min-h-14 w-full items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                            isSelected
                              ? "border-accent/50 bg-accent-soft text-ink"
                              : "border-transparent bg-transparent text-ink hover:bg-elevated"
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="jp-text inline-flex min-w-12 shrink-0 items-center justify-center rounded-lg border border-border bg-canvas px-2 py-1 text-base font-bold text-ink">
                              {item.term}
                            </span>
                            <div className="min-w-0 space-y-0.5">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                <span className="rounded bg-elevated px-1.5 py-0.5 text-[10px] font-medium text-ink-secondary">
                                  {kindLabels[item.kind]}
                                </span>
                                {item.reading ? (
                                  <span className="jp-text text-xs text-ink-secondary">
                                    {item.reading}
                                  </span>
                                ) : null}
                                {item.romaji && item.romaji !== item.reading ? (
                                  <span className="text-xs text-ink-muted">
                                    {item.romaji}
                                  </span>
                                ) : null}
                              </div>
                              <p className="truncate text-sm font-medium text-ink">
                                <BilingualCopy
                                  content={item.meaning}
                                  locale={locale}
                                />
                              </p>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            <span className="hidden rounded border border-border bg-surface px-1.5 py-0.5 text-[10px] font-semibold text-ink-muted sm:inline">
                              {item.meta}
                            </span>
                            {isSelected ? (
                              <CornerDownLeft
                                className="h-4 w-4 text-accent"
                                aria-hidden="true"
                              />
                            ) : null}
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : null}
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-border bg-canvas/60 px-3 py-2 text-[11px] text-ink-muted sm:px-4">
              <span className="truncate">{messages.search.keyboardHint}</span>
              {loadState === "ready" && hasQuery ? (
                <span className="tabular-nums shrink-0 font-medium text-ink-secondary">
                  {results.length} {messages.search.resultsCountLabel}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
