import { describe, expect, it } from "vitest";
import {
  hasReturningVisitorState,
  isLandingPathname,
  markOnboardingStarted,
  shouldAutoRouteToLearn,
} from "./landing";
import { createDefaultSnapshot } from "./storage";

describe("isLandingPathname", () => {
  it("matches exact locale root with or without trailing slash", () => {
    expect(isLandingPathname("/id", "id")).toBe(true);
    expect(isLandingPathname("/id/", "id")).toBe(true);
    expect(isLandingPathname("/en", "en")).toBe(true);
    expect(isLandingPathname("/en/", "en")).toBe(true);
  });

  it("does not match LMS sub-routes or mismatched locales", () => {
    expect(isLandingPathname("/id/learn", "id")).toBe(false);
    expect(isLandingPathname("/id/kana", "id")).toBe(false);
    expect(isLandingPathname("/en", "id")).toBe(false);
    expect(isLandingPathname("/id/exams/jlpt-n5-mini", "id")).toBe(false);
  });
});

describe("hasReturningVisitorState", () => {
  it("returns false for a fresh guest snapshot without session", () => {
    const snapshot = createDefaultSnapshot("Asia/Jakarta");
    expect(hasReturningVisitorState(snapshot)).toBe(false);
    expect(hasReturningVisitorState(snapshot, false)).toBe(false);
  });

  it("returns true when an auth session is active", () => {
    const snapshot = createDefaultSnapshot("Asia/Jakarta");
    expect(hasReturningVisitorState(snapshot, true)).toBe(true);
  });

  it("returns true when onboarding.startedAt is recorded", () => {
    const snapshot = createDefaultSnapshot("Asia/Jakarta");
    snapshot.onboarding = { startedAt: "2026-12-20T10:00:00.000Z" };
    expect(hasReturningVisitorState(snapshot)).toBe(true);
  });

  it("returns true when local progress contains learning states, bookmarks, or units", () => {
    const withLearning = createDefaultSnapshot("Asia/Jakarta");
    withLearning.learningStates["kana-h-a"] = "learning";
    expect(hasReturningVisitorState(withLearning)).toBe(true);

    const withBookmark = createDefaultSnapshot("Asia/Jakarta");
    withBookmark.bookmarks = ["vocab-n5-001"];
    expect(hasReturningVisitorState(withBookmark)).toBe(true);

    const withUnit = createDefaultSnapshot("Asia/Jakarta");
    withUnit.unitProgress["n5-u01-greetings"] = {
      unitId: "n5-u01-greetings",
      completedItemIds: ["kana-h-a"],
      miniCheckAttempts: 0,
      lastVisitedAt: "2026-12-20T10:00:00.000Z",
    };
    expect(hasReturningVisitorState(withUnit)).toBe(true);
  });

  it("returns false when learning states only have 'new'", () => {
    const snapshot = createDefaultSnapshot("Asia/Jakarta");
    snapshot.learningStates["kana-h-a"] = "new";
    expect(hasReturningVisitorState(snapshot)).toBe(false);
  });
});

describe("shouldAutoRouteToLearn", () => {
  it("never redirects when intro=1 is set", () => {
    const snapshot = createDefaultSnapshot("Asia/Jakarta");
    snapshot.onboarding = { startedAt: "2026-12-20T10:00:00.000Z" };
    expect(
      shouldAutoRouteToLearn({
        introParam: "1",
        status: "ready",
        snapshot,
        hasSession: true,
      }),
    ).toBe(false);
  });

  it("waits until provider status is ready", () => {
    const snapshot = createDefaultSnapshot("Asia/Jakarta");
    snapshot.onboarding = { startedAt: "2026-12-20T10:00:00.000Z" };
    expect(
      shouldAutoRouteToLearn({
        introParam: null,
        status: "loading",
        snapshot,
      }),
    ).toBe(false);
    expect(
      shouldAutoRouteToLearn({
        introParam: null,
        status: "error",
        snapshot,
      }),
    ).toBe(false);
  });

  it("redirects returning visitors without intro opt-out", () => {
    const snapshot = createDefaultSnapshot("Asia/Jakarta");
    snapshot.onboarding = { startedAt: "2026-12-20T10:00:00.000Z" };
    expect(
      shouldAutoRouteToLearn({
        introParam: null,
        status: "ready",
        snapshot,
      }),
    ).toBe(true);
  });

  it("keeps new guests on the landing page", () => {
    const snapshot = createDefaultSnapshot("Asia/Jakarta");
    expect(
      shouldAutoRouteToLearn({
        introParam: null,
        status: "ready",
        snapshot,
      }),
    ).toBe(false);
  });
});

describe("markOnboardingStarted", () => {
  it("sets startedAt and lastRoute for a fresh snapshot", () => {
    const snapshot = createDefaultSnapshot("Asia/Jakarta");
    const now = new Date("2026-12-21T01:00:00.000Z");
    const next = markOnboardingStarted(snapshot, now, "/id/learn");
    expect(next.onboarding).toEqual({
      startedAt: "2026-12-21T01:00:00.000Z",
      lastRoute: "/id/learn",
    });
  });

  it("preserves existing startedAt timestamp when called again", () => {
    const snapshot = createDefaultSnapshot("Asia/Jakarta");
    snapshot.onboarding = {
      startedAt: "2026-12-01T00:00:00.000Z",
      lastRoute: "/id/learn",
    };
    const next = markOnboardingStarted(
      snapshot,
      new Date("2026-12-21T01:00:00.000Z"),
      "/id/learn",
    );
    expect(next).toBe(snapshot);
    expect(next.onboarding.startedAt).toBe("2026-12-01T00:00:00.000Z");
  });
});
