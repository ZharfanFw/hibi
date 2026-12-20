import { describe, expect, it } from "vitest";
import type { ExamPackage } from "@/lib/content/schema";
import { createDefaultSnapshot } from "@/lib/storage";
import {
  applyExamAttempt,
  autoAdvanceIfExpired,
  createExamSession,
  filterSectionQuestionsForReview,
  getFlaggedQuestionIndexes,
  getRemainingSeconds,
  goToNextFlaggedQuestion,
  goToNextSection,
  goToPreviousSection,
  goToQuestion,
  goToSection,
  isSectionExpired,
  openSectionReview,
  prepareExamSections,
  restoreExamSessionState,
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

  it("supports CBT flag indexing and jumping back to flagged questions on JFT and SSW", () => {
    const startMs = 1_700_000_000_000;
    const jftPkg: ExamPackage = {
      ...makeTestJlptPackage(),
      id: "exam-jft-test",
      examType: "jft",
      scaleMax: 250,
      passingScore: 200,
      passingSectionMin: undefined,
      lockSectionBackNavigation: false,
      sections: [
        {
          id: "sec-script",
          title: { id: "Script & Vocab" },
          kind: "script-vocab",
          timeLimitSec: 120,
          allowFlag: true,
          questions: [
            {
              id: "jft-q1",
              type: "vocab",
              prompt: { id: "Q1" },
              options: [
                { id: "a", label: { id: "A" } },
                { id: "b", label: { id: "B" } },
              ],
              answerOptionId: "a",
              explanation: { id: "Exp 1" },
            },
            {
              id: "jft-q2",
              type: "vocab",
              prompt: { id: "Q2" },
              options: [
                { id: "a", label: { id: "A" } },
                { id: "b", label: { id: "B" } },
              ],
              answerOptionId: "b",
              explanation: { id: "Exp 2" },
            },
            {
              id: "jft-q3",
              type: "vocab",
              prompt: { id: "Q3" },
              options: [
                { id: "a", label: { id: "A" } },
                { id: "b", label: { id: "B" } },
              ],
              answerOptionId: "a",
              explanation: { id: "Exp 3" },
            },
          ],
        },
        {
          id: "sec-conv",
          title: { id: "Conversation & Expression" },
          kind: "conversation",
          timeLimitSec: 120,
          allowFlag: true,
          questions: [
            {
              id: "jft-c1",
              type: "grammar",
              prompt: { id: "C1" },
              options: [
                { id: "a", label: { id: "A" } },
                { id: "b", label: { id: "B" } },
              ],
              answerOptionId: "a",
              explanation: { id: "Exp C1" },
            },
          ],
        },
      ],
    };

    let session = startExamSession(createExamSession(jftPkg, "exam"), startMs);
    expect(getFlaggedQuestionIndexes(session)).toEqual([]);

    // Flag Q1 and Q3, move to Q2, then jump to next flagged (wraps to Q3 -> Q1)
    session = toggleFlagQuestion(session, "jft-q1");
    session = toggleFlagQuestion(session, "jft-q3");
    expect(getFlaggedQuestionIndexes(session)).toEqual([0, 2]);

    session = goToQuestion(session, 1);
    session = goToNextFlaggedQuestion(session);
    expect(session.questionIndex).toBe(2);

    // Wraps around back to Q1 from Q3
    session = goToNextFlaggedQuestion(session);
    expect(session.questionIndex).toBe(0);

    // JFT allows navigating back to previous section in exam mode
    session = goToNextSection(session, startMs + 10_000);
    expect(session.sectionIndex).toBe(1);
    session = goToPreviousSection(session);
    expect(session.sectionIndex).toBe(0);
    expect(getFlaggedQuestionIndexes(session)).toEqual([0, 2]);

    // Jumping from section-review opens the flagged question directly
    session = openSectionReview(session);
    session = goToNextFlaggedQuestion(session);
    expect(session.stage).toBe("in-section");
    expect(getFlaggedQuestionIndexes(session)).toContain(session.questionIndex);
  });

  it("scores JFT-Basic on 0-250 scale with >=200 reference pass threshold and withoutListening flag", () => {
    const startMs = 1_700_000_000_000;
    const jftPkg: ExamPackage = {
      id: "exam-jft-score-test",
      examType: "jft",
      title: { id: "JFT-Basic Mini" },
      description: { id: "Test JFT" },
      scaleMax: 250,
      passingScore: 200,
      lockSectionBackNavigation: false,
      tier: "free",
      sourceType: "original",
      sections: [
        {
          id: "jft-sec-1",
          title: { id: "Script & Vocab" },
          kind: "script-vocab",
          timeLimitSec: 60,
          allowFlag: true,
          questions: [
            {
              id: "j1",
              type: "vocab",
              prompt: { id: "Q1" },
              options: [
                { id: "a", label: { id: "A" } },
                { id: "b", label: { id: "B" } },
              ],
              answerOptionId: "a",
              explanation: { id: "E1" },
            },
          ],
        },
        {
          id: "jft-sec-2",
          title: { id: "Conversation & Expression" },
          kind: "conversation",
          timeLimitSec: 60,
          allowFlag: true,
          questions: [
            {
              id: "j2",
              type: "grammar",
              prompt: { id: "Q2" },
              options: [
                { id: "a", label: { id: "A" } },
                { id: "b", label: { id: "B" } },
              ],
              answerOptionId: "a",
              explanation: { id: "E2" },
            },
          ],
        },
        {
          id: "jft-sec-3",
          title: { id: "Listening" },
          kind: "listening",
          timeLimitSec: 60,
          allowFlag: true,
          questions: [
            {
              id: "j3",
              type: "listening",
              prompt: { id: "Q3" },
              options: [
                { id: "a", label: { id: "A" } },
                { id: "b", label: { id: "B" } },
              ],
              answerOptionId: "a",
              explanation: { id: "E3" },
              audio: { transcript: { id: "こんにちは" } },
            },
          ],
        },
        {
          id: "jft-sec-4",
          title: { id: "Reading" },
          kind: "reading",
          timeLimitSec: 60,
          allowFlag: true,
          questions: [
            {
              id: "j4",
              type: "reading",
              prompt: { id: "Q4" },
              options: [
                { id: "a", label: { id: "A" } },
                { id: "b", label: { id: "B" } },
              ],
              answerOptionId: "a",
              explanation: { id: "E4" },
            },
          ],
        },
      ],
    };

    // Pass case: 3/3 answered correctly on non-listening sections => 250/250 >= 200
    let passSession = startExamSession(createExamSession(jftPkg, "exam"), startMs);
    expect(passSession.withoutListening).toBe(true);
    expect(passSession.sections).toHaveLength(3);
    passSession = selectExamAnswer(passSession, "j1", "a", startMs + 100);
    passSession = goToNextSection(passSession, startMs + 200);
    passSession = selectExamAnswer(passSession, "j2", "a", startMs + 300);
    passSession = goToNextSection(passSession, startMs + 400);
    passSession = selectExamAnswer(passSession, "j4", "a", startMs + 500);
    passSession = submitExamSession(passSession, "2026-12-20T08:00:00.000Z");

    const passResult = scoreExamSession(jftPkg, passSession);
    expect(passResult.scaleMax).toBe(250);
    expect(passResult.passingScore).toBe(200);
    expect(passResult.estimatedScore).toBe(250);
    expect(passResult.passedEstimate).toBe(true);
    expect(passResult.withoutListening).toBe(true);

    // Fail case: 2/3 correct => 167 < 200
    let failSession = startExamSession(createExamSession(jftPkg, "exam"), startMs);
    failSession = selectExamAnswer(failSession, "j1", "a", startMs + 100);
    failSession = goToNextSection(failSession, startMs + 200);
    failSession = selectExamAnswer(failSession, "j2", "a", startMs + 300);
    failSession = goToNextSection(failSession, startMs + 400);
    failSession = selectExamAnswer(failSession, "j4", "b", startMs + 500);
    failSession = submitExamSession(failSession, "2026-12-20T08:05:00.000Z");

    const failResult = scoreExamSession(jftPkg, failSession);
    expect(failResult.scaleMax).toBe(250);
    expect(failResult.estimatedScore).toBe(167);
    expect(failResult.passedEstimate).toBe(false);
    expect(failResult.wrongQuestionIds).toEqual(["j4"]);
  });

  it("scores SSW food-processing modular package and keeps flagged questions working", () => {
    const startMs = 1_700_000_000_000;
    const sswPkg: ExamPackage = {
      id: "exam-ssw-food-test",
      examType: "ssw",
      sector: "food-processing",
      title: { id: "SSW Pengolahan Makanan" },
      description: { id: "Test SSW" },
      scaleMax: 100,
      passingScore: 65,
      lockSectionBackNavigation: false,
      tier: "free",
      sourceType: "original",
      sections: [
        {
          id: "ssw-sec-work",
          title: { id: "Sanitasi & Istilah Kerja" },
          kind: "workplace",
          timeLimitSec: 90,
          allowFlag: true,
          questions: [
            {
              id: "s1",
              type: "vocab",
              prompt: { id: "S1" },
              options: [
                { id: "a", label: { id: "A" } },
                { id: "b", label: { id: "B" } },
              ],
              answerOptionId: "a",
              explanation: { id: "SE1" },
            },
            {
              id: "s2",
              type: "reading",
              prompt: { id: "S2" },
              options: [
                { id: "a", label: { id: "A" } },
                { id: "b", label: { id: "B" } },
              ],
              answerOptionId: "b",
              explanation: { id: "SE2" },
            },
          ],
        },
        {
          id: "ssw-sec-listen",
          title: { id: "Listening" },
          kind: "listening",
          timeLimitSec: 60,
          allowFlag: true,
          questions: [
            {
              id: "s3",
              type: "listening",
              prompt: { id: "S3" },
              options: [
                { id: "a", label: { id: "A" } },
                { id: "b", label: { id: "B" } },
              ],
              answerOptionId: "a",
              explanation: { id: "SE3" },
              audio: { transcript: { id: "手を洗ってください。" } },
            },
          ],
        },
      ],
    };

    let session = startExamSession(createExamSession(sswPkg, "exam"), startMs);
    expect(session.withoutListening).toBe(true);
    session = toggleFlagQuestion(session, "s2");
    expect(getFlaggedQuestionIndexes(session)).toEqual([1]);

    session = selectExamAnswer(session, "s1", "a", startMs + 100);
    session = goToNextFlaggedQuestion(session);
    expect(session.questionIndex).toBe(1);
    session = selectExamAnswer(session, "s2", "b", startMs + 200);
    session = submitExamSession(session, "2026-12-20T08:10:00.000Z");

    const result = scoreExamSession(sswPkg, session);
    expect(result.examType).toBe("ssw");
    expect(result.scaleMax).toBe(100);
    expect(result.estimatedScore).toBe(100);
    expect(result.passedEstimate).toBe(true);
    expect(result.withoutListening).toBe(true);

    const updated = applyExamAttempt(
      createDefaultSnapshot(),
      result.summary,
      result.wrongQuestionIds,
      "ssw",
      result.completedAt,
    );
    expect(updated.examAttempts[0].examType).toBe("ssw");
  });

  it("jumps sections via goToSection while keeping JLPT backward navigation locked", () => {
    const pkg = makeTestJlptPackage();
    const startMs = 1_700_000_000_000;

    let examSession = startExamSession(createExamSession(pkg, "exam"), startMs);
    examSession = goToSection(examSession, 1, startMs + 1000);
    expect(examSession.sectionIndex).toBe(1);
    expect(examSession.questionIndex).toBe(0);
    expect(examSession.sectionEndsAtMs).toBe(
      startMs + 1000 + pkg.sections[1].timeLimitSec * 1000,
    );

    // Locked back navigation prevents jumping backward in exam mode
    const blockedBack = goToSection(examSession, 0, startMs + 2000);
    expect(blockedBack.sectionIndex).toBe(1);

    // Practice mode allows jumping backward freely
    let practiceSession = startExamSession(
      createExamSession(pkg, "practice"),
      startMs,
    );
    practiceSession = goToSection(practiceSession, 1, startMs + 1000);
    expect(practiceSession.sectionIndex).toBe(1);
    practiceSession = goToSection(practiceSession, 0, startMs + 2000);
    expect(practiceSession.sectionIndex).toBe(0);
  });

  it("restores saved session state safely and auto-advances expired sections", () => {
    const pkg = makeTestJlptPackage();
    const startMs = 1_700_000_000_000;
    const session = startExamSession(createExamSession(pkg, "exam"), startMs);
    const serialized = JSON.stringify(session);

    expect(restoreExamSessionState(null, pkg.id, startMs)).toBeNull();
    expect(restoreExamSessionState("{bad json", pkg.id, startMs)).toBeNull();
    expect(restoreExamSessionState(serialized, "other-pkg", startMs)).toBeNull();

    const restoredActive = restoreExamSessionState(
      serialized,
      pkg.id,
      startMs + 5000,
    );
    expect(restoredActive?.sectionIndex).toBe(0);
    expect(restoredActive?.stage).toBe("in-section");

    const expiredMs = startMs + pkg.sections[0].timeLimitSec * 1000 + 1000;
    const restoredExpired = restoreExamSessionState(serialized, pkg.id, expiredMs);
    expect(restoredExpired?.sectionIndex).toBe(1);

    const submitted = JSON.stringify(
      submitExamSession(session, "2026-12-20T09:00:00.000Z"),
    );
    expect(restoreExamSessionState(submitted, pkg.id, startMs)).toBeNull();
  });

  it("filters result review questions to wrong or unanswered items", () => {
    const pkg = makeTestJlptPackage();
    const startMs = 1_700_000_000_000;
    let session = startExamSession(createExamSession(pkg, "practice"), startMs);
    const sec0 = session.sections[0];
    const q0 = sec0.questions[0];
    const q1 = sec0.questions[1];

    session = selectExamAnswer(session, q0.id, q0.answerOptionId, startMs + 100);
    const wrongOpt = q1.options.find((o) => o.id !== q1.answerOptionId)!;
    session = selectExamAnswer(session, q1.id, wrongOpt.id, startMs + 200);
    session = submitExamSession(session, "2026-12-20T09:00:00.000Z");

    const allItems = filterSectionQuestionsForReview(sec0, session.answers, "all");
    expect(allItems.map((i) => i.question.id)).toEqual(
      sec0.questions.map((q) => q.id),
    );

    const wrongOnly = filterSectionQuestionsForReview(sec0, session.answers, "wrong");
    expect(wrongOnly.map((i) => i.question.id)).not.toContain(q0.id);
    expect(wrongOnly.map((i) => i.question.id)).toContain(q1.id);
    expect(wrongOnly.find((i) => i.question.id === q1.id)?.originalIndex).toBe(1);
  });
});
