import type {
  LearningStatus,
  ProgressSnapshot,
  SrsCardState,
} from "./storage";

export type SrsRating = "again" | "hard" | "good" | "easy";

export const DEFAULT_EASE_FACTOR = 2.5;
export const MIN_EASE_FACTOR = 1.3;
export const AGAIN_RETRY_MINUTES = 10;

const MS_PER_MINUTE = 60 * 1000;
const MS_PER_DAY = 24 * 60 * MS_PER_MINUTE;

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * MS_PER_MINUTE);
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * MS_PER_DAY);
}

export function createInitialSrsCard(now: Date = new Date()): SrsCardState {
  return {
    repetitions: 0,
    intervalDays: 0,
    easeFactor: DEFAULT_EASE_FACTOR,
    dueAt: now.toISOString(),
    lapses: 0,
  };
}

export function reviewSrsCard(
  card: SrsCardState | undefined,
  rating: SrsRating,
  now: Date = new Date(),
): SrsCardState {
  const prev = card ?? createInitialSrsCard(now);
  const lastReviewedAt = now.toISOString();

  if (rating === "again") {
    return {
      repetitions: 0,
      intervalDays: 0,
      easeFactor: round2(Math.max(MIN_EASE_FACTOR, prev.easeFactor - 0.2)),
      dueAt: addMinutes(now, AGAIN_RETRY_MINUTES).toISOString(),
      lastReviewedAt,
      lapses: prev.lapses + 1,
    };
  }

  let intervalDays: number;
  let easeFactor: number;

  if (rating === "hard") {
    intervalDays =
      prev.repetitions === 0
        ? 1
        : Math.max(1, Math.round(prev.intervalDays * 1.2));
    easeFactor = round2(Math.max(MIN_EASE_FACTOR, prev.easeFactor - 0.15));
  } else if (rating === "good") {
    if (prev.repetitions === 0) {
      intervalDays = 1;
    } else if (prev.repetitions === 1) {
      intervalDays = 6;
    } else {
      intervalDays = Math.max(1, Math.round(prev.intervalDays * prev.easeFactor));
    }
    easeFactor = round2(Math.max(MIN_EASE_FACTOR, prev.easeFactor));
  } else {
    if (prev.repetitions === 0) {
      intervalDays = 4;
    } else if (prev.repetitions === 1) {
      intervalDays = 10;
    } else {
      intervalDays = Math.max(
        1,
        Math.round(prev.intervalDays * prev.easeFactor * 1.3),
      );
    }
    easeFactor = round2(Math.max(MIN_EASE_FACTOR, prev.easeFactor + 0.15));
  }

  return {
    repetitions: prev.repetitions + 1,
    intervalDays,
    easeFactor,
    dueAt: addDays(now, intervalDays).toISOString(),
    lastReviewedAt,
    lapses: prev.lapses,
  };
}

export function isCardDue(card: SrsCardState, now: Date = new Date()): boolean {
  const dueMs = Date.parse(card.dueAt);
  if (Number.isNaN(dueMs)) return true;
  return dueMs <= now.getTime();
}

export function getDueCardIds(
  srsCards: Record<string, SrsCardState>,
  now: Date = new Date(),
): string[] {
  return Object.entries(srsCards)
    .filter(([, card]) => isCardDue(card, now))
    .sort(([idA, cardA], [idB, cardB]) => {
      const diff = Date.parse(cardA.dueAt) - Date.parse(cardB.dueAt);
      if (diff !== 0) return diff;
      return idA.localeCompare(idB);
    })
    .map(([id]) => id);
}

export function previewNextIntervals(
  card: SrsCardState | undefined,
  now: Date = new Date(),
): Record<SrsRating, SrsCardState> {
  return {
    again: reviewSrsCard(card, "again", now),
    hard: reviewSrsCard(card, "hard", now),
    good: reviewSrsCard(card, "good", now),
    easy: reviewSrsCard(card, "easy", now),
  };
}

export function formatIntervalLabel(
  card: SrsCardState,
  locale: "id" | "en",
): string {
  if (card.intervalDays <= 0) {
    return locale === "en" ? `${AGAIN_RETRY_MINUTES}m` : `${AGAIN_RETRY_MINUTES} mnt`;
  }
  return locale === "en" ? `${card.intervalDays}d` : `${card.intervalDays} hr`;
}

export function applyLearningStatus(
  snapshot: ProgressSnapshot,
  itemId: string,
  status: LearningStatus,
  now: Date = new Date(),
): ProgressSnapshot {
  const nextLearningStates = { ...snapshot.learningStates };
  const nextSrsCards = { ...snapshot.srsCards };

  if (status === "new") {
    delete nextLearningStates[itemId];
    delete nextSrsCards[itemId];
  } else {
    nextLearningStates[itemId] = status;
    if (status === "learning" && !nextSrsCards[itemId]) {
      nextSrsCards[itemId] = createInitialSrsCard(now);
    }
  }

  return {
    ...snapshot,
    learningStates: nextLearningStates,
    srsCards: nextSrsCards,
  };
}

export function applySrsReview(
  snapshot: ProgressSnapshot,
  itemId: string,
  rating: SrsRating,
  now: Date = new Date(),
): ProgressSnapshot {
  const nextCard = reviewSrsCard(snapshot.srsCards[itemId], rating, now);
  const currentStatus = snapshot.learningStates[itemId];

  let nextStatus: LearningStatus = currentStatus ?? "learning";
  if (rating === "again") {
    nextStatus = "learning";
  } else if (nextCard.repetitions >= 3 && nextCard.intervalDays >= 14) {
    nextStatus = "mastered";
  } else if (!currentStatus || currentStatus === "new") {
    nextStatus = "learning";
  }

  return {
    ...snapshot,
    learningStates: {
      ...snapshot.learningStates,
      [itemId]: nextStatus,
    },
    srsCards: {
      ...snapshot.srsCards,
      [itemId]: nextCard,
    },
  };
}

export interface SrsUndoEntry {
  itemId: string;
  previousCard: SrsCardState | undefined;
  previousStatus: LearningStatus | undefined;
}

export function captureSrsUndoEntry(
  snapshot: ProgressSnapshot,
  itemId: string,
): SrsUndoEntry {
  const prevCard = snapshot.srsCards[itemId];
  return {
    itemId,
    previousCard: prevCard ? { ...prevCard } : undefined,
    previousStatus: snapshot.learningStates[itemId],
  };
}

export function applyUndoSrsReview(
  snapshot: ProgressSnapshot,
  entry: SrsUndoEntry,
): ProgressSnapshot {
  const nextSrsCards = { ...snapshot.srsCards };
  const nextLearningStates = { ...snapshot.learningStates };

  if (entry.previousCard) {
    nextSrsCards[entry.itemId] = { ...entry.previousCard };
  } else {
    delete nextSrsCards[entry.itemId];
  }

  if (entry.previousStatus) {
    nextLearningStates[entry.itemId] = entry.previousStatus;
  } else {
    delete nextLearningStates[entry.itemId];
  }

  return {
    ...snapshot,
    srsCards: nextSrsCards,
    learningStates: nextLearningStates,
  };
}

export function toggleBookmarkItem(
  snapshot: ProgressSnapshot,
  itemId: string,
): ProgressSnapshot {
  const exists = snapshot.bookmarks.includes(itemId);
  const nextBookmarks = exists
    ? snapshot.bookmarks.filter((id) => id !== itemId)
    : [...snapshot.bookmarks, itemId];

  return {
    ...snapshot,
    bookmarks: nextBookmarks,
  };
}
