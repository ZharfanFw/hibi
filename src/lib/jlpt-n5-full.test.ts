import { describe, expect, it } from "vitest";
import { CONTENT_BUNDLE } from "@/data/bundle";
import { JLPT_N5_FULL_EXAM } from "@/data/exams-jlpt-n5-full";
import { examPackageSchema } from "@/lib/content/schema";
import {
  createExamSession,
  prepareExamSections,
  scoreExamSession,
  selectExamAnswer,
  startExamSession,
  submitExamSession,
} from "./exam-engine";

describe("exam-jlpt-n5-full integrity & scoring", () => {
  it("passes Zod examPackageSchema validation with official counts and timers", () => {
    const parsed = examPackageSchema.safeParse(JLPT_N5_FULL_EXAM);
    expect(parsed.success).toBe(true);

    expect(JLPT_N5_FULL_EXAM.id).toBe("exam-jlpt-n5-full");
    expect(JLPT_N5_FULL_EXAM.scaleMax).toBe(180);
    expect(JLPT_N5_FULL_EXAM.passingScore).toBe(80);
    expect(JLPT_N5_FULL_EXAM.passingSectionMin).toBe(19);
    expect(JLPT_N5_FULL_EXAM.sections).toHaveLength(3);

    const [vocab, grammar, listening] = JLPT_N5_FULL_EXAM.sections;
    expect(vocab.timeLimitSec).toBe(1500);
    expect(vocab.questions).toHaveLength(35);
    expect(vocab.mondai?.map((m) => m.questionIds.length)).toEqual([12, 8, 10, 5]);

    expect(grammar.timeLimitSec).toBe(3000);
    expect(grammar.questions).toHaveLength(32);
    expect(grammar.mondai?.map((m) => m.questionIds.length)).toEqual([
      16, 5, 5, 3, 2, 1,
    ]);

    expect(listening.timeLimitSec).toBe(1800);
    expect(listening.questions).toHaveLength(24);
    expect(listening.mondai?.map((m) => m.questionIds.length)).toEqual([
      7, 6, 5, 6,
    ]);
  });

  it("has valid answerOptionId, mondaiId, stimulusId, starOrder, and refIds", () => {
    const knownIds = new Set<string>([
      ...CONTENT_BUNDLE.kana.map((i) => i.id),
      ...CONTENT_BUNDLE.kanji.map((i) => i.id),
      ...CONTENT_BUNDLE.vocab.map((i) => i.id),
      ...CONTENT_BUNDLE.grammar.map((i) => i.id),
      ...CONTENT_BUNDLE.dokkai.map((i) => i.id),
    ]);

    for (const section of JLPT_N5_FULL_EXAM.sections) {
      const mondaiIds = new Set((section.mondai ?? []).map((m) => m.id));
      const stimulusIds = new Set((section.stimuli ?? []).map((s) => s.id));

      for (const q of section.questions) {
        const optionIds = new Set(q.options.map((o) => o.id));
        expect(optionIds.has(q.answerOptionId)).toBe(true);

        if (q.mondaiId) {
          expect(mondaiIds.has(q.mondaiId)).toBe(true);
        }
        if (q.stimulusId) {
          expect(stimulusIds.has(q.stimulusId)).toBe(true);
        }
        if (q.starOrder) {
          expect(q.starOrder.starSlotIndex).toBeGreaterThanOrEqual(0);
          expect(q.starOrder.starSlotIndex).toBeLessThanOrEqual(3);
          for (const optId of q.starOrder.correctOrderOptionIds) {
            expect(optionIds.has(optId)).toBe(true);
          }
        }
        for (const refId of q.refIds ?? []) {
          expect(knownIds.has(refId)).toBe(true);
        }
      }
    }
  });

  it("keeps TTS-playable Listening section in exam mode", () => {
    const prep = prepareExamSections(JLPT_N5_FULL_EXAM, "exam");
    expect(prep.withoutListening).toBe(false);
    expect(prep.excludedSectionIds).toHaveLength(0);
    expect(prep.sections).toHaveLength(3);
    expect(prep.sections[2].questions).toHaveLength(24);
  });

  it("scores 120 + 60 = 180 and computes accurate mondaiResults", () => {
    let session = startExamSession(createExamSession(JLPT_N5_FULL_EXAM, "exam"), 1000);

    // Answer every question correctly
    for (let sIdx = 0; sIdx < session.sections.length; sIdx += 1) {
      const sec = session.sections[sIdx];
      session = { ...session, sectionIndex: sIdx };
      for (const q of sec.questions) {
        session = selectExamAnswer(session, q.id, q.answerOptionId, 1000);
      }
    }
    session = submitExamSession(session, "2026-12-21T12:00:00.000Z");

    const result = scoreExamSession(JLPT_N5_FULL_EXAM, session);
    expect(result.rawCorrect).toBe(91);
    expect(result.rawTotal).toBe(91);
    expect(result.estimatedScore).toBe(180);
    expect(result.passedEstimate).toBe(true);
    expect(result.scoringGroupResults).toHaveLength(2);

    const lk = result.scoringGroupResults.find(
      (g) => g.group === "language-knowledge",
    );
    const li = result.scoringGroupResults.find((g) => g.group === "listening");
    expect(lk?.estimatedScore).toBe(120);
    expect(lk?.scaleMax).toBe(120);
    expect(li?.estimatedScore).toBe(60);
    expect(li?.scaleMax).toBe(60);

    expect(result.mondaiResults).toHaveLength(14);
    expect(result.mondaiResults.every((m) => m.accuracyPct === 100)).toBe(true);
  });

  it("fails exam when total >= 80 but listening group < 19", () => {
    let session = startExamSession(createExamSession(JLPT_N5_FULL_EXAM, "exam"), 1000);

    // Perfect Language Knowledge (120/120), 0 on Listening (0/60)
    for (let sIdx = 0; sIdx < 2; sIdx += 1) {
      const sec = session.sections[sIdx];
      session = { ...session, sectionIndex: sIdx };
      for (const q of sec.questions) {
        session = selectExamAnswer(session, q.id, q.answerOptionId, 1000);
      }
    }
    session = submitExamSession(session, "2026-12-21T12:00:00.000Z");

    const result = scoreExamSession(JLPT_N5_FULL_EXAM, session);
    expect(result.estimatedScore).toBe(120);
    expect(result.passedEstimate).toBe(false);
    const li = result.scoringGroupResults.find((g) => g.group === "listening");
    expect(li?.estimatedScore).toBe(0);
    expect(li?.passedEstimate).toBe(false);
  });
});
