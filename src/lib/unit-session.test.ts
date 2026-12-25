import { describe, expect, it, vi } from "vitest";
import type {
  LearningStage,
  LearningUnit,
  QuizQuestion,
} from "@/lib/content/schema";
import { getMessages } from "@/lib/messages";
import { MINI_CHECK_PASS_SCORE } from "@/lib/unit-progress";
import {
  createUnitSessionController,
  formatScaffoldingRule,
  getUnitPhaseLabel,
} from "./unit-session";

function makeQuestion(id: string, answerOptionId = "a"): QuizQuestion {
  return {
    id,
    type: "vocab",
    prompt: { id: `Soal ${id}`, en: `Question ${id}` },
    options: [
      { id: "a", label: { id: "A", en: "A" } },
      { id: "b", label: { id: "B", en: "B" } },
    ],
    answerOptionId,
    explanation: { id: "Alasan.", en: "Reason." },
  };
}

function makeUnit(overrides: Partial<LearningUnit> = {}): LearningUnit {
  return {
    id: "n5-s1-u01-sample",
    slug: "sample",
    order: 1,
    level: "N5",
    stageId: "n5-s1",
    title: { id: "Unit Contoh", en: "Sample Unit" },
    summary: { id: "Ringkasan.", en: "Summary." },
    estimatedMinutes: 15,
    kanjiIds: ["kanji-1"],
    vocabIds: ["vocab-core-1", "vocab-bonus-1"],
    coreVocabIds: ["vocab-core-1"],
    bonusVocabIds: ["vocab-bonus-1"],
    grammarIds: ["grammar-1"],
    dokkaiIds: ["dokkai-1"],
    choukaiIds: ["choukai-1"],
    miniCheck: [makeQuestion("q1", "a"), makeQuestion("q2", "b")],
    sourceType: "original",
    ...overrides,
  };
}

const N5_BINARY_STAGE: LearningStage = {
  id: "n5-s1",
  track: "jlpt-n5",
  level: "N5",
  order: 1,
  title: { id: "Tahap 1", en: "Stage 1" },
  description: { id: "Ringkasan.", en: "Summary." },
  defaultRomaji: false,
  defaultFuriganaMode: "all",
  optionalSkip: false,
  unitIds: ["n5-s1-u01-sample"],
  reviewUnitId: "n5-s1-r01-check",
};

const N4_BEYOND_STAGE: LearningStage = {
  id: "n4-s1",
  track: "jlpt-n4",
  level: "N4",
  order: 1,
  title: { id: "Tahap 1 N4", en: "N4 Stage 1" },
  description: { id: "Ringkasan.", en: "Summary." },
  defaultRomaji: false,
  defaultFuriganaMode: "beyond-n5",
  optionalSkip: false,
  unitIds: ["n4-s1-u01-potential"],
  reviewUnitId: "n4-s1-r01-checkpoint",
};

describe("createUnitSessionController — Scaffolding Decay", () => {
  it("cycles 3-state furigana override (stage-default -> all -> off -> stage-default) on beyond-n5 stages and resets", () => {
    const unit = makeUnit({
      id: "n4-s1-u01-potential",
      slug: "potential",
      level: "N4",
      stageId: "n4-s1",
    });
    const controller = createUnitSessionController({
      locale: "id",
      unit,
      stage: N4_BEYOND_STAGE,
      units: [unit],
    });

    expect(controller.getState().furiganaOverrideMode).toBe("stage-default");
    expect(controller.getState().scaffolding).toEqual({
      showRomaji: false,
      showFurigana: true,
      furiganaMode: "beyond-n5",
      locked: false,
    });
    expect(controller.getState().hasScaffoldingOverride).toBe(false);
    expect(controller.getState().outlineModel.scaffolding.collapsedFuriganaGlyph).toBe("ふ");

    expect(controller.cycleFuriganaMode()).toBe(true);
    expect(controller.getState().furiganaOverrideMode).toBe("all");
    expect(controller.getState().scaffolding).toEqual({
      showRomaji: false,
      showFurigana: true,
      furiganaMode: "all",
      locked: false,
    });
    expect(controller.getState().hasScaffoldingOverride).toBe(true);
    expect(controller.getState().outlineModel.scaffolding.collapsedFuriganaGlyph).toBe("ふ+");

    expect(controller.cycleFuriganaMode()).toBe(true);
    expect(controller.getState().furiganaOverrideMode).toBe("off");
    expect(controller.getState().scaffolding).toEqual({
      showRomaji: false,
      showFurigana: false,
      furiganaMode: "selective",
      locked: false,
    });

    expect(controller.cycleFuriganaMode()).toBe(true);
    expect(controller.getState().furiganaOverrideMode).toBe("stage-default");
    expect(controller.getState().scaffolding.furiganaMode).toBe("beyond-n5");
    expect(controller.getState().hasScaffoldingOverride).toBe(false);

    controller.toggleRomaji();
    controller.setFuriganaOverrideMode("off");
    expect(controller.getState().scaffolding.showRomaji).toBe(true);
    expect(controller.getState().hasScaffoldingOverride).toBe(true);

    expect(controller.resetScaffolding()).toBe(true);
    expect(controller.getState().furiganaOverrideMode).toBe("stage-default");
    expect(controller.getState().scaffolding.showRomaji).toBe(false);
    expect(controller.getState().scaffolding.furiganaMode).toBe("beyond-n5");
    expect(controller.getState().hasScaffoldingOverride).toBe(false);
  });

  it("uses the same unified 3-state cycle and toggleFurigana on binary stages", () => {
    const unit = makeUnit();
    const controller = createUnitSessionController({
      locale: "en",
      unit,
      stage: N5_BINARY_STAGE,
      units: [unit],
    });

    expect(controller.getState().isBeyondN5Stage).toBe(false);
    expect(controller.getState().furiganaOverrideMode).toBe("stage-default");
    expect(controller.getState().scaffolding).toEqual({
      showRomaji: false,
      showFurigana: true,
      furiganaMode: "all",
      locked: false,
    });

    controller.cycleFuriganaMode();
    expect(controller.getState().furiganaOverrideMode).toBe("all");
    expect(controller.getState().scaffolding.showFurigana).toBe(true);
    expect(controller.getState().hasScaffoldingOverride).toBe(true);

    controller.cycleFuriganaMode();
    expect(controller.getState().furiganaOverrideMode).toBe("off");
    expect(controller.getState().scaffolding.showFurigana).toBe(false);
    expect(controller.getState().scaffolding.furiganaMode).toBe("selective");

    controller.cycleFuriganaMode();
    expect(controller.getState().furiganaOverrideMode).toBe("stage-default");
    expect(controller.getState().scaffolding.showFurigana).toBe(true);
    expect(controller.getState().hasScaffoldingOverride).toBe(false);

    controller.toggleFurigana();
    expect(controller.getState().furiganaOverrideMode).toBe("off");
    expect(controller.getState().scaffolding.showFurigana).toBe(false);
    controller.toggleFurigana();
    expect(controller.getState().furiganaOverrideMode).toBe("stage-default");
    expect(controller.getState().scaffolding.showFurigana).toBe(true);
  });

  it("locks every scaffolding override into a no-op under strictExam", () => {
    const unit = makeUnit({
      id: "n4-s1-u01-potential",
      level: "N4",
      stageId: "n4-s1",
    });
    const controller = createUnitSessionController({
      locale: "en",
      unit,
      stage: N4_BEYOND_STAGE,
      units: [unit],
      strictExam: true,
    });

    expect(controller.getState().scaffolding).toEqual({
      showRomaji: false,
      showFurigana: false,
      furiganaMode: "selective",
      locked: true,
    });
    expect(controller.getState().unitReadingPolicy).toEqual({
      forceHideRomaji: true,
      forceHideFurigana: true,
      disableCrossLinks: true,
    });

    expect(controller.toggleRomaji()).toBe(false);
    expect(controller.toggleFurigana()).toBe(false);
    expect(controller.setFuriganaOverrideMode("all")).toBe(false);
    expect(controller.cycleFuriganaMode()).toBe(false);
    expect(controller.resetScaffolding()).toBe(false);

    expect(controller.getState().furiganaOverrideMode).toBe("stage-default");
    expect(controller.getState().hasScaffoldingOverride).toBe(false);
    expect(controller.getState().scaffolding).toEqual({
      showRomaji: false,
      showFurigana: false,
      furiganaMode: "selective",
      locked: true,
    });
  });
});

describe("createUnitSessionController — Phase Lifecycle", () => {
  it("resolves ?phase= on ready, resumes first incomplete phase when missing/invalid, and wraps when complete", () => {
    const unit = makeUnit();
    const controller = createUnitSessionController({
      locale: "id",
      unit,
      stage: N5_BINARY_STAGE,
      units: [unit],
    });

    const whileLoading = controller.syncHost({
      status: "loading",
      unitProgressMap: {},
      requestedPhase: "grammar",
    });
    expect(whileLoading.shouldReplaceUrl).toBe(false);

    const onReady = controller.syncHost({
      status: "ready",
      unitProgressMap: {},
      requestedPhase: "grammar",
    });
    expect(onReady).toEqual({
      resolvedPhaseId: "grammar",
      shouldReplaceUrl: false,
    });
    expect(controller.getState().activePhaseId).toBe("grammar");

    const fallbackController = createUnitSessionController({
      locale: "id",
      unit,
      stage: N5_BINARY_STAGE,
      units: [unit],
    });
    const fallbackInit = fallbackController.syncHost({
      status: "ready",
      unitProgressMap: {
        [unit.id]: {
          unitId: unit.id,
          completedItemIds: ["kanji-1", "vocab-core-1"],
          miniCheckAttempts: 0,
          lastVisitedAt: "2026-12-25T04:00:00.000Z",
        },
      },
      requestedPhase: "invalid-phase",
    });
    expect(fallbackInit).toEqual({
      resolvedPhaseId: "grammar",
      shouldReplaceUrl: true,
    });
    expect(fallbackController.getState().activePhaseId).toBe("grammar");

    // Subsequent syncHost updates do not overwrite user phase selection.
    const secondSync = fallbackController.syncHost({
      status: "ready",
      unitProgressMap: {
        [unit.id]: {
          unitId: unit.id,
          completedItemIds: ["kanji-1", "vocab-core-1", "grammar-1"],
          miniCheckAttempts: 0,
          lastVisitedAt: "2026-12-25T04:05:00.000Z",
        },
      },
      requestedPhase: "mini-check",
    });
    expect(secondSync.shouldReplaceUrl).toBe(false);
    expect(fallbackController.getState().activePhaseId).toBe("grammar");

    // Popstate sync honors URL changes.
    expect(fallbackController.syncPhaseFromUrl("context")).toBe("context");
    expect(fallbackController.getState().activePhaseId).toBe("context");

    // Completed unit wraps to first phase when no phase query param is present.
    const doneController = createUnitSessionController({
      locale: "en",
      unit,
      stage: N5_BINARY_STAGE,
      units: [unit],
    });
    const doneInit = doneController.syncHost({
      status: "ready",
      unitProgressMap: {
        [unit.id]: {
          unitId: unit.id,
          completedItemIds: [
            "kanji-1",
            "vocab-core-1",
            "grammar-1",
            "dokkai-1",
            "choukai-1",
          ],
          miniCheckBestScore: MINI_CHECK_PASS_SCORE,
          miniCheckAttempts: 1,
          lastVisitedAt: "2026-12-25T05:00:00.000Z",
        },
      },
      requestedPhase: null,
    });
    expect(doneInit).toEqual({
      resolvedPhaseId: "opener-vocab",
      shouldReplaceUrl: true,
    });
  });

  it("keeps active phase and sets phaseSaveFailed when completePhase fails to save, then advances on success", () => {
    const unit = makeUnit();
    const completeUnitItems = vi
      .fn<(u: LearningUnit, itemIds: readonly string[]) => boolean>()
      .mockReturnValueOnce(false)
      .mockReturnValueOnce(true);

    const controller = createUnitSessionController({
      locale: "id",
      unit,
      stage: N5_BINARY_STAGE,
      units: [unit],
      completeUnitItems,
    });

    // Cannot persist before ready.
    expect(controller.completePhase()).toEqual({
      ok: false,
      advancedToPhaseId: null,
    });
    expect(completeUnitItems).not.toHaveBeenCalled();

    controller.syncHost({ status: "ready", unitProgressMap: {} });
    expect(controller.getState().activePhaseId).toBe("opener-vocab");

    // Persistence failure retains phase and sets error flag.
    expect(controller.completePhase()).toEqual({
      ok: false,
      advancedToPhaseId: null,
    });
    expect(completeUnitItems).toHaveBeenCalledWith(unit, [
      "kanji-1",
      "vocab-core-1",
    ]);
    expect(controller.getState().activePhaseId).toBe("opener-vocab");
    expect(controller.getState().phaseSaveFailed).toBe(true);

    // Retry succeeds and advances to grammar.
    expect(controller.completePhase()).toEqual({
      ok: true,
      advancedToPhaseId: "grammar",
    });
    expect(controller.getState().activePhaseId).toBe("grammar");
    expect(controller.getState().phaseSaveFailed).toBe(false);

    // Selecting a phase clears any prior save error.
    controller.selectPhase("mini-check");
    expect(controller.completePhase()).toEqual({
      ok: false,
      advancedToPhaseId: null,
    });
  });
});

describe("createUnitSessionController — Mini-Check Lifecycle", () => {
  it("handles answer -> submit failure -> pass/fail -> save-failure flag -> retry cleanly", () => {
    const unit = makeUnit();
    const submitUnitMiniCheck = vi
      .fn()
      .mockReturnValueOnce(null)
      .mockReturnValueOnce({
        ok: false,
        result: {
          total: 2,
          answeredCount: 2,
          correctCount: 1,
          score: 50,
          passed: false,
          wrongQuestionIds: ["q2"],
        },
      })
      .mockReturnValueOnce({
        ok: true,
        result: {
          total: 2,
          answeredCount: 2,
          correctCount: 2,
          score: 100,
          passed: true,
          wrongQuestionIds: [],
        },
      });

    const controller = createUnitSessionController({
      locale: "en",
      unit,
      stage: N5_BINARY_STAGE,
      units: [unit],
      submitUnitMiniCheck,
    });
    controller.syncHost({ status: "ready", unitProgressMap: {} });

    controller.selectAnswer("q1", "a");
    expect(controller.getState().answeredCount).toBe(1);
    expect(controller.getState().allAnswered).toBe(false);
    expect(controller.submitMiniCheck()).toEqual({ ok: false, result: null });

    controller.selectAnswer("q2", "a");
    expect(controller.getState().allAnswered).toBe(true);

    // Null persistence keeps submitted false and raises error flag.
    expect(controller.submitMiniCheck()).toEqual({ ok: false, result: null });
    expect(controller.getState().submitted).toBe(false);
    expect(controller.getState().miniCheckSaveFailed).toBe(true);

    // Non-ok submission marks submitted with result AND keeps save-failed warning.
    const failedSave = controller.submitMiniCheck();
    expect(failedSave.ok).toBe(false);
    expect(failedSave.result?.passed).toBe(false);
    expect(controller.getState().submitted).toBe(true);
    expect(controller.getState().miniCheckSaveFailed).toBe(true);
    expect(controller.getState().submittedResult?.wrongQuestionIds).toEqual([
      "q2",
    ]);

    // Answers are locked once submitted.
    expect(controller.selectAnswer("q2", "b")).toBe(false);
    expect(controller.getState().answers.q2).toBe("a");

    // Retry resets answers, submission, and error flag.
    controller.retryMiniCheck();
    expect(controller.getState().answers).toEqual({});
    expect(controller.getState().submitted).toBe(false);
    expect(controller.getState().submittedResult).toBeNull();
    expect(controller.getState().miniCheckSaveFailed).toBe(false);

    controller.selectAnswer("q1", "a");
    controller.selectAnswer("q2", "b");
    const passed = controller.submitMiniCheck();
    expect(passed.ok).toBe(true);
    expect(passed.result?.passed).toBe(true);
    expect(controller.getState().submitted).toBe(true);
    expect(controller.getState().miniCheckSaveFailed).toBe(false);
  });
});

describe("outlineModel and pure formatting helpers", () => {
  it("emits Track-accurate N4 and N5 back links, eyebrows, and completion labels while excluding Bonus Vocabulary", () => {
    const n4Unit = makeUnit({
      id: "n4-s1-u01-potential",
      slug: "potential",
      order: 1,
      level: "N4",
      stageId: "n4-s1",
    });
    const n4Review = makeUnit({
      id: "n4-s1-r01-checkpoint",
      slug: "checkpoint",
      order: 5,
      level: "N4",
      stageId: "n4-s1",
      unitKind: "review",
      kanjiIds: [],
      vocabIds: [],
      coreVocabIds: [],
      bonusVocabIds: [],
    });

    const n4IdController = createUnitSessionController({
      locale: "id",
      unit: n4Unit,
      stage: N4_BEYOND_STAGE,
      units: [n4Unit, n4Review],
    });
    n4IdController.syncHost({
      status: "ready",
      unitProgressMap: {
        [n4Unit.id]: {
          unitId: n4Unit.id,
          completedItemIds: ["kanji-1", "vocab-bonus-1"],
          miniCheckAttempts: 0,
          lastVisitedAt: "2026-12-25T05:00:00.000Z",
        },
      },
    });
    const n4IdOutline = n4IdController.getState().outlineModel;
    expect(n4IdOutline.backLink).toEqual({
      href: "/id/n4#stage-1",
      shortLabel: "Kurikulum JLPT N4",
      fullLabel: "Kembali ke kurikulum JLPT N4",
      returnLabel: "Lihat Kurikulum JLPT N4",
    });
    expect(n4IdOutline.unitEyebrow).toBe("N4 · Stage 1 · Unit 1");
    expect(n4IdOutline.allUnitsCompletedLabel).toBe(
      "Semua unit N4 sudah selesai. Hebat!",
    );
    // Bonus vocab excluded from core denominator (5 core items, only kanji-1 counted).
    expect(n4IdOutline.progress.totalItems).toBe(5);
    expect(n4IdOutline.progress.completedItems).toBe(1);
    expect(n4IdOutline.phases[0].metaText).toBe("1/2");

    const n4EnController = createUnitSessionController({
      locale: "en",
      unit: n4Review,
      stage: N4_BEYOND_STAGE,
      units: [n4Unit, n4Review],
    });
    expect(n4EnController.getState().outlineModel.backLink).toEqual({
      href: "/en/n4#stage-1",
      shortLabel: "JLPT N4 Curriculum",
      fullLabel: "Back to JLPT N4 curriculum",
      returnLabel: "View JLPT N4 Curriculum",
    });
    expect(n4EnController.getState().outlineModel.unitEyebrow).toBe(
      "N4 · Stage 1 · Review Unit",
    );

    const n5Unit = makeUnit();
    const n5Controller = createUnitSessionController({
      locale: "en",
      unit: n5Unit,
      stage: N5_BINARY_STAGE,
      units: [n5Unit],
    });
    const n5Outline = n5Controller.getState().outlineModel;
    expect(n5Outline.backLink).toEqual({
      href: "/en/n5#stage-1",
      shortLabel: "JLPT N5 Curriculum",
      fullLabel: "Back to JLPT N5 Curriculum",
      returnLabel: "View JLPT N5 Curriculum",
    });
    expect(n5Outline.unitEyebrow).toBe("Unit 01");
    expect(n5Outline.allUnitsCompletedLabel).toBe(
      "All N5 units are complete. Nice work!",
    );
  });

  it("formats phase labels and scaffolding rules from messages without UnitOutline imports", () => {
    const tId = getMessages("id").unit;
    const tEn = getMessages("en").unit;
    expect(getUnitPhaseLabel("opener-vocab", tEn)).toBe(
      "Opener & Core Vocabulary",
    );
    expect(getUnitPhaseLabel("mini-check", tId, true)).toBe("Check");
    expect(formatScaffoldingRule(N4_BEYOND_STAGE, false, true, tId, "id")).toBe(
      "Stage 1 · Default: Romaji OFF, Furigana kanji baru saja (beyond-n5)",
    );
    expect(formatScaffoldingRule(N5_BINARY_STAGE, false, true, tEn, "en")).toBe(
      "Stage 1 · Default: Romaji OFF, Furigana ON",
    );
    expect(formatScaffoldingRule(undefined, true, false, tEn, "en")).toBe(
      "Default: Romaji ON, Furigana OFF",
    );
  });
});
