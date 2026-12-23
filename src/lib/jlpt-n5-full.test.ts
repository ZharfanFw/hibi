import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CONTENT_BUNDLE } from "@/data/bundle";
import { JLPT_N5_FULL_EXAM } from "@/data/exams-jlpt-n5-full";
import { JLPT_N5_MINI_EXAM } from "@/data/exams-jlpt-n5";
import { examPackageSchema } from "@/lib/content/schema";
import { validateExamPackage } from "@/lib/content/validator";
import {
  createExamSession,
  prepareExamSections,
  resolveExamReadingPolicy,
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
    expect(JLPT_N5_FULL_EXAM.tier).toBe("free");
    expect(JLPT_N5_FULL_EXAM.lockSectionBackNavigation).toBe(true);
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

  it("has valid references and section-level preserveFurigana via validateExamPackage", () => {
    const knownIds = new Set<string>([
      ...CONTENT_BUNDLE.kana.map((i) => i.id),
      ...CONTENT_BUNDLE.kanji.map((i) => i.id),
      ...CONTENT_BUNDLE.vocab.map((i) => i.id),
      ...CONTENT_BUNDLE.grammar.map((i) => i.id),
      ...CONTENT_BUNDLE.dokkai.map((i) => i.id),
    ]);

    const { errors } = validateExamPackage(JLPT_N5_FULL_EXAM, knownIds);
    expect(errors).toEqual([]);

    const [vocab, grammar] = JLPT_N5_FULL_EXAM.sections;
    expect(resolveExamReadingPolicy("exam", "in-section", vocab, vocab.questions[0])).toEqual({
      forceHideRomaji: true,
      forceHideFurigana: true,
      disableCrossLinks: true,
    });
    expect(resolveExamReadingPolicy("exam", "in-section", grammar, grammar.questions[0])).toEqual({
      forceHideRomaji: true,
      forceHideFurigana: false,
      disableCrossLinks: true,
    });
    expect(resolveExamReadingPolicy("exam", "submitted", vocab, vocab.questions[0])).toEqual({
      forceHideRomaji: false,
      forceHideFurigana: false,
      disableCrossLinks: false,
    });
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

  it("has all 24 full-exam listening MP3 files present and non-empty on disk", () => {
    const listening = JLPT_N5_FULL_EXAM.sections[2];
    for (const q of listening.questions) {
      expect(q.audio?.url).toBeTruthy();
      const absPath = path.join(process.cwd(), "public", q.audio!.url!.replace(/^\//, ""));
      expect(fs.existsSync(absPath), `Missing MP3: ${absPath}`).toBe(true);
      expect(fs.statSync(absPath).size).toBeGreaterThan(0);
    }
  });
});

describe("exam-jlpt-n5-mini listening audio & integrity", () => {
  it("keeps tier free and has 4-6 listening questions with valid MP3, ttsScript, bilingual transcript, and refIds", () => {
    const parsed = examPackageSchema.safeParse(JLPT_N5_MINI_EXAM);
    expect(parsed.success).toBe(true);
    expect(JLPT_N5_MINI_EXAM.tier).toBe("free");

    const knownIds = new Set<string>([
      ...CONTENT_BUNDLE.kana.map((i) => i.id),
      ...CONTENT_BUNDLE.kanji.map((i) => i.id),
      ...CONTENT_BUNDLE.vocab.map((i) => i.id),
      ...CONTENT_BUNDLE.grammar.map((i) => i.id),
      ...CONTENT_BUNDLE.dokkai.map((i) => i.id),
    ]);

    const listening = JLPT_N5_MINI_EXAM.sections.find((s) => s.kind === "listening");
    expect(listening).toBeDefined();
    expect(listening!.questions.length).toBeGreaterThanOrEqual(4);
    expect(listening!.questions.length).toBeLessThanOrEqual(6);

    const availableAudioPaths = new Set<string>();
    for (const q of listening!.questions) {
      expect(q.audio?.url).toBeTruthy();
      const absPath = path.join(process.cwd(), "public", q.audio!.url!.replace(/^\//, ""));
      expect(fs.existsSync(absPath), `Missing MP3: ${absPath}`).toBe(true);
      expect(fs.statSync(absPath).size).toBeGreaterThan(0);
      availableAudioPaths.add(q.audio!.url!);

      expect(q.ttsScript?.text.trim().length).toBeGreaterThan(0);
      expect(q.audio?.transcript?.id.trim().length).toBeGreaterThan(0);
      expect(q.audio?.transcript?.en?.trim().length).toBeGreaterThan(0);
      expect(q.explanation.id.trim().length).toBeGreaterThan(0);
      expect(q.explanation.en?.trim().length).toBeGreaterThan(0);
      expect(q.refIds?.length).toBeGreaterThan(0);
    }

    const { errors } = validateExamPackage(
      JLPT_N5_MINI_EXAM,
      knownIds,
      `examPackages[${JLPT_N5_MINI_EXAM.id}]`,
      availableAudioPaths,
    );
    expect(errors).toEqual([]);
  });

  it("keeps listening section in exam mode and scores all 3 sections cleanly", () => {
    const prep = prepareExamSections(JLPT_N5_MINI_EXAM, "exam");
    expect(prep.withoutListening).toBe(false);
    expect(prep.sections).toHaveLength(3);

    let session = startExamSession(createExamSession(JLPT_N5_MINI_EXAM, "exam"), 1000);
    for (let sIdx = 0; sIdx < session.sections.length; sIdx += 1) {
      const sec = session.sections[sIdx];
      session = { ...session, sectionIndex: sIdx };
      for (const q of sec.questions) {
        session = selectExamAnswer(session, q.id, q.answerOptionId, 1000);
      }
    }
    session = submitExamSession(session, "2026-12-23T07:30:00.000Z");

    const result = scoreExamSession(JLPT_N5_MINI_EXAM, session);
    expect(result.estimatedScore).toBe(180);
    expect(result.passedEstimate).toBe(true);
    expect(result.withoutListening).toBe(false);
  });
});
