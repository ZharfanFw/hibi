import { describe, expect, it } from "vitest";
import { createDefaultSnapshot, type SrsCardState } from "./storage";
import {
  DEFAULT_EASE_FACTOR,
  MIN_EASE_FACTOR,
  applyLearningStatus,
  applySrsReview,
  applyUndoSrsReview,
  captureSrsUndoEntry,
  createInitialSrsCard,
  getDueCardIds,
  isCardDue,
  previewNextIntervals,
  reviewSrsCard,
  toggleBookmarkItem,
} from "./srs";

describe("SRS SM-2 scheduler", () => {
  const baseNow = new Date("2026-12-20T06:00:00.000Z");

  it("creates a due initial card with default SM-2 values", () => {
    const card = createInitialSrsCard(baseNow);

    expect(card).toEqual({
      repetitions: 0,
      intervalDays: 0,
      easeFactor: DEFAULT_EASE_FACTOR,
      dueAt: "2026-12-20T06:00:00.000Z",
      lapses: 0,
    });
    expect(isCardDue(card, baseNow)).toBe(true);
  });

  it("schedules standard SM-2 progression for consecutive good ratings", () => {
    const first = reviewSrsCard(undefined, "good", baseNow);
    expect(first.repetitions).toBe(1);
    expect(first.intervalDays).toBe(1);
    expect(first.easeFactor).toBe(2.5);
    expect(first.lapses).toBe(0);
    expect(first.dueAt).toBe("2026-12-21T06:00:00.000Z");
    expect(first.lastReviewedAt).toBe("2026-12-20T06:00:00.000Z");

    const day1 = new Date(first.dueAt);
    const second = reviewSrsCard(first, "good", day1);
    expect(second.repetitions).toBe(2);
    expect(second.intervalDays).toBe(6);
    expect(second.easeFactor).toBe(2.5);
    expect(second.dueAt).toBe("2026-12-27T06:00:00.000Z");

    const day7 = new Date(second.dueAt);
    const third = reviewSrsCard(second, "good", day7);
    expect(third.repetitions).toBe(3);
    expect(third.intervalDays).toBe(15);
    expect(third.easeFactor).toBe(2.5);
    expect(third.dueAt).toBe("2027-01-11T06:00:00.000Z");
  });

  it("schedules shorter interval and reduces easeFactor on hard rating", () => {
    const first = reviewSrsCard(undefined, "hard", baseNow);
    expect(first.repetitions).toBe(1);
    expect(first.intervalDays).toBe(1);
    expect(first.easeFactor).toBe(2.35);

    const mature: SrsCardState = {
      repetitions: 2,
      intervalDays: 10,
      easeFactor: 2.5,
      dueAt: baseNow.toISOString(),
      lapses: 0,
    };
    const next = reviewSrsCard(mature, "hard", baseNow);
    expect(next.repetitions).toBe(3);
    expect(next.intervalDays).toBe(12);
    expect(next.easeFactor).toBe(2.35);
    expect(next.lapses).toBe(0);
  });

  it("schedules longer interval and increases easeFactor on easy rating", () => {
    const first = reviewSrsCard(undefined, "easy", baseNow);
    expect(first.repetitions).toBe(1);
    expect(first.intervalDays).toBe(4);
    expect(first.easeFactor).toBe(2.65);
    expect(first.dueAt).toBe("2026-12-24T06:00:00.000Z");

    const mature: SrsCardState = {
      repetitions: 2,
      intervalDays: 10,
      easeFactor: 2.5,
      dueAt: baseNow.toISOString(),
      lapses: 0,
    };
    const next = reviewSrsCard(mature, "easy", baseNow);
    expect(next.repetitions).toBe(3);
    expect(next.intervalDays).toBe(33);
    expect(next.easeFactor).toBe(2.65);
  });

  it("resets repetitions, increments lapses, and keeps card due soon on again rating", () => {
    const mature: SrsCardState = {
      repetitions: 4,
      intervalDays: 20,
      easeFactor: 2.5,
      dueAt: baseNow.toISOString(),
      lapses: 1,
    };

    const next = reviewSrsCard(mature, "again", baseNow);
    expect(next.repetitions).toBe(0);
    expect(next.intervalDays).toBe(0);
    expect(next.easeFactor).toBe(2.3);
    expect(next.lapses).toBe(2);
    expect(next.dueAt).toBe("2026-12-20T06:10:00.000Z");
    expect(isCardDue(next, new Date("2026-12-20T06:10:00.000Z"))).toBe(true);
    expect(isCardDue(next, baseNow)).toBe(false);
  });

  it("enforces easeFactor floor of 1.3 across repeated again and hard ratings", () => {
    let card: SrsCardState = {
      repetitions: 2,
      intervalDays: 6,
      easeFactor: 1.4,
      dueAt: baseNow.toISOString(),
      lapses: 0,
    };

    card = reviewSrsCard(card, "again", baseNow);
    expect(card.easeFactor).toBe(MIN_EASE_FACTOR);

    card = reviewSrsCard(card, "again", baseNow);
    expect(card.easeFactor).toBe(MIN_EASE_FACTOR);

    card = reviewSrsCard(card, "hard", baseNow);
    expect(card.easeFactor).toBe(MIN_EASE_FACTOR);
  });

  it("returns due card IDs sorted oldest-due first and excludes future cards", () => {
    const cards: Record<string, SrsCardState> = {
      "future-card": {
        repetitions: 1,
        intervalDays: 1,
        easeFactor: 2.5,
        dueAt: "2026-12-21T06:00:00.000Z",
        lapses: 0,
      },
      "due-later": {
        repetitions: 0,
        intervalDays: 0,
        easeFactor: 2.5,
        dueAt: "2026-12-20T06:00:00.000Z",
        lapses: 0,
      },
      "due-earlier": {
        repetitions: 1,
        intervalDays: 1,
        easeFactor: 2.5,
        dueAt: "2026-12-19T06:00:00.000Z",
        lapses: 0,
      },
    };

    expect(getDueCardIds(cards, baseNow)).toEqual(["due-earlier", "due-later"]);
  });

  it("previews next intervals for all four ratings without mutating input", () => {
    const initial = createInitialSrsCard(baseNow);
    const previews = previewNextIntervals(initial, baseNow);

    expect(previews.again.intervalDays).toBe(0);
    expect(previews.hard.intervalDays).toBe(1);
    expect(previews.good.intervalDays).toBe(1);
    expect(previews.easy.intervalDays).toBe(4);
    expect(initial.repetitions).toBe(0);
  });

  it("enqueues an SRS card when status moves to learning and clears on new", () => {
    const snapshot = createDefaultSnapshot();

    const learning = applyLearningStatus(snapshot, "kanji-n5-mizu", "learning", baseNow);
    expect(learning.learningStates["kanji-n5-mizu"]).toBe("learning");
    expect(learning.srsCards["kanji-n5-mizu"]).toBeDefined();
    expect(isCardDue(learning.srsCards["kanji-n5-mizu"], baseNow)).toBe(true);

    const mastered = applyLearningStatus(learning, "kanji-n5-mizu", "mastered", baseNow);
    expect(mastered.learningStates["kanji-n5-mizu"]).toBe("mastered");
    expect(mastered.srsCards["kanji-n5-mizu"]).toBeDefined();

    const reset = applyLearningStatus(mastered, "kanji-n5-mizu", "new", baseNow);
    expect(reset.learningStates["kanji-n5-mizu"]).toBeUndefined();
    expect(reset.srsCards["kanji-n5-mizu"]).toBeUndefined();
  });

  it("updates learning status alongside SRS review transitions", () => {
    const snapshot = createDefaultSnapshot();
    const afterGood = applySrsReview(snapshot, "vocab-n5-mizu", "good", baseNow);
    expect(afterGood.learningStates["vocab-n5-mizu"]).toBe("learning");
    expect(afterGood.srsCards["vocab-n5-mizu"].repetitions).toBe(1);

    const matured = applySrsReview(
      {
        ...afterGood,
        srsCards: {
          "vocab-n5-mizu": {
            repetitions: 2,
            intervalDays: 6,
            easeFactor: 2.5,
            dueAt: baseNow.toISOString(),
            lapses: 0,
          },
        },
      },
      "vocab-n5-mizu",
      "good",
      baseNow,
    );
    expect(matured.learningStates["vocab-n5-mizu"]).toBe("mastered");

    const lapsed = applySrsReview(matured, "vocab-n5-mizu", "again", baseNow);
    expect(lapsed.learningStates["vocab-n5-mizu"]).toBe("learning");
  });

  it("toggles bookmarks cleanly without duplicates", () => {
    const snapshot = createDefaultSnapshot();
    const added = toggleBookmarkItem(snapshot, "kanji-n5-hi");
    expect(added.bookmarks).toEqual(["kanji-n5-hi"]);

    const removed = toggleBookmarkItem(added, "kanji-n5-hi");
    expect(removed.bookmarks).toEqual([]);
  });

  it("captures and restores previous SM-2 card state and learning status on undo", () => {
    const initial = applyLearningStatus(
      createDefaultSnapshot(),
      "vocab-n5-mizu",
      "learning",
      baseNow,
    );
    const undoExisting = captureSrsUndoEntry(initial, "vocab-n5-mizu");
    const reviewed = applySrsReview(initial, "vocab-n5-mizu", "easy", baseNow);
    expect(reviewed.srsCards["vocab-n5-mizu"].repetitions).toBe(1);
    expect(reviewed.srsCards["vocab-n5-mizu"].intervalDays).toBe(4);

    const restored = applyUndoSrsReview(reviewed, undoExisting);
    expect(restored.srsCards["vocab-n5-mizu"]).toEqual(
      initial.srsCards["vocab-n5-mizu"],
    );
    expect(restored.learningStates["vocab-n5-mizu"]).toBe("learning");

    // Undoing a brand new card removes both entries cleanly
    const fresh = createDefaultSnapshot();
    const undoNew = captureSrsUndoEntry(fresh, "kanji-n5-hi");
    const afterFreshReview = applySrsReview(fresh, "kanji-n5-hi", "good", baseNow);
    const restoredFresh = applyUndoSrsReview(afterFreshReview, undoNew);
    expect(restoredFresh.srsCards["kanji-n5-hi"]).toBeUndefined();
    expect(restoredFresh.learningStates["kanji-n5-hi"]).toBeUndefined();
  });
});
