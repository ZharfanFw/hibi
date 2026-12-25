import { describe, expect, it } from "vitest";
import { getMessages } from "./messages";
import {
  SIDEBAR_COLLAPSED_STORAGE_KEY,
  countUnresolvedWrongAnswers,
  getFocusModeExitLink,
  getMobileBottomNavSlots,
  getMoreDrawerSections,
  getSidebarNavGroups,
  getUtilityNavItems,
  getWorkspaceBreadcrumbs,
  isMoreDrawerRouteActive,
  isNavItemActive,
  readSidebarCollapsed,
  resolveEffectiveSidebarState,
  resolveExamFocusMode,
  resolveNavBadgeCount,
  resolveReviewFocusMode,
  shouldToggleSidebarOnKeyDown,
  writeSidebarCollapsed,
} from "./navigation";
import { STORAGE_KEY } from "./storage";

describe("navigation catalog", () => {
  it("exposes grouped desktop sidebar items, utility links, and five mobile bottom slots from one locale-aware config", () => {
    const idMessages = getMessages("id");
    const enMessages = getMessages("en");

    const idGroups = getSidebarNavGroups("id", idMessages);
    expect(idGroups.map((g) => g.id)).toEqual([
      "study",
      "practice",
      "reference",
    ]);
    expect(idGroups[0].items.map((item) => item.id)).toEqual([
      "home",
      "curriculum",
      "kana",
    ]);
    expect(idGroups[1].items.map((item) => item.id)).toEqual([
      "review",
      "wrong-answers",
      "exams",
    ]);
    expect(idGroups[2].items.map((item) => item.id)).toEqual([
      "kanji",
      "vocab",
      "bunpou",
      "dokkai",
      "choukai",
    ]);

    const enGroups = getSidebarNavGroups("en", enMessages);
    expect(enGroups[0].items.find((i) => i.id === "curriculum")?.label).toBe(
      "JLPT N5 Curriculum",
    );
    expect(enGroups[0].items.find((i) => i.id === "curriculum")?.href).toBe(
      "/en/n5",
    );
    const n4Groups = getSidebarNavGroups("en", enMessages, "jlpt-n4");
    expect(n4Groups[0].items.find((i) => i.id === "curriculum")?.href).toBe(
      "/en/n4",
    );
    expect(n4Groups[0].items.find((i) => i.id === "curriculum")?.label).toBe(
      "JLPT N4 Curriculum",
    );
    const n4MobileSlots = getMobileBottomNavSlots("id", idMessages, "jlpt-n4");
    expect(n4MobileSlots.find((s) => s.id === "curriculum")?.href).toBe(
      "/id/n4",
    );
    expect(enGroups[1].items.find((i) => i.id === "wrong-answers")?.label).toBe(
      "Wrong-Answer Bank",
    );
    expect(enGroups[0].items.find((i) => i.id === "kana")?.label).toBe("Kana");

    const idUtilities = getUtilityNavItems("id", idMessages);
    expect(idUtilities.map((i) => i.id)).toEqual([
      "progress",
      "search",
      "preferences",
    ]);
    expect(idUtilities[0].kind).toBe("link");
    if (idUtilities[0].kind === "link") {
      expect(idUtilities[0].href).toBe("/id/progress");
    }

    const mobileSlots = getMobileBottomNavSlots("en", enMessages);
    expect(mobileSlots.map((s) => s.id)).toEqual([
      "home",
      "curriculum",
      "review",
      "exams",
      "more",
    ]);

    const moreSections = getMoreDrawerSections("en", enMessages);
    expect(moreSections.find((s) => s.id === "practice")?.items.map((i) => i.id)).toEqual([
      "wrong-answers",
    ]);
    const moreIds = moreSections.flatMap((sec) => sec.items.map((i) => i.id));
    expect(moreIds).toContain("kana");
    expect(moreIds).toContain("wrong-answers");
    expect(moreIds).toContain("kanji");
    expect(moreIds).toContain("vocab");
    expect(moreIds).toContain("bunpou");
    expect(moreIds).toContain("dokkai");
    expect(moreIds).toContain("choukai");
    expect(moreIds).toContain("progress");
  });
});

describe("route matching", () => {
  it("highlights active sidebar items across exact and nested detail routes", () => {
    expect(isNavItemActive("home", "/id/learn", "id")).toBe(true);
    expect(isNavItemActive("home", "/id/learn/", "id")).toBe(true);
    expect(isNavItemActive("home", "/id/learn/s1-self-intro", "id")).toBe(false);

    expect(isNavItemActive("curriculum", "/id/n5", "id")).toBe(true);
    expect(isNavItemActive("curriculum", "/id/n4", "id")).toBe(true);
    expect(isNavItemActive("curriculum", "/en/n4/", "en")).toBe(true);
    expect(isNavItemActive("curriculum", "/id/learn/s1-self-intro", "id")).toBe(
      true,
    );
    expect(isNavItemActive("curriculum", "/id/learn", "id")).toBe(false);
    expect(isNavItemActive("curriculum", "/id/kana", "id")).toBe(false);
    expect(isNavItemActive("curriculum", "/id/kanji/kanji-1", "id")).toBe(false);

    expect(isNavItemActive("kana", "/id/kana", "id")).toBe(true);
    expect(isNavItemActive("kana", "/id/kana/h-a", "id")).toBe(true);
    expect(isNavItemActive("kana", "/id/kanji", "id")).toBe(false);

    expect(isNavItemActive("review", "/en/review", "en")).toBe(true);
    expect(isNavItemActive("review", "/en/wrong-answers", "en")).toBe(false);
    expect(isNavItemActive("wrong-answers", "/en/wrong-answers", "en")).toBe(
      true,
    );

    expect(isNavItemActive("exams", "/id/exams", "id")).toBe(true);
    expect(isNavItemActive("exams", "/id/exams/jlpt-n5-mini", "id")).toBe(true);

    expect(isNavItemActive("kanji", "/id/kanji/k-mizu", "id")).toBe(true);
    expect(isNavItemActive("vocab", "/id/vocab/v-taberu", "id")).toBe(true);
    expect(isNavItemActive("bunpou", "/id/bunpou/b-desu", "id")).toBe(true);
    expect(isNavItemActive("dokkai", "/id/dokkai/d-01", "id")).toBe(true);
    expect(isNavItemActive("choukai", "/id/choukai", "id")).toBe(true);
    expect(isNavItemActive("progress", "/id/progress", "id")).toBe(true);
  });

  it("marks the mobile More slot active on secondary drawer destinations only", () => {
    expect(isMoreDrawerRouteActive("/id/kana", "id")).toBe(true);
    expect(isMoreDrawerRouteActive("/id/kana/h-a", "id")).toBe(true);
    expect(isMoreDrawerRouteActive("/id/wrong-answers", "id")).toBe(true);
    expect(isMoreDrawerRouteActive("/id/kanji/k-1", "id")).toBe(true);
    expect(isMoreDrawerRouteActive("/id/vocab", "id")).toBe(true);
    expect(isMoreDrawerRouteActive("/id/bunpou/b-1", "id")).toBe(true);
    expect(isMoreDrawerRouteActive("/id/dokkai/d-1", "id")).toBe(true);
    expect(isMoreDrawerRouteActive("/id/choukai", "id")).toBe(true);
    expect(isMoreDrawerRouteActive("/id/progress", "id")).toBe(true);

    expect(isMoreDrawerRouteActive("/id/licenses", "id")).toBe(false);
    expect(isMoreDrawerRouteActive("/id/learn", "id")).toBe(false);
    expect(isMoreDrawerRouteActive("/id/n5", "id")).toBe(false);
    expect(isMoreDrawerRouteActive("/id/n4", "id")).toBe(false);
    expect(isMoreDrawerRouteActive("/id/learn/s1-self-intro", "id")).toBe(false);
    expect(isMoreDrawerRouteActive("/id/review", "id")).toBe(false);
    expect(isMoreDrawerRouteActive("/id/exams", "id")).toBe(false);
  });
});

describe("badges", () => {
  it("shows live numeric badges only when ready and count exceeds zero", () => {
    expect(
      resolveNavBadgeCount("review", { dueCount: 4, wrongCount: 2 }, "ready"),
    ).toBe(4);
    expect(
      resolveNavBadgeCount(
        "wrong-answers",
        { dueCount: 4, wrongCount: 2 },
        "ready",
      ),
    ).toBe(2);
    expect(
      resolveNavBadgeCount("review", { dueCount: 0, wrongCount: 2 }, "ready"),
    ).toBeNull();
    expect(
      resolveNavBadgeCount(
        "wrong-answers",
        { dueCount: 4, wrongCount: 0 },
        "ready",
      ),
    ).toBeNull();
    expect(
      resolveNavBadgeCount("review", { dueCount: 4, wrongCount: 2 }, "loading"),
    ).toBeNull();
    expect(
      resolveNavBadgeCount("review", { dueCount: 4, wrongCount: 2 }, "error"),
    ).toBeNull();
    expect(
      resolveNavBadgeCount("kanji", { dueCount: 4, wrongCount: 2 }, "ready"),
    ).toBeNull();
  });

  it("counts only unresolved wrong answers", () => {
    expect(
      countUnresolvedWrongAnswers({
        q1: {
          questionId: "q1",
          source: "unit",
          wrongCount: 1,
          lastWrongAt: "2026-12-20T00:00:00.000Z",
          resolved: false,
        },
        q2: {
          questionId: "q2",
          source: "dokkai",
          wrongCount: 2,
          lastWrongAt: "2026-12-21T00:00:00.000Z",
          resolved: true,
        },
        q3: {
          questionId: "q3",
          source: "jlpt",
          wrongCount: 1,
          lastWrongAt: "2026-12-22T00:00:00.000Z",
          resolved: false,
        },
      }),
    ).toBe(2);
  });
});

describe("breadcrumbs", () => {
  it("derives contextual breadcrumbs including Reference Bank and nested detail routes", () => {
    const en = getMessages("en");
    expect(getWorkspaceBreadcrumbs("/en/learn", "en", en)).toEqual([
      { label: en.nav.home, href: "/en/learn" },
    ]);
    expect(getWorkspaceBreadcrumbs("/en/n5", "en", en)).toEqual([
      { label: en.nav.home, href: "/en/learn" },
      { label: en.nav.curriculum, href: "/en/n5" },
    ]);
    expect(getWorkspaceBreadcrumbs("/en/n4", "en", en)).toEqual([
      { label: en.nav.home, href: "/en/learn" },
      { label: en.nav.curriculumN4, href: "/en/n4" },
    ]);
    expect(
      getWorkspaceBreadcrumbs(
        "/en/learn/n4-s1-u01-potential-form",
        "en",
        en,
        "Potential Form",
        { unitTrack: "jlpt-n4", unitStageOrder: 1 },
      ),
    ).toEqual([
      { label: en.nav.curriculumN4, href: "/en/n4#stage-1" },
      { label: "Potential Form", href: "/en/learn/n4-s1-u01-potential-form" },
    ]);
    expect(
      getWorkspaceBreadcrumbs(
        "/id/learn/s1-self-intro",
        "id",
        getMessages("id"),
        "Perkenalan",
        { unitTrack: "jlpt-n5", unitStageOrder: 1 },
      ),
    ).toEqual([
      { label: getMessages("id").nav.curriculum, href: "/id/n5#stage-1" },
      { label: "Perkenalan", href: "/id/learn/s1-self-intro" },
    ]);
    expect(getWorkspaceBreadcrumbs("/en/learn/s1-self-intro", "en", en)).toEqual(
      [
        { label: en.nav.curriculum, href: "/en/n5" },
        { label: "s1-self-intro", href: "/en/learn/s1-self-intro" },
      ],
    );
    expect(getWorkspaceBreadcrumbs("/en/kanji/kanji-1", "en", en)).toEqual([
      { label: en.nav.groupReference },
      { label: en.nav.kanji, href: "/en/kanji" },
      { label: "kanji-1", href: "/en/kanji/kanji-1" },
    ]);
    expect(getWorkspaceBreadcrumbs("/en/kana", "en", en)).toEqual([
      { label: en.nav.groupReference },
      { label: en.nav.kana, href: "/en/kana" },
    ]);
    expect(
      getWorkspaceBreadcrumbs(
        "/en/learn/s1-self-intro",
        "en",
        en,
        "Self-Introduction & Identity",
      ),
    ).toEqual([
      { label: en.nav.curriculum, href: "/en/n5" },
      {
        label: "Self-Introduction & Identity",
        href: "/en/learn/s1-self-intro",
      },
    ]);
  });
});

describe("sidebar collapse persistence", () => {
  it("uses a dedicated local UI key separate from hibi.progress.v2 and handles errors gracefully", () => {
    expect(SIDEBAR_COLLAPSED_STORAGE_KEY).not.toBe(STORAGE_KEY);
    expect(SIDEBAR_COLLAPSED_STORAGE_KEY).toContain("sidebar");

    const store = new Map<string, string>();
    const storage = {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
    };

    expect(readSidebarCollapsed(storage)).toBe(false);
    writeSidebarCollapsed(storage, true);
    expect(readSidebarCollapsed(storage)).toBe(true);
    expect(store.get(SIDEBAR_COLLAPSED_STORAGE_KEY)).toBe("1");

    writeSidebarCollapsed(storage, false);
    expect(readSidebarCollapsed(storage)).toBe(false);

    const brokenStorage = {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("quota");
      },
    };
    expect(readSidebarCollapsed(brokenStorage)).toBe(false);
    expect(writeSidebarCollapsed(brokenStorage, true)).toBe(false);
  });
});

describe("sidebar keyboard shortcut", () => {
  it("toggles on [ or Ctrl+\\ outside editable fields only", () => {
    expect(
      shouldToggleSidebarOnKeyDown({
        key: "[",
        ctrlKey: false,
        metaKey: false,
        altKey: false,
        isEditable: false,
      }),
    ).toBe(true);

    expect(
      shouldToggleSidebarOnKeyDown({
        key: "\\",
        ctrlKey: true,
        metaKey: false,
        altKey: false,
        isEditable: false,
      }),
    ).toBe(true);

    expect(
      shouldToggleSidebarOnKeyDown({
        key: "\\",
        ctrlKey: false,
        metaKey: true,
        altKey: false,
        isEditable: false,
      }),
    ).toBe(false);

    expect(
      shouldToggleSidebarOnKeyDown({
        key: "[",
        ctrlKey: false,
        metaKey: false,
        altKey: false,
        isEditable: true,
      }),
    ).toBe(false);

    expect(
      shouldToggleSidebarOnKeyDown({
        key: "\\",
        ctrlKey: true,
        metaKey: false,
        altKey: false,
        isEditable: true,
      }),
    ).toBe(false);

    expect(
      shouldToggleSidebarOnKeyDown({
        key: "[",
        ctrlKey: true,
        metaKey: false,
        altKey: false,
        isEditable: false,
      }),
    ).toBe(false);

    expect(
      shouldToggleSidebarOnKeyDown({
        key: "\\",
        ctrlKey: false,
        metaKey: false,
        altKey: false,
        isEditable: false,
      }),
    ).toBe(false);
  });
});

describe("focus mode state resolution", () => {
  it("resolves sidebar visibility and collapse without mutating persisted preference", () => {
    expect(
      resolveEffectiveSidebarState({
        focusMode: "none",
        persistedCollapsed: false,
        focusExpandedOverride: false,
      }),
    ).toEqual({
      visible: true,
      collapsed: false,
      isFocusMode: false,
    });

    expect(
      resolveEffectiveSidebarState({
        focusMode: "none",
        persistedCollapsed: true,
        focusExpandedOverride: false,
      }),
    ).toEqual({
      visible: true,
      collapsed: true,
      isFocusMode: false,
    });

    expect(
      resolveEffectiveSidebarState({
        focusMode: "auto-collapse",
        persistedCollapsed: false,
        focusExpandedOverride: false,
      }),
    ).toEqual({
      visible: true,
      collapsed: true,
      isFocusMode: true,
    });

    expect(
      resolveEffectiveSidebarState({
        focusMode: "auto-collapse",
        persistedCollapsed: false,
        focusExpandedOverride: true,
      }),
    ).toEqual({
      visible: true,
      collapsed: false,
      isFocusMode: true,
    });

    expect(
      resolveEffectiveSidebarState({
        focusMode: "hidden",
        persistedCollapsed: false,
        focusExpandedOverride: false,
      }),
    ).toEqual({
      visible: false,
      collapsed: true,
      isFocusMode: true,
    });

    expect(
      resolveEffectiveSidebarState({
        focusMode: "hidden",
        persistedCollapsed: false,
        focusExpandedOverride: true,
      }),
    ).toEqual({
      visible: true,
      collapsed: false,
      isFocusMode: true,
    });
  });

  it("hides sidebar only while a hydrated mock exam session is actively running", () => {
    expect(resolveExamFocusMode("intro", false)).toBe("none");
    expect(resolveExamFocusMode("intro", true)).toBe("none");
    expect(resolveExamFocusMode("in-section", false)).toBe("none");
    expect(resolveExamFocusMode("in-section", true)).toBe("hidden");
    expect(resolveExamFocusMode("section-review", true)).toBe("hidden");
    expect(resolveExamFocusMode("submitted", true)).toBe("none");
  });

  it("auto-collapses sidebar only when SRS review is ready with an active card queue", () => {
    expect(resolveReviewFocusMode("loading", true)).toBe("none");
    expect(resolveReviewFocusMode("error", true)).toBe("none");
    expect(resolveReviewFocusMode("ready", false)).toBe("none");
    expect(resolveReviewFocusMode("ready", true)).toBe("auto-collapse");
  });

  it("derives contextual Focus Mode exit links in both locales", () => {
    const en = getMessages("en");
    const id = getMessages("id");

    expect(
      getFocusModeExitLink("/en/review", "en", en, "none"),
    ).toBeNull();
    expect(
      getFocusModeExitLink("/en/review", "en", en, "auto-collapse"),
    ).toEqual({
      href: "/en/learn",
      label: "Back to Home",
      shortLabel: "Home",
    });
    expect(
      getFocusModeExitLink("/id/review", "id", id, "auto-collapse"),
    ).toEqual({
      href: "/id/learn",
      label: "Kembali ke Beranda",
      shortLabel: "Beranda",
    });
    expect(
      getFocusModeExitLink(
        "/en/exams/jlpt-n5-mini",
        "en",
        en,
        "hidden",
      ),
    ).toEqual({
      href: "/en/exams",
      label: "Back to Exams",
      shortLabel: "Exams",
    });
    expect(
      getFocusModeExitLink(
        "/id/exams/jlpt-n5-mini",
        "id",
        id,
        "hidden",
      ),
    ).toEqual({
      href: "/id/exams",
      label: "Kembali ke Ujian",
      shortLabel: "Ujian",
    });
    expect(
      getFocusModeExitLink("/en/exams", "en", en, "hidden"),
    ).toEqual({
      href: "/en/learn",
      label: "Back to Home",
      shortLabel: "Home",
    });
  });
});
