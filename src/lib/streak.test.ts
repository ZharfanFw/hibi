import { describe, expect, it } from "vitest";
import { HIRAGANA_LIST, KATAKANA_LIST } from "@/data/kana";
import {
  BADGE_RULES,
  applyMeaningfulActivity,
  evaluateBadges,
  evaluateStreak,
  getDailyGoalProgress,
  getIsoWeekKey,
  getLocalDateKey,
  recordStreakActivity,
} from "./streak";
import { createDefaultSnapshot, type ProgressSnapshot } from "./storage";

function snapshotWithStreak(
  activeDates: string[],
  overrides: Partial<ProgressSnapshot["streak"]> = {},
): ProgressSnapshot {
  const snapshot = createDefaultSnapshot("UTC");
  return {
    ...snapshot,
    streak: {
      ...snapshot.streak,
      activeDates,
      lastFreezeReplenishedWeek: "2026-W51",
      ...overrides,
    },
  };
}

describe("streak and daily goal engine", () => {
  it("resolves local date keys per IANA timezone around UTC midnight", () => {
    const instant = "2026-12-20T17:30:00.000Z";
    expect(getLocalDateKey(instant, "UTC")).toBe("2026-12-20");
    expect(getLocalDateKey(instant, "Asia/Jakarta")).toBe("2026-12-21");
    expect(getLocalDateKey(instant, "Asia/Tokyo")).toBe("2026-12-21");

    const lateInstant = "2026-12-20T15:30:00.000Z";
    expect(getLocalDateKey(lateInstant, "Asia/Jakarta")).toBe("2026-12-20");
    expect(getLocalDateKey(lateInstant, "Asia/Tokyo")).toBe("2026-12-21");
  });

  it("derives ISO week keys from local dates", () => {
    expect(getIsoWeekKey("2026-12-20T12:00:00.000Z", "UTC")).toBe("2026-W51");
    expect(getIsoWeekKey("2026-12-21T12:00:00.000Z", "UTC")).toBe("2026-W52");
  });

  it("lights up a streak with one meaningful activity on the local date", () => {
    const now = "2026-12-20T05:00:00.000Z";
    const base = createDefaultSnapshot("Asia/Jakarta");
    const afterOne = applyMeaningfulActivity(
      base,
      { minutesEstimate: 2 },
      now,
      "Asia/Jakarta",
    );

    expect(afterOne.streak.activeDates).toEqual(["2026-12-20"]);
    expect(afterOne.dailyActivity["2026-12-20"]).toEqual({
      actions: 1,
      minutesEstimate: 2,
      cardsReviewed: 0,
    });
    expect(evaluateStreak(afterOne.streak, now, "Asia/Jakarta").current).toBe(
      1,
    );

    const afterTwo = applyMeaningfulActivity(
      afterOne,
      { minutesEstimate: 1, cardsReviewed: 1 },
      "2026-12-20T06:00:00.000Z",
      "Asia/Jakarta",
    );
    expect(afterTwo.streak.activeDates).toEqual(["2026-12-20"]);
    expect(afterTwo.dailyActivity["2026-12-20"].actions).toBe(2);
  });

  it("keeps daily goal progress separate from streak eligibility", () => {
    const now = "2026-12-20T05:00:00.000Z";
    const snapshot = applyMeaningfulActivity(
      createDefaultSnapshot("UTC"),
      { minutesEstimate: 4, cardsReviewed: 3 },
      now,
      "UTC",
    );

    expect(
      getDailyGoalProgress(
        snapshot.dailyActivity,
        { kind: "minutes", target: 10 },
        now,
        "UTC",
      ),
    ).toEqual({
      current: 4,
      target: 10,
      ratio: 0.4,
      isMet: false,
    });
    expect(
      getDailyGoalProgress(
        snapshot.dailyActivity,
        { kind: "cards", target: 10 },
        now,
        "UTC",
      ),
    ).toEqual({
      current: 3,
      target: 10,
      ratio: 0.3,
      isMet: false,
    });
    expect(evaluateStreak(snapshot.streak, now, "UTC").current).toBe(1);

    const met = applyMeaningfulActivity(
      snapshot,
      { minutesEstimate: 6 },
      now,
      "UTC",
    );
    expect(
      getDailyGoalProgress(
        met.dailyActivity,
        { kind: "minutes", target: 10 },
        now,
        "UTC",
      ),
    ).toEqual({
      current: 10,
      target: 10,
      ratio: 1,
      isMet: true,
    });
  });

  it("spends weekly freeze tokens to close a missed day gap", () => {
    const state = snapshotWithStreak(["2026-12-14"]).streak;
    const evaluated = evaluateStreak(
      state,
      "2026-12-16T12:00:00.000Z",
      "UTC",
    );

    expect(evaluated.state.frozenDates).toEqual(["2026-12-15"]);
    expect(evaluated.state.freezeTokensRemaining).toBe(1);
    expect(evaluated.current).toBe(2);
    expect(evaluated.longest).toBe(2);
  });

  it("breaks the current streak when the missed gap exceeds remaining tokens", () => {
    const state = snapshotWithStreak(["2026-12-14"]).streak;
    const evaluated = evaluateStreak(
      state,
      "2026-12-18T12:00:00.000Z",
      "UTC",
    );

    expect(evaluated.state.frozenDates).toEqual([]);
    expect(evaluated.state.freezeTokensRemaining).toBe(2);
    expect(evaluated.current).toBe(0);

    const afterReturn = recordStreakActivity(
      state,
      "2026-12-18T12:00:00.000Z",
      "UTC",
    );
    expect(afterReturn.activeDates).toEqual(["2026-12-14", "2026-12-18"]);
    expect(afterReturn.frozenDates).toEqual([]);
    expect(
      evaluateStreak(afterReturn, "2026-12-18T12:00:00.000Z", "UTC").current,
    ).toBe(1);
  });

  it("closes a two-day gap on activity while tokens remain", () => {
    const state = snapshotWithStreak(["2026-12-14"]).streak;
    const afterReturn = recordStreakActivity(
      state,
      "2026-12-17T12:00:00.000Z",
      "UTC",
    );

    expect(afterReturn.frozenDates).toEqual(["2026-12-15", "2026-12-16"]);
    expect(afterReturn.freezeTokensRemaining).toBe(0);
    expect(
      evaluateStreak(afterReturn, "2026-12-17T12:00:00.000Z", "UTC").current,
    ).toBe(4);
  });


  it("aligns streak, freeze, and daily goal progress to each local timezone", () => {
    const instant = "2026-12-20T17:30:00.000Z";

    const utc = applyMeaningfulActivity(
      createDefaultSnapshot("UTC"),
      { minutesEstimate: 10, cardsReviewed: 5 },
      instant,
      "UTC",
    );
    expect(utc.streak.timezone).toBe("UTC");
    expect(utc.streak.activeDates).toEqual(["2026-12-20"]);

    const jakarta = applyMeaningfulActivity(
      createDefaultSnapshot("Asia/Jakarta"),
      { minutesEstimate: 10, cardsReviewed: 5 },
      instant,
      "Asia/Jakarta",
    );
    expect(jakarta.streak.timezone).toBe("Asia/Jakarta");
    expect(jakarta.streak.activeDates).toEqual(["2026-12-21"]);

    const tokyo = applyMeaningfulActivity(
      createDefaultSnapshot("Asia/Tokyo"),
      { minutesEstimate: 10, cardsReviewed: 5 },
      instant,
      "Asia/Tokyo",
    );
    expect(tokyo.streak.timezone).toBe("Asia/Tokyo");
    expect(tokyo.streak.activeDates).toEqual(["2026-12-21"]);

    const dailyActivity = {
      "2026-12-20": { actions: 1, minutesEstimate: 3, cardsReviewed: 1 },
      "2026-12-21": { actions: 1, minutesEstimate: 8, cardsReviewed: 6 },
    };
    expect(
      getDailyGoalProgress(
        dailyActivity,
        { kind: "minutes", target: 10 },
        instant,
        "UTC",
      ).current,
    ).toBe(3);
    expect(
      getDailyGoalProgress(
        dailyActivity,
        { kind: "minutes", target: 10 },
        instant,
        "Asia/Jakarta",
      ).current,
    ).toBe(8);
    expect(
      getDailyGoalProgress(
        dailyActivity,
        { kind: "cards", target: 10 },
        instant,
        "Asia/Tokyo",
      ).current,
    ).toBe(6);
  });

  it("handles freeze replenishment and missed-day gaps per local ISO week", () => {
    const instant = "2026-12-20T17:30:00.000Z";
    const exhausted = snapshotWithStreak([], {
      freezeTokensRemaining: 0,
      lastFreezeReplenishedWeek: "2026-W51",
    }).streak;

    const jakartaReset = evaluateStreak(exhausted, instant, "Asia/Jakarta");
    expect(jakartaReset.state.lastFreezeReplenishedWeek).toBe("2026-W52");
    expect(jakartaReset.state.freezeTokensRemaining).toBe(2);

    const utcNoReset = evaluateStreak(exhausted, instant, "UTC");
    expect(utcNoReset.state.lastFreezeReplenishedWeek).toBe("2026-W51");
    expect(utcNoReset.state.freezeTokensRemaining).toBe(0);

    const state = snapshotWithStreak(["2026-12-19"]).streak;
    const jakarta = evaluateStreak(state, instant, "Asia/Jakarta");
    expect(jakarta.state.frozenDates).toEqual(["2026-12-20"]);
    expect(jakarta.state.freezeTokensRemaining).toBe(1);
    expect(jakarta.current).toBe(2);

    const utc = evaluateStreak(state, instant, "UTC");
    expect(utc.state.frozenDates).toEqual([]);
    expect(utc.current).toBe(1);
  });

  it("resets freeze tokens when the ISO week changes", () => {
    const state = snapshotWithStreak([], {
      freezeTokensRemaining: 0,
      lastFreezeReplenishedWeek: "2026-W51",
    }).streak;
    const evaluated = evaluateStreak(
      state,
      "2026-12-21T12:00:00.000Z",
      "UTC",
    );

    expect(evaluated.state.freezeTokensRemaining).toBe(2);
    expect(evaluated.state.lastFreezeReplenishedWeek).toBe("2026-W52");
  });
});

describe("badge engine", () => {
  it("unlocks Kana, Unit, and streak milestone badges without duplicates", () => {
    const snapshot = createDefaultSnapshot("UTC");
    const hiraganaBasic = HIRAGANA_LIST.filter(
      (kana) => kana.category === "basic",
    );
    const katakanaBasic = KATAKANA_LIST.filter(
      (kana) => kana.category === "basic",
    );
    for (const kana of hiraganaBasic) {
      snapshot.learningStates[kana.id] = "mastered";
    }
    snapshot.unitProgress["n5-u01-greetings"] = {
      unitId: "n5-u01-greetings",
      completedItemIds: ["kanji-n5-mizu"],
      miniCheckBestScore: 80,
      miniCheckAttempts: 1,
      completedAt: "2026-12-20T04:00:00.000Z",
      lastVisitedAt: "2026-12-20T05:00:00.000Z",
    };
    const streakSnapshot = snapshotWithStreak([
      "2026-12-14",
      "2026-12-15",
      "2026-12-16",
      "2026-12-17",
      "2026-12-18",
      "2026-12-19",
      "2026-12-20",
    ]);
    const context = {
      ...streakSnapshot,
      learningStates: snapshot.learningStates,
      unitProgress: snapshot.unitProgress,
    };

    const unlocked = evaluateBadges(
      context,
      "2026-12-20T12:00:00.000Z",
      "UTC",
    );
    expect(Object.keys(unlocked.badges).sort()).toEqual([
      "hiragana-complete",
      "streak-7",
      "unit-n5-01",
    ]);
    expect(unlocked.badges["streak-7"].unlockedAt).toBe(
      "2026-12-20T12:00:00.000Z",
    );

    const evaluatedAgain = evaluateBadges(
      unlocked,
      "2026-12-21T12:00:00.000Z",
      "UTC",
    );
    expect(evaluatedAgain.badges["streak-7"].unlockedAt).toBe(
      "2026-12-20T12:00:00.000Z",
    );
    expect(Object.keys(evaluatedAgain.badges)).toHaveLength(3);

    for (const kana of katakanaBasic) {
      context.learningStates[kana.id] = "mastered";
    }
    const withKatakana = evaluateBadges(
      context,
      "2026-12-20T12:00:00.000Z",
      "UTC",
    );
    expect(withKatakana.badges["katakana-complete"]).toBeDefined();
    expect(BADGE_RULES.some((rule) => rule.id === "streak-30")).toBe(true);
    expect(BADGE_RULES.some((rule) => rule.id === "unit-n5-12")).toBe(true);
  });
});
