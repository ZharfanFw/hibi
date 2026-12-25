"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Eye,
  Flame,
  Keyboard,
  Layers,
  Repeat2,
  Sparkles,
  Undo2,
} from "lucide-react";
import { CONTENT_BUNDLE } from "@/data/bundle";
import type { Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { resolveReviewFocusMode } from "@/lib/navigation";
import {
  captureSrsUndoEntry,
  formatIntervalLabel,
  getDueCardIds,
  previewNextIntervals,
  type SrsRating,
  type SrsUndoEntry,
} from "@/lib/srs";
import {
  getStarterStudyItemIds,
  getStudyItemById,
  getStudyItemHref,
  getUnitStudyItemIds,
  type StudyItemKind,
} from "@/lib/study-items";
import { useAppPreferences } from "./AppPreferencesProvider";
import { BilingualCopy } from "./BilingualCopy";
import { useWorkspaceFocusMode } from "./WorkspaceShellContext";

interface FlashcardReviewSessionProps {
  locale: Locale;
}

const N5_STUDY_UNITS = CONTENT_BUNDLE.units.filter(
  (unit) => unit.level === "N5",
);

const RATING_KEYS: readonly { key: string; rating: SrsRating }[] = [
  { key: "1", rating: "again" },
  { key: "2", rating: "hard" },
  { key: "3", rating: "good" },
  { key: "4", rating: "easy" },
];

type KindFilter = "all" | StudyItemKind;
type CardDirection = "jp-to-meaning" | "meaning-to-jp";

interface UndoRecord {
  srsUndo: SrsUndoEntry;
  cramMode: boolean;
  previousCramQueue?: string[];
}

export function FlashcardReviewSession({
  locale,
}: FlashcardReviewSessionProps) {
  const messages = getMessages(locale);
  const {
    status,
    snapshot,
    preferences,
    setLearningStatus,
    submitSrsReview,
    undoSrsReview,
    recordCramReview,
  } = useAppPreferences();
  const [revealed, setRevealed] = useState(false);
  const [completedInSession, setCompletedInSession] = useState(0);
  const [clockTick, setClockTick] = useState(() => Date.now());
  const [kindFilter, setKindFilter] = useState<KindFilter>("all");
  const [unitFilter, setUnitFilter] = useState<string>("all");
  const [direction, setDirection] = useState<CardDirection>("jp-to-meaning");
  const [cramMode, setCramMode] = useState(false);
  const [cramQueue, setCramQueue] = useState<string[]>([]);
  const [lastUndo, setLastUndo] = useState<UndoRecord | null>(null);
  const [undoNotice, setUndoNotice] = useState(false);
  const [showStarterPreview, setShowStarterPreview] = useState(false);

  const unitItemIds = useMemo(() => {
    if (unitFilter === "all") return null;
    return getUnitStudyItemIds(unitFilter);
  }, [unitFilter]);

  const matchesFilters = useCallback(
    (id: string): boolean => {
      const item = getStudyItemById(id);
      if (!item) return false;
      if (kindFilter !== "all" && item.kind !== kindFilter) return false;
      if (unitItemIds && !unitItemIds.has(id)) return false;
      return true;
    },
    [kindFilter, unitItemIds],
  );

  const allDueIds = useMemo(() => {
    const now = new Date(clockTick);
    return getDueCardIds(snapshot.srsCards, now).filter(
      (id) => getStudyItemById(id) !== null,
    );
  }, [clockTick, snapshot.srsCards]);

  const filteredDueIds = useMemo(
    () => allDueIds.filter(matchesFilters),
    [allDueIds, matchesFilters],
  );

  const buildCramPool = useCallback((): string[] => {
    const pool = Object.keys(snapshot.srsCards).filter(matchesFilters);
    if (pool.length > 0) return pool;
    if (unitItemIds) {
      return Array.from(unitItemIds).filter(matchesFilters);
    }
    return [];
  }, [matchesFilters, snapshot.srsCards, unitItemIds]);

  const toggleCramMode = useCallback(() => {
    setRevealed(false);
    setUndoNotice(false);
    if (!cramMode) {
      setCramMode(true);
      setCramQueue(buildCramPool());
    } else {
      setCramMode(false);
      setCramQueue([]);
    }
  }, [buildCramPool, cramMode]);

  useEffect(() => {
    if (!cramMode) return;
    setCramQueue(buildCramPool());
  }, [buildCramPool, cramMode]);

  const activeQueue = cramMode ? cramQueue : filteredDueIds;
  const activeId = activeQueue[0] ?? null;
  const activeItem = activeId ? getStudyItemById(activeId) : null;
  const activeCard = activeId ? snapshot.srsCards[activeId] : undefined;
  const activeHref = activeId ? getStudyItemHref(activeId, locale) : null;

  const starterPreviewIds = useMemo(() => getStarterStudyItemIds(), []);
  const starterPreviewItems = useMemo(
    () =>
      starterPreviewIds
        .map((id) => getStudyItemById(id))
        .filter((item): item is NonNullable<typeof item> => item !== null),
    [starterPreviewIds],
  );

  const previews = useMemo(() => {
    if (!activeId) return null;
    return previewNextIntervals(activeCard, new Date(clockTick));
  }, [activeCard, activeId, clockTick]);

  const reviewFocusMode = resolveReviewFocusMode(
    status,
    Boolean(activeItem && previews),
  );
  useWorkspaceFocusMode(reviewFocusMode);

  const handleRate = useCallback(
    (rating: SrsRating) => {
      if (!activeId) return;
      setUndoNotice(false);

      if (cramMode) {
        const previousQueue = [...cramQueue];
        recordCramReview();
        setLastUndo({
          srsUndo: captureSrsUndoEntry(snapshot, activeId),
          cramMode: true,
          previousCramQueue: previousQueue,
        });
        setCramQueue((prev) => {
          const rest = prev.slice(1);
          return rating === "again" ? [...rest, activeId] : rest;
        });
        setRevealed(false);
        setCompletedInSession((prev) => prev + 1);
        return;
      }

      const undoEntry = captureSrsUndoEntry(snapshot, activeId);
      const ok = submitSrsReview(activeId, rating);
      if (!ok) return;
      setLastUndo({ srsUndo: undoEntry, cramMode: false });
      setRevealed(false);
      setCompletedInSession((prev) => prev + 1);
      setClockTick(Date.now());
    },
    [activeId, cramMode, cramQueue, recordCramReview, snapshot, submitSrsReview],
  );

  const handleUndo = useCallback(() => {
    if (!lastUndo) return;
    if (lastUndo.cramMode && lastUndo.previousCramQueue) {
      setCramQueue(lastUndo.previousCramQueue);
    } else {
      const ok = undoSrsReview(lastUndo.srsUndo);
      if (!ok) return;
      setClockTick(Date.now());
    }
    setLastUndo(null);
    setRevealed(false);
    setUndoNotice(true);
    setCompletedInSession((prev) => Math.max(0, prev - 1));
  }, [lastUndo, undoSrsReview]);

  const handleConfirmStarterDeck = () => {
    for (const id of starterPreviewIds) {
      setLearningStatus(id, "learning");
    }
    setShowStarterPreview(false);
    setRevealed(false);
    setClockTick(Date.now());
  };

  const resetFilters = () => {
    setKindFilter("all");
    setUnitFilter("all");
  };

  useEffect(() => {
    if (status !== "ready" || !activeId) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.code === "Space") {
        event.preventDefault();
        setRevealed((prev) => !prev);
        return;
      }

      if (!revealed) return;
      const match = RATING_KEYS.find((entry) => entry.key === event.key);
      if (match) {
        event.preventDefault();
        handleRate(match.rating);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeId, handleRate, revealed, status]);

  const getKindLabel = (kind: StudyItemKind): string => {
    switch (kind) {
      case "kana":
        return messages.review.kindKana;
      case "kanji":
        return messages.review.kindKanji;
      case "vocab":
        return messages.review.kindVocab;
      case "grammar":
        return messages.review.kindGrammar;
    }
  };

  if (status === "loading") {
    return (
      <section
        className="rounded-xl border border-border bg-surface p-8 text-center"
        aria-busy="true"
        aria-label={messages.review.loadingTitle}
      >
        <div className="mx-auto h-5 w-40 rounded bg-elevated" />
        <div className="mx-auto mt-8 h-20 w-48 rounded-lg bg-elevated" />
        <div className="mx-auto mt-8 h-11 w-44 rounded-lg bg-elevated" />
      </section>
    );
  }

  if (status === "error") {
    return (
      <section className="rounded-xl border border-danger/30 bg-danger-soft/60 p-6">
        <p className="text-sm font-semibold text-danger">
          {messages.controls.preferencesErrorTitle}
        </p>
        <p className="mt-1.5 text-sm text-ink-secondary">
          {messages.controls.preferencesErrorInline}
        </p>
      </section>
    );
  }

  const hasActiveFilter = kindFilter !== "all" || unitFilter !== "all";

  const controlsBar = (
    <section className="space-y-2.5 rounded-xl border border-border bg-surface p-3 sm:p-3.5">
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={messages.review.filterKindLabel}>
        {(["all", "kana", "kanji", "vocab", "grammar"] as const).map((kind) => {
          const isActive = kindFilter === kind;
          const label =
            kind === "all" ? messages.review.filterKindAll : getKindLabel(kind);
          return (
            <button
              key={kind}
              type="button"
              aria-pressed={isActive}
              onClick={() => {
                setKindFilter(kind);
                setRevealed(false);
              }}
              className={`inline-flex min-h-11 items-center rounded-lg border px-3 text-xs font-semibold transition-colors lg:min-h-8 ${
                isActive
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-border bg-canvas text-ink-secondary hover:bg-elevated hover:text-ink"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-border/70 pt-2.5">
        <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2">
          <label className="flex min-w-0 max-w-full items-center gap-2 text-xs font-medium text-ink-secondary">
            <span className="shrink-0">{messages.review.filterUnitLabel}</span>
            <span className="relative min-w-0 flex-1 sm:flex-none">
              <select
                value={unitFilter}
                onChange={(e) => {
                  setUnitFilter(e.target.value);
                  setRevealed(false);
                }}
                className="min-h-11 w-full appearance-none rounded-lg border border-border-strong bg-canvas pl-2.5 pr-8 text-xs font-semibold text-ink focus:border-accent focus:outline-none lg:min-h-9"
              >
                <option value="all">{messages.review.filterUnitAll}</option>
                {N5_STUDY_UNITS.map((unit) => (
                  <option key={unit.id} value={unit.id}>
                    Unit {unit.order}: {unit.title[locale] ?? unit.title.id}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
            </span>
          </label>

          <button
            type="button"
            onClick={() => {
              setDirection((prev) =>
                prev === "jp-to-meaning" ? "meaning-to-jp" : "jp-to-meaning",
              );
              setRevealed(false);
            }}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-strong bg-canvas px-3 text-xs font-semibold text-ink transition-colors hover:bg-elevated lg:min-h-9"
          >
            <Repeat2 className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>
              {messages.review.directionLabel}:{" "}
              {direction === "jp-to-meaning"
                ? messages.review.directionJpToMeaning
                : messages.review.directionMeaningToJp}
            </span>
          </button>
        </div>

        <button
          type="button"
          aria-pressed={cramMode}
          onClick={toggleCramMode}
          title={messages.review.cramModeHint}
          className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors lg:min-h-9 ${
            cramMode
              ? "border-warning bg-warning-soft text-warning"
              : "border-border-strong bg-canvas text-ink-secondary hover:bg-elevated hover:text-ink"
          }`}
        >
          <Flame className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{messages.review.cramModeLabel}</span>
        </button>
      </div>

      {cramMode ? (
        <p className="text-xs text-warning">{messages.review.cramModeHint}</p>
      ) : null}
    </section>
  );

  if (!activeItem || !previews) {
    const isFilteredEmpty =
      !cramMode && hasActiveFilter && allDueIds.length > 0;

    return (
      <div className="space-y-5">
        {controlsBar}
        <section className="rounded-xl border border-dashed border-border-strong bg-surface p-8 text-center sm:p-10">
          <CheckCircle2
            className="mx-auto h-10 w-10 text-success"
            aria-hidden="true"
          />
          <h2 className="mt-4 text-xl font-bold text-ink">
            {isFilteredEmpty
              ? messages.review.filteredEmptyTitle
              : messages.review.emptyTitle}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-ink-secondary">
            {isFilteredEmpty
              ? messages.review.filteredEmptyBody
              : messages.review.emptyBody}
          </p>

          {completedInSession > 0 ? (
            <p className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success-soft px-3 py-1 text-xs font-semibold text-success">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="tabular-nums">{completedInSession}</span>{" "}
              {messages.review.completedCountLabel}
            </p>
          ) : null}

          {lastUndo ? (
            <div className="mt-4 flex justify-center">
              <button
                type="button"
                onClick={handleUndo}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-strong bg-canvas px-3.5 text-xs font-semibold text-ink hover:bg-elevated"
              >
                <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                {messages.review.undoButton}
              </button>
            </div>
          ) : null}

          <div className="mt-4 flex justify-center">
            <Link
              href={`/${locale}/progress`}
              className="inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-ink-secondary hover:text-accent"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              {messages.review.backToProgress}
            </Link>
          </div>

          {showStarterPreview ? (
            <div className="mx-auto mt-6 max-w-xl rounded-lg bg-elevated/45 p-4 text-left">
              <h3 className="text-sm font-bold text-ink">
                {messages.review.starterPreviewTitle} ({starterPreviewItems.length})
              </h3>
              <p className="mt-1 text-xs text-ink-secondary">
                {messages.review.starterPreviewBody}
              </p>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {starterPreviewItems.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-md bg-surface px-2.5 py-1 text-xs text-ink"
                  >
                    <span className="jp-text font-semibold">{item.front}</span>{" "}
                    <span className="text-ink-muted">
                      · <BilingualCopy content={item.meaning} locale={locale} />
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleConfirmStarterDeck}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-accent px-4 text-xs font-semibold text-accent-ink hover:bg-accent-hover"
                >
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  {messages.review.starterConfirmButton}
                </button>
                <button
                  type="button"
                  onClick={() => setShowStarterPreview(false)}
                  className="inline-flex min-h-11 items-center rounded-lg border border-border-strong bg-surface px-4 text-xs font-semibold text-ink hover:bg-elevated"
                >
                  {messages.review.starterCancelButton}
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {isFilteredEmpty ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
                >
                  {messages.review.resetFiltersButton}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowStarterPreview(true)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
                >
                  <Layers className="h-4 w-4" aria-hidden="true" />
                  {messages.review.addStarterButton}
                </button>
              )}
              <Link
                href={`/${locale}/n5`}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-canvas px-4 text-sm font-semibold text-ink transition-colors hover:bg-elevated"
              >
                {messages.review.exploreN5Button}
              </Link>
              <Link
                href={`/${locale}/kana`}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-canvas px-4 text-sm font-semibold text-ink transition-colors hover:bg-elevated"
              >
                {messages.review.exploreKanaButton}
              </Link>
            </div>
          )}
        </section>
      </div>
    );
  }

  const ratingButtons: {
    rating: SrsRating;
    keyNum: string;
    label: string;
    classes: string;
  }[] = [
    {
      rating: "again",
      keyNum: "1",
      label: messages.review.ratingAgain,
      classes:
        "border-danger/40 bg-danger-soft text-danger hover:border-danger",
    },
    {
      rating: "hard",
      keyNum: "2",
      label: messages.review.ratingHard,
      classes:
        "border-warning/40 bg-warning-soft text-warning hover:border-warning",
    },
    {
      rating: "good",
      keyNum: "3",
      label: messages.review.ratingGood,
      classes:
        "border-accent/40 bg-accent-soft text-accent hover:border-accent",
    },
    {
      rating: "easy",
      keyNum: "4",
      label: messages.review.ratingEasy,
      classes:
        "border-success/40 bg-success-soft text-success hover:border-success",
    },
  ];

  return (
    <div className="space-y-3.5">
      {controlsBar}

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-ink-secondary">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <span
            className={`tabular-nums rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              cramMode
                ? "bg-warning-soft text-warning"
                : "bg-accent-soft text-accent"
            }`}
          >
            {activeQueue.length}{" "}
            {cramMode
              ? messages.review.cramCountLabel
              : messages.review.dueCountLabel}
          </span>
          <span className="text-ink-muted" aria-hidden="true">·</span>
          <span className="tabular-nums text-xs text-ink-secondary">
            {completedInSession} {messages.review.completedCountLabel}
          </span>
          {lastUndo ? (
            <button
              type="button"
              onClick={handleUndo}
              className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-border-strong bg-surface px-3 font-semibold text-ink hover:border-accent hover:text-accent"
            >
              <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
              {messages.review.undoButton}
            </button>
          ) : null}
          {undoNotice ? (
            <span className="text-xs font-medium text-success" role="status">
              {messages.review.undoDoneLabel}
            </span>
          ) : null}
        </div>
      </div>

      <article className="rounded-xl border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
          <span className="rounded-md bg-elevated/70 px-2 py-0.5 text-xs font-medium text-ink-secondary">
            {getKindLabel(activeItem.kind)}
          </span>

          {activeCard ? (
            <div className="tabular-nums flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-muted">
              <span>
                {messages.review.cardMetaRepetitions}: {activeCard.repetitions}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {messages.review.cardMetaEase}: {activeCard.easeFactor.toFixed(2)}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {messages.review.cardMetaLapses}: {activeCard.lapses}
              </span>
            </div>
          ) : null}
        </div>

        <div className="flex min-h-36 flex-col items-center justify-center py-5 text-center sm:min-h-40 sm:py-6">
          <p className="text-xs font-medium text-ink-muted">
            {revealed ? messages.review.backLabel : messages.review.frontLabel}
          </p>

          {direction === "jp-to-meaning" ? (
            <p className="jp-text mt-4 text-5xl font-medium tracking-tight text-ink sm:text-6xl">
              {activeItem.front}
            </p>
          ) : (
            <p className="mt-4 max-w-lg text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              <BilingualCopy content={activeItem.meaning} locale={locale} />
            </p>
          )}

          {revealed ? (
            <div className="mt-6 w-full max-w-lg space-y-3 border-t border-border/70 pt-5">
              {direction === "meaning-to-jp" ? (
                <p className="jp-text text-4xl font-medium tracking-tight text-ink sm:text-5xl">
                  {activeItem.front}
                </p>
              ) : null}

              {(preferences.showFurigana || activeItem.kind !== "vocab") &&
              activeItem.reading ? (
                <p className="jp-text text-xl font-medium text-accent">
                  {activeItem.reading}
                </p>
              ) : null}

              {preferences.showRomaji && activeItem.romaji ? (
                <p className="text-sm font-medium text-ink-secondary">
                  {activeItem.romaji}
                </p>
              ) : null}

              {direction === "jp-to-meaning" ? (
                <p className="text-xl font-semibold text-ink">
                  <BilingualCopy content={activeItem.meaning} locale={locale} />
                </p>
              ) : null}

              {activeItem.extra ? (
                <p className="text-sm leading-relaxed text-ink-secondary">
                  <BilingualCopy content={activeItem.extra} locale={locale} />
                </p>
              ) : null}

              {activeHref ? (
                <div className="pt-2">
                  <Link
                    href={activeHref}
                    className="inline-flex min-h-11 items-center gap-1 text-xs font-semibold text-accent hover:underline"
                  >
                    {messages.review.openDetail}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        {!revealed ? (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={() => setRevealed(true)}
              className="inline-flex min-h-12 w-full max-w-sm items-center justify-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover active:scale-[0.99]"
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
              {messages.review.showAnswer}
            </button>
          </div>
        ) : (
          <div className="space-y-3 border-t border-border/70 pt-5">
            <p className="text-center text-xs font-semibold text-ink-secondary">
              {messages.review.ratePrompt}
            </p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {ratingButtons.map((btn) => (
                <button
                  key={btn.rating}
                  type="button"
                  onClick={() => handleRate(btn.rating)}
                  className={`flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-lg border px-3 py-2 text-sm font-semibold transition-colors active:scale-[0.98] ${btn.classes}`}
                >
                  <span className="flex items-center gap-1.5">
                    <kbd className="rounded border border-current/30 px-1.5 py-0.5 text-[10px] font-bold opacity-80">
                      {btn.keyNum}
                    </kbd>
                    <span>{btn.label}</span>
                  </span>
                  {!cramMode ? (
                    <span className="tabular-nums text-[11px] font-medium opacity-85">
                      {formatIntervalLabel(previews[btn.rating], locale)}
                    </span>
                  ) : null}
                </button>
              ))}
            </div>
          </div>
        )}
      </article>

      <p className="flex items-center justify-center gap-1.5 text-center text-xs text-ink-muted">
        <Keyboard className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        {messages.review.keyboardHint}
      </p>
    </div>
  );
}
