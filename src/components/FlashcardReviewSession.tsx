"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  Keyboard,
  Layers,
  Sparkles,
} from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import {
  formatIntervalLabel,
  getDueCardIds,
  previewNextIntervals,
  type SrsRating,
} from "@/lib/srs";
import {
  getStarterStudyItemIds,
  getStudyItemById,
  getStudyItemHref,
  type StudyItemKind,
} from "@/lib/study-items";
import { useAppPreferences } from "./AppPreferencesProvider";
import { BilingualCopy } from "./BilingualCopy";

interface FlashcardReviewSessionProps {
  locale: Locale;
}

const RATING_KEYS: readonly { key: string; rating: SrsRating }[] = [
  { key: "1", rating: "again" },
  { key: "2", rating: "hard" },
  { key: "3", rating: "good" },
  { key: "4", rating: "easy" },
];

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
  } = useAppPreferences();
  const [revealed, setRevealed] = useState(false);
  const [completedInSession, setCompletedInSession] = useState(0);
  const [clockTick, setClockTick] = useState(() => Date.now());

  const dueIds = useMemo(() => {
    const now = new Date(clockTick);
    return getDueCardIds(snapshot.srsCards, now).filter(
      (id) => getStudyItemById(id) !== null,
    );
  }, [clockTick, snapshot.srsCards]);

  const activeId = dueIds[0] ?? null;
  const activeItem = activeId ? getStudyItemById(activeId) : null;
  const activeCard = activeId ? snapshot.srsCards[activeId] : undefined;
  const activeHref = activeId ? getStudyItemHref(activeId, locale) : null;

  const previews = useMemo(() => {
    if (!activeId) return null;
    return previewNextIntervals(activeCard, new Date(clockTick));
  }, [activeCard, activeId, clockTick]);

  const handleRate = useCallback(
    (rating: SrsRating) => {
      if (!activeId) return;
      const ok = submitSrsReview(activeId, rating);
      if (!ok) return;
      setRevealed(false);
      setCompletedInSession((prev) => prev + 1);
      setClockTick(Date.now());
    },
    [activeId, submitSrsReview],
  );

  const handleAddStarterDeck = () => {
    const starterIds = getStarterStudyItemIds();
    for (const id of starterIds) {
      setLearningStatus(id, "learning");
    }
    setRevealed(false);
    setClockTick(Date.now());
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
        className="rounded-2xl border border-border bg-surface p-8 text-center"
        aria-busy="true"
        aria-label={messages.review.loadingTitle}
      >
        <div className="mx-auto h-5 w-40 rounded bg-elevated" />
        <div className="mx-auto mt-8 h-20 w-48 rounded-xl bg-elevated" />
        <div className="mx-auto mt-8 h-11 w-44 rounded-lg bg-elevated" />
      </section>
    );
  }

  if (status === "error") {
    return (
      <section className="rounded-2xl border border-danger/30 bg-danger-soft/60 p-6">
        <p className="text-sm font-semibold text-danger">
          {messages.controls.preferencesErrorTitle}
        </p>
        <p className="mt-1.5 text-sm text-ink-secondary">
          {messages.controls.preferencesErrorInline}
        </p>
      </section>
    );
  }

  if (!activeItem || !previews) {
    return (
      <section className="rounded-2xl border border-dashed border-border-strong bg-surface p-8 text-center sm:p-10">
        <CheckCircle2
          className="mx-auto h-10 w-10 text-success"
          aria-hidden="true"
        />
        <h2 className="mt-4 text-xl font-bold text-ink">
          {messages.review.emptyTitle}
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-ink-secondary">
          {messages.review.emptyBody}
        </p>

        {completedInSession > 0 ? (
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success-soft px-3 py-1 text-xs font-semibold text-success">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="tabular-nums">{completedInSession}</span>{" "}
            {messages.review.completedCountLabel}
          </p>
        ) : null}

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleAddStarterDeck}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
          >
            <Layers className="h-4 w-4" aria-hidden="true" />
            {messages.review.addStarterButton}
          </button>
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
      </section>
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
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-medium text-ink-secondary">
        <div className="flex flex-wrap items-center gap-2">
          <span className="tabular-nums rounded-full border border-accent/40 bg-accent-soft px-3 py-1 font-semibold text-accent">
            {dueIds.length} {messages.review.dueCountLabel}
          </span>
          <span className="tabular-nums rounded-full border border-border bg-surface px-3 py-1">
            {completedInSession} {messages.review.completedCountLabel}
          </span>
        </div>

        <Link
          href={`/${locale}/progress`}
          className="inline-flex min-h-11 items-center gap-1 font-semibold text-ink-secondary hover:text-accent"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          {messages.review.backToProgress}
        </Link>
      </div>

      <article className="rounded-2xl border border-border bg-surface p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
          <span className="rounded-md border border-border-strong bg-elevated px-2.5 py-1 text-xs font-semibold text-ink-secondary">
            {getKindLabel(activeItem.kind)}
          </span>

          {activeCard ? (
            <div className="tabular-nums flex items-center gap-3 text-xs text-ink-muted">
              <span>
                {messages.review.cardMetaRepetitions}: {activeCard.repetitions}
              </span>
              <span>
                {messages.review.cardMetaEase}: {activeCard.easeFactor.toFixed(2)}
              </span>
              <span>
                {messages.review.cardMetaLapses}: {activeCard.lapses}
              </span>
            </div>
          ) : null}
        </div>

        <div className="flex min-h-48 flex-col items-center justify-center py-8 text-center">
          <p className="text-xs font-semibold tracking-wide text-ink-muted uppercase">
            {revealed ? messages.review.backLabel : messages.review.frontLabel}
          </p>

          <p className="jp-text mt-4 text-5xl font-medium tracking-tight text-ink sm:text-6xl">
            {activeItem.front}
          </p>

          {revealed ? (
            <div className="mt-6 w-full max-w-lg space-y-3 border-t border-border pt-5">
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

              <p className="text-xl font-semibold text-ink">
                <BilingualCopy content={activeItem.meaning} locale={locale} />
              </p>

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
              className="inline-flex min-h-12 w-full max-w-sm items-center justify-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover active:scale-[0.99]"
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
              {messages.review.showAnswer}
            </button>
          </div>
        ) : (
          <div className="space-y-3 border-t border-border pt-5">
            <p className="text-center text-xs font-semibold text-ink-secondary">
              {messages.review.ratePrompt}
            </p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {ratingButtons.map((btn) => (
                <button
                  key={btn.rating}
                  type="button"
                  onClick={() => handleRate(btn.rating)}
                  className={`flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-xl border px-3 py-2 text-sm font-semibold transition-colors active:scale-[0.98] ${btn.classes}`}
                >
                  <span className="flex items-center gap-1.5">
                    <kbd className="rounded border border-current/30 px-1.5 py-0.5 text-[10px] font-bold opacity-80">
                      {btn.keyNum}
                    </kbd>
                    <span>{btn.label}</span>
                  </span>
                  <span className="tabular-nums text-[11px] font-medium opacity-85">
                    {formatIntervalLabel(previews[btn.rating], locale)}
                  </span>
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
