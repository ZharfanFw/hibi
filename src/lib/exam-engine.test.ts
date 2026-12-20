import { describe, expect, it } from "vitest";
import type { ExamPackage } from "@/lib/content/schema";
import { createDefaultSnapshot } from "@/lib/storage";
import {
  applyExamAttempt,
  autoAdvanceIfExpired,
  createExamSession,
  getRemainingSeconds,
  goToNextSection,
  goToPreviousSection,
  goToQuestion,
  isSectionExpired,
  openSectionReview,
  prepareExamSections,
  scoreExamSession,
  selectExamAnswer,
  startExamSession,
  submitExamSession,
  toggleFlagQuestion,
} from "./exam-engine";

function makeTestJlptPackage(): ExamPackage {
  return {
    id: "exam-jlpt-n5-test",
    examType: "jlpt",
    title: { id: "Simulasi Mini JLPT N5", en: "JLPT N5 Mini Mock" },
    description: { id: "Paket uji coba", en: "Test package" },
    scaleMax: 180,
    passingScore: 80,
    passingSectionMin: 19,
    lockSectionBackNavigation: true,
    tier: "free",
    sourceType: "original",
    sections: [
      {
        id: "sec-vocab",
        title: { id: "Kosakata & Kanji", en: "Vocab & Kanji" },
        kind: "vocab-kanji",
        timeLimitSec: 60,
        allowFlag: false,
        questions: [
          {
            id: "q-v1",
            type: "kanji",
            prompt: { id: "Arti 日?" },
            options: [
              { id: "a", label: { id: "hari" } },
              { id: "b", label: { id: "bulan" } },
            ],
            answerOptionId: "a",
            explanation: { id: "日 berarti hari." },
          },
          {
            id: "q-v2",
            type: "vocab",
            prompt: { id: "Arti 水?" },
            options: [
              { id: "a", label: { id: "api" } },
              { id: "b", label: { id: "air" } },
            ],
            answerOptionId: "b",
            explanation: { id: "水 berarti air." },
          },
        ],
      },
      {
        id: "sec-grammar",
        title: { id: "Tata Bahasa & Membaca", en: "Grammar & Reading" },
        kind: "grammar-reading",
        timeLimitSec: 90,
        allowFlag: false,
        questions: [
          {
            id: "q-g1",
            type: "grammar",
            prompt: { id: "Partikel topik?" },
            options: [
              { id: "a", label: { id: "は" } },
              { id: "b", label: { id: "を" } },
            ],
            answerOptionId: "a",
            explanation: { id: "は menandai topik." },
          },
          {
            id: "q-g2",
            type: "grammar",
            prompt: { id: "Partikel objek?" },
            options: [
              { id: "a", label: { id: "は" } },
              { id: "b", label: { id: "を" } },
            ],
            answerOptionId: "b",
            explanation: { id: "を menandai objek." },
          },
        ],
      },
      {
        id: "sec-listening",
        title: { id: "Listening", en: "Listening" },
        kind: "listening",
        timeLimitSec: 60,
        allowFlag: false,
        questions: [
          {
            id: "q-l1",
            type: "listening",
            prompt: { id: "Dengarkan dialog." },
            options: [
              { id: "a", label: { id: "pagi" } },
              { id: "b", label: { id: "malam" } },
            ],
            answerOptionId: "a",
            explanation: { id: "Salam pagi." },
            audio: {
              transcript: { id: "おはようございます。" },
            },
          },
        ],
      },
    ],
  };
}

describe("exam-engine", () => {
  it("excludes audio-less listening sections in exam mode and keeps them in practice mode", () => {
    const pkg = makeTestJlptPackage();

    const practicePrep = prepareExamSections(pkg, "practice");
    expect(practicePrep.sections).toHaveLength(3);
    expect(practicePrep.withoutListening).toBe(false);
    expect(practicePrep.excludedSectionIds).toEqual([]);

    const examPrep = prepareExamSections(pkg, "exam");
    expect(examPrep.sections).toHaveLength(2);
    expect(examPrep.withoutListening).toBe(true);
    expect(examPrep.excludedSectionIds).toEqual(["sec-listening"]);
  });

  it("uses timestamp-based countdown in exam mode and no timer in practice mode", () => {
    const pkg = makeTestJlptPackage();
    const startMs = 1_700_000_000_000;

    const practice = startExamSession(createExamSession(pkg, "practice"), startMs);
    expect(practice.stage).toBe("in-section");
    expect(practice.sectionEndsAtMs).toBeNull();
    expect(getRemainingSeconds(practice, startMs + 999_000)).toBeNull();
    expect(isSectionExpired(practice, startMs + 999_000)).toBe(false);

    const exam = startExamSession(createExamSession(pkg, "exam"), startMs);
    expect(exam.sectionEndsAtMs).toBe(startMs + 60_000);
    expect(getRemainingSeconds(exam, startMs + 15_200)).toBe(45);
    expect(isSectionExpired(exam, startMs + 59_999)).toBe(false);
    expect(isSectionExpired(exam, startMs + 60_000)).toBe(true);
  });

  it("locks back navigation across sections on JLPT in exam mode", () => {
    const pkg = makeTestJlptPackage();
    const startMs = 1_700_000_000_000;

    let exam = startExamSession(createExamSession(pkg, "exam"), startMs);
    exam = goToNextSection(exam, startMs + 10_000);
    expect(exam.sectionIndex).toBe(1);
    expect(exam.sectionEndsAtMs).toBe(startMs + 10_000 + 90_000);

    const afterBackAttempt = goToPreviousSection(exam);
    expect(afterBackAttempt.sectionIndex).toBe(1);

    let practice = startExamSession(createExamSession(pkg, "practice"), startMs);
    practice = goToNextSection(practice, startMs + 10_000);
    expect(practice.sectionIndex).toBe(1);
    practice = goToPreviousSection(practice);
    expect(practice.sectionIndex).toBe(0);
  });

  it("auto-advances when timestamp expires and submits after final section", () => {
    const pkg = makeTestJlptPackage();
    const startMs = 1_700_000_000_000;

    let exam = startExamSession(createExamSession(pkg, "exam"), startMs);
    exam = selectExamAnswer(exam, "q-v1", "a", startMs + 5_000);

    exam = autoAdvanceIfExpired(exam, startMs + 60_000);
    expect(exam.stage).toBe("in-section");
    expect(exam.sectionIndex).toBe(1);
    expect(exam.sectionEndsAtMs).toBe(startMs + 60_000 + 90_000);

    exam = autoAdvanceIfExpired(exam, startMs + 60_000 + 90_000);
    expect(exam.stage).toBe("submitted");
    expect(exam.completedAt).toBe(new Date(startMs + 150_000).toISOString());
  });

  it("supports question navigation, section review, and respects allowFlag", () => {
    const pkg = makeTestJlptPackage();
    const startMs = 1_700_000_000_000;

    let exam = startExamSession(createExamSession(pkg, "exam"), startMs);
    exam = goToQuestion(exam, 1);
    expect(exam.questionIndex).toBe(1);

    const flaggedBlocked = toggleFlagQuestion(exam, "q-v2");
    expect(flaggedBlocked.flaggedQuestionIds).toEqual([]);

    const review = openSectionReview(exam);
    expect(review.stage).toBe("section-review");

    const jftPkg: ExamPackage = {
      ...pkg,
      examType: "jft",
      lockSectionBackNavigation: false,
      sections: [{ ...pkg.sections[0], allowFlag: true }],
    };
    let jft = startExamSession(createExamSession(jftPkg, "exam"), startMs);
    jft = toggleFlagQuestion(jft, "q-v1");
    expect(jft.flaggedQuestionIds).toEqual(["q-v1"]);
    jft = toggleFlagQuestion(jft, "q-v1");
    expect(jft.flaggedQuestionIds).toEqual([]);
  });

  it("scores raw and weighted estimated score on scale 180 with disclaimer", () => {
    const pkg = makeTestJlptPackage();
    const startMs = 1_700_000_000_000;

    let exam = startExamSession(createExamSession(pkg, "exam"), startMs);
    exam = selectExamAnswer(exam, "q-v1", "a", startMs + 1_000);
    exam = selectExamAnswer(exam, "q-v2", "a", startMs + 2_000); // wrong
    exam = goToNextSection(exam, startMs + 3_000);
    exam = selectExamAnswer(exam, "q-g1", "a", startMs + 4_000);
    exam = selectExamAnswer(exam, "q-g2", "b", startMs + 5_000);
    exam = submitExamSession(exam, "2026-12-20T07:00:00.000Z");

    const result = scoreExamSession(pkg, exam);
    expect(result.withoutListening).toBe(true);
    expect(result.isEstimate).toBe(true);
    expect(result.disclaimer.id.toLowerCase()).toContain("bukan skor resmi");
    expect(result.disclaimer.en?.toLowerCase()).toContain("not an official score");
    expect(result.rawCorrect).toBe(3);
    expect(result.rawTotal).toBe(4);
    expect(result.scaleMax).toBe(180);
    expect(result.sectionResults).toHaveLength(2);
    expect(result.sectionResults[0]).toMatchObject({
      sectionId: "sec-vocab",
      rawCorrect: 1,
      rawTotal: 2,
      scaleMax: 90,
      estimatedScore: 45,
      passedEstimate: true,
    });
    expect(result.sectionResults[1]).toMatchObject({
      sectionId: "sec-grammar",
      rawCorrect: 2,
      rawTotal: 2,
      scaleMax: 90,
      estimatedScore: 90,
      passedEstimate: true,
    });
    expect(result.estimatedScore).toBe(135);
    expect(result.passedEstimate).toBe(true);
    expect(result.wrongQuestionIds).toEqual(["q-v2"]);
    expect(result.summary.withoutListening).toBe(true);
    expect(result.summary.estimatedScore).toBe(135);
  });

  it("persists attempt summary and wrong answers into ProgressSnapshot immutably", () => {
    const pkg = makeTestJlptPackage();
    const startMs = 1_700_000_000_000;
    let exam = startExamSession(createExamSession(pkg, "exam"), startMs);
    exam = selectExamAnswer(exam, "q-v1", "b", startMs + 1_000); // wrong
    exam = submitExamSession(exam, "2026-12-20T07:05:00.000Z");
    const result = scoreExamSession(pkg, exam);

    const base = createDefaultSnapshot();
    const updated = applyExamAttempt(
      base,
      result.summary,
      result.wrongQuestionIds,
      "jlpt",
      result.completedAt,
    );

    expect(base.examAttempts).toHaveLength(0);
    expect(updated.examAttempts).toHaveLength(1);
    expect(updated.examAttempts[0].attemptId).toBe(result.summary.attemptId);
    expect(updated.wrongAnswers["q-v1"]).toMatchObject({
      questionId: "q-v1",
      source: "jlpt",
      wrongCount: 1,
      resolved: false,
    });
  });
});
