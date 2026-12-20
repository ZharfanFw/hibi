import { describe, expect, it } from "vitest";
import { DOKKAI_N5 } from "@/data/dokkai-n5";
import { EXAM_PACKAGES } from "@/data/exams";
import { N5_UNITS } from "@/data/units-n5";
import { applyWrongAnswer, createDefaultSnapshot } from "./storage";
import {
  countActiveWrongAnswersBySource,
  getActiveWrongAnswers,
  getWrongAnswerQuestionCatalog,
  removeWrongAnswer,
  resolveWrongAnswer,
  restoreWrongAnswer,
} from "./wrong-answer-bank";

describe("wrong-answer bank domain", () => {
  it("deduplicates repeated mistakes, increments wrongCount, and updates lastWrongAt", () => {
    let snapshot = createDefaultSnapshot();

    snapshot = applyWrongAnswer(
      snapshot,
      "dokkai-q1",
      "dokkai",
      "2026-12-01T10:00:00.000Z",
    );
    expect(snapshot.wrongAnswers["dokkai-q1"]).toEqual({
      questionId: "dokkai-q1",
      source: "dokkai",
      wrongCount: 1,
      lastWrongAt: "2026-12-01T10:00:00.000Z",
      resolved: false,
    });

    snapshot = applyWrongAnswer(
      snapshot,
      "dokkai-q1",
      "dokkai",
      "2026-12-02T12:30:00.000Z",
    );
    expect(Object.keys(snapshot.wrongAnswers)).toHaveLength(1);
    expect(snapshot.wrongAnswers["dokkai-q1"]).toEqual({
      questionId: "dokkai-q1",
      source: "dokkai",
      wrongCount: 2,
      lastWrongAt: "2026-12-02T12:30:00.000Z",
      resolved: false,
    });
  });

  it("marks an entry resolved on correct drill answer and reopens it if missed again", () => {
    let snapshot = createDefaultSnapshot();
    snapshot = applyWrongAnswer(
      snapshot,
      "jlpt-q1",
      "jlpt",
      "2026-12-01T08:00:00.000Z",
    );

    const resolvedSnapshot = resolveWrongAnswer(snapshot, "jlpt-q1");
    expect(resolvedSnapshot.wrongAnswers["jlpt-q1"]).toEqual({
      questionId: "jlpt-q1",
      source: "jlpt",
      wrongCount: 1,
      lastWrongAt: "2026-12-01T08:00:00.000Z",
      resolved: true,
    });
    expect(getActiveWrongAnswers(resolvedSnapshot.wrongAnswers)).toHaveLength(0);

    // Calling resolve on missing or already-resolved entry is a no-op
    expect(resolveWrongAnswer(resolvedSnapshot, "jlpt-q1")).toBe(
      resolvedSnapshot,
    );
    expect(resolveWrongAnswer(resolvedSnapshot, "missing-id")).toBe(
      resolvedSnapshot,
    );

    // Re-missing the same question puts it back into the active queue
    const reopened = applyWrongAnswer(
      resolvedSnapshot,
      "jlpt-q1",
      "jlpt",
      "2026-12-03T09:00:00.000Z",
    );
    expect(reopened.wrongAnswers["jlpt-q1"]).toEqual({
      questionId: "jlpt-q1",
      source: "jlpt",
      wrongCount: 2,
      lastWrongAt: "2026-12-03T09:00:00.000Z",
      resolved: false,
    });
    expect(getActiveWrongAnswers(reopened.wrongAnswers)).toHaveLength(1);
  });

  it("removes an entry manually without affecting other entries", () => {
    let snapshot = createDefaultSnapshot();
    snapshot = applyWrongAnswer(
      snapshot,
      "jft-q1",
      "jft",
      "2026-12-01T08:00:00.000Z",
    );
    snapshot = applyWrongAnswer(
      snapshot,
      "ssw-q1",
      "ssw",
      "2026-12-02T08:00:00.000Z",
    );

    const afterRemove = removeWrongAnswer(snapshot, "jft-q1");
    expect(afterRemove.wrongAnswers["jft-q1"]).toBeUndefined();
    expect(afterRemove.wrongAnswers["ssw-q1"]).toBeDefined();
    expect(removeWrongAnswer(afterRemove, "non-existent")).toBe(afterRemove);
  });

  it("filters active entries by source, excludes resolved items, and sorts newest first", () => {
    let snapshot = createDefaultSnapshot();
    snapshot = applyWrongAnswer(
      snapshot,
      "dokkai-1",
      "dokkai",
      "2026-12-01T08:00:00.000Z",
    );
    snapshot = applyWrongAnswer(
      snapshot,
      "jlpt-1",
      "jlpt",
      "2026-12-03T08:00:00.000Z",
    );
    snapshot = applyWrongAnswer(
      snapshot,
      "ssw-1",
      "ssw",
      "2026-12-02T08:00:00.000Z",
    );
    snapshot = applyWrongAnswer(
      snapshot,
      "jft-1",
      "jft",
      "2026-12-04T08:00:00.000Z",
    );
    snapshot = resolveWrongAnswer(snapshot, "jft-1");

    const allActive = getActiveWrongAnswers(snapshot.wrongAnswers, "all");
    expect(allActive.map((e) => e.questionId)).toEqual([
      "jlpt-1",
      "ssw-1",
      "dokkai-1",
    ]);

    const onlyDokkai = getActiveWrongAnswers(snapshot.wrongAnswers, "dokkai");
    expect(onlyDokkai.map((e) => e.questionId)).toEqual(["dokkai-1"]);

    expect(countActiveWrongAnswersBySource(snapshot.wrongAnswers)).toEqual({
      all: 3,
      dokkai: 1,
      jlpt: 1,
      jft: 0,
      ssw: 1,
      unit: 0,
    });
  });

  it("resolves question metadata across dokkai and all exam packages", () => {
    const catalog = getWrongAnswerQuestionCatalog();
    const dokkaiQuestion = DOKKAI_N5[0].questions[0];
    const dokkaiMeta = catalog[dokkaiQuestion.id];

    expect(dokkaiMeta).toBeDefined();
    expect(dokkaiMeta.source).toBe("dokkai");
    expect(dokkaiMeta.question.id).toBe(dokkaiQuestion.id);
    expect(dokkaiMeta.parentHrefSuffix).toBe(`/dokkai/${DOKKAI_N5[0].id}`);

    for (const pkg of EXAM_PACKAGES) {
      const firstQuestion = pkg.sections[0].questions[0];
      const meta = catalog[firstQuestion.id];
      expect(meta).toBeDefined();
      expect(meta.source).toBe(pkg.examType);
      expect(meta.question.id).toBe(firstQuestion.id);
      expect(meta.parentHrefSuffix).toContain("/exams/");
    }
  });

  it("resolves unit mini-check questions with unit source and learn route", () => {
    const catalog = getWrongAnswerQuestionCatalog();
    const unit = N5_UNITS[0];
    const question = unit.miniCheck[0];
    const meta = catalog[question.id];

    expect(meta).toBeDefined();
    expect(meta.source).toBe("unit");
    expect(meta.question.id).toBe(question.id);
    expect(meta.parentHrefSuffix).toBe(`/learn/${unit.slug}`);
  });

  it("restores a removed wrong-answer entry cleanly for undo", () => {
    let snapshot = createDefaultSnapshot();
    snapshot = applyWrongAnswer(
      snapshot,
      "u1-mc-1",
      "unit",
      "2026-12-20T10:00:00.000Z",
    );
    const removedEntry = snapshot.wrongAnswers["u1-mc-1"];
    const afterRemove = removeWrongAnswer(snapshot, "u1-mc-1");
    expect(afterRemove.wrongAnswers["u1-mc-1"]).toBeUndefined();

    const restored = restoreWrongAnswer(afterRemove, removedEntry);
    expect(restored.wrongAnswers["u1-mc-1"]).toEqual(removedEntry);
  });
});
