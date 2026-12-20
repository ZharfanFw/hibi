"use client";

import Link from "next/link";
import { useState } from "react";
import { Bookmark, CheckCircle2, Clock, Sparkles } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { isCardDue } from "@/lib/srs";
import type { LearningStatus } from "@/lib/storage";
import { useAppPreferences } from "./AppPreferencesProvider";

interface LearningStatusControlsProps {
  itemId: string;
  locale: Locale;
}

export function LearningStatusControls({
  itemId,
  locale,
}: LearningStatusControlsProps) {
  const messages = getMessages(locale);
  const { status, snapshot, setLearningStatus, toggleBookmark } =
    useAppPreferences();
  const [saveFailed, setSaveFailed] = useState(false);

  if (status === "loading") {
    return (
      <div
        className="h-14 rounded-xl border border-border bg-surface p-3"
        aria-busy="true"
        aria-label={messages.controls.preferencesLoading}
      >
        <div className="h-7 w-56 rounded bg-elevated" />
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="rounded-xl border border-danger/30 bg-danger-soft/60 px-4 py-3 text-xs font-medium text-danger">
        {messages.learning.saveError}
      </div>
    );
  }

  const currentStatus: LearningStatus =
    snapshot.learningStates[itemId] ?? "new";
  const isBookmarked = snapshot.bookmarks.includes(itemId);
  const srsCard = snapshot.srsCards[itemId];
  const cardDue = srsCard ? isCardDue(srsCard) : false;

  const statusOptions: {
    value: LearningStatus;
    label: string;
    activeClass: string;
  }[] = [
    {
      value: "new",
      label: messages.learning.statusNew,
      activeClass: "border-border-strong bg-elevated text-ink",
    },
    {
      value: "learning",
      label: messages.learning.statusLearning,
      activeClass: "border-accent/50 bg-accent-soft text-accent",
    },
    {
      value: "mastered",
      label: messages.learning.statusMastered,
      activeClass: "border-success/50 bg-success-soft text-success",
    },
  ];

  const handleStatusChange = (nextStatus: LearningStatus) => {
    const ok = setLearningStatus(itemId, nextStatus);
    setSaveFailed(!ok);
  };

  const handleBookmarkToggle = () => {
    const ok = toggleBookmark(itemId);
    setSaveFailed(!ok);
  };

  const formattedDue =
    srsCard && !cardDue
      ? new Intl.DateTimeFormat(locale === "en" ? "en-US" : "id-ID", {
          day: "numeric",
          month: "short",
        }).format(new Date(srsCard.dueAt))
      : null;

  return (
    <section
      aria-label={messages.learning.statusLabel}
      className="rounded-xl border border-border bg-surface px-4 py-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-ink-muted">
            {messages.learning.statusLabel}:
          </span>
          <div
            role="group"
            aria-label={messages.learning.statusLabel}
            className="flex flex-wrap items-center gap-1.5"
          >
            {statusOptions.map((option) => {
              const isActive = currentStatus === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleStatusChange(option.value)}
                  aria-pressed={isActive}
                  className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors active:scale-[0.98] ${
                    isActive
                      ? option.activeClass
                      : "border-border bg-canvas text-ink-secondary hover:bg-elevated hover:text-ink"
                  }`}
                >
                  {option.value === "mastered" && isActive ? (
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : null}
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={handleBookmarkToggle}
          aria-pressed={isBookmarked}
          className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-3.5 text-xs font-semibold transition-colors active:scale-[0.98] ${
            isBookmarked
              ? "border-warning/50 bg-warning-soft text-warning"
              : "border-border bg-canvas text-ink-secondary hover:bg-elevated hover:text-ink"
          }`}
        >
          <Bookmark
            className={`h-3.5 w-3.5 ${isBookmarked ? "fill-current" : ""}`}
            aria-hidden="true"
          />
          {isBookmarked
            ? messages.learning.bookmarkSaved
            : messages.learning.bookmarkAdd}
        </button>
      </div>

      {srsCard ? (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2.5 text-xs">
          <span
            className={`inline-flex items-center gap-1.5 font-medium ${
              cardDue ? "text-accent" : "text-ink-muted"
            }`}
          >
            {cardDue ? (
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
            {cardDue
              ? messages.learning.srsDueNow
              : `${messages.learning.srsNextReviewPrefix} ${formattedDue}`}
          </span>
          <Link
            href={`/${locale}/review`}
            className="inline-flex min-h-11 items-center font-semibold text-accent hover:underline"
          >
            {messages.learning.srsQueueLink} →
          </Link>
        </div>
      ) : null}

      {saveFailed ? (
        <p role="alert" className="mt-2 text-xs font-medium text-danger">
          {messages.learning.saveError}
        </p>
      ) : null}
    </section>
  );
}
