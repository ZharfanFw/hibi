import type { ExamPackage, ExamSection, QuizQuestion } from "@/lib/content/schema";
import type { BilingualText } from "@/lib/i18n";
import {
  applyWrongAnswer,
  type ExamAttemptSummary,
  type ProgressSnapshot,
  type WrongAnswerSource,
} from "@/lib/storage";

export type ExamMode = "practice" | "exam";
export type ExamStage = "intro" | "in-section" | "section-review" | "submitted";

export interface PreparedExamSections {
  sections: ExamSection[];
  withoutListening: boolean;
  excludedSectionIds: string[];
}

export interface ExamSessionState {
  packageId: string;
  examType: ExamPackage["examType"];
  mode: ExamMode;
  stage: ExamStage;
  sections: ExamSection[];
  withoutListening: boolean;
  excludedSectionIds: string[];
  lockSectionBackNavigation: boolean;
  sectionIndex: number;
  questionIndex: number;
  answers: Record<string, string>;
  flaggedQuestionIds: string[];
  sectionEndsAtMs: number | null;
  startedAtMs: number | null;
  completedAt: string | null;
}

export interface SectionScoreResult {
  sectionId: string;
  title: BilingualText;
  kind: ExamSection["kind"];
  scoringGroup?: ExamSection["scoringGroup"];
  rawCorrect: number;
  rawTotal: number;
  estimatedScore: number;
  scaleMax: number;
  passingMin: number | null;
  passedEstimate: boolean;
}

export interface ScoringGroupResult {
  group: NonNullable<ExamSection["scoringGroup"]>;
  rawCorrect: number;
  rawTotal: number;
  estimatedScore: number;
  scaleMax: number;
  passingMin: number | null;
  passedEstimate: boolean;
}

export interface MondaiScoreResult {
  sectionId: string;
  mondaiId: string;
  number: number;
  title: BilingualText;
  rawCorrect: number;
  rawTotal: number;
  accuracyPct: number;
}

export interface ExamScoreResult {
  packageId: string;
  examType: ExamPackage["examType"];
  mode: ExamMode;
  withoutListening: boolean;
  excludedSectionIds: string[];
  rawCorrect: number;
  rawTotal: number;
  estimatedScore: number;
  scaleMax: number;
  passingScore: number;
  passedEstimate: boolean;
  sectionResults: SectionScoreResult[];
  scoringGroupResults: ScoringGroupResult[];
  mondaiResults: MondaiScoreResult[];
  wrongQuestionIds: string[];
  isEstimate: true;
  disclaimer: BilingualText;
  completedAt: string;
  summary: ExamAttemptSummary;
}

export const EXAM_SCORE_DISCLAIMER: BilingualText = {
  id: "Skor ini adalah estimasi lokal berbasis bobot sederhana untuk latihan mandiri, bukan skor resmi JLPT/JFT-Basic/SSW.",
  en: "This score is a local weighted estimate for self-practice and is not an official score from JLPT/JFT-Basic/SSW.",
};

export interface ReadingPolicy {
  forceHideRomaji: boolean;
  forceHideFurigana: boolean;
  disableCrossLinks: boolean;
}

export function resolveExamReadingPolicy(
  mode: ExamMode,
  stage: ExamStage,
  section?: ExamSection | null,
  question?: QuizQuestion | null,
): ReadingPolicy {
  const isStrict = mode === "exam" && stage !== "submitted";
  if (!isStrict) {
    return {
      forceHideRomaji: false,
      forceHideFurigana: false,
      disableCrossLinks: false,
    };
  }
  const keepFurigana = Boolean(
    question?.preserveFurigana ?? section?.preserveFurigana ?? false,
  );
  return {
    forceHideRomaji: true,
    forceHideFurigana: !keepFurigana,
    disableCrossLinks: true,
  };
}

export function hasAudioUrl(question: QuizQuestion): boolean {
  return Boolean(question.audio?.url && question.audio.url.trim().length > 0);
}

export function hasTtsScript(question: QuizQuestion): boolean {
  return Boolean(question.ttsScript?.text && question.ttsScript.text.trim().length > 0);
}

export function isListeningPlayable(question: QuizQuestion): boolean {
  return hasAudioUrl(question) || hasTtsScript(question);
}

export function prepareExamSections(
  pkg: ExamPackage,
  mode: ExamMode,
): PreparedExamSections {
  if (mode === "practice") {
    return {
      sections: [...pkg.sections],
      withoutListening: false,
      excludedSectionIds: [],
    };
  }

  const sections: ExamSection[] = [];
  const excludedSectionIds: string[] = [];
  let withoutListening = false;

  for (const section of pkg.sections) {
    if (section.kind === "listening") {
      const playableQuestions = section.questions.filter(isListeningPlayable);
      if (playableQuestions.length === 0) {
        withoutListening = true;
        excludedSectionIds.push(section.id);
        continue;
      }
      if (playableQuestions.length < section.questions.length) {
        withoutListening = true;
      }
      sections.push({ ...section, questions: playableQuestions });
      continue;
    }

    const playableQuestions = section.questions.filter(
      (q) => q.type !== "listening" || isListeningPlayable(q),
    );
    if (playableQuestions.length === 0) {
      withoutListening = true;
      excludedSectionIds.push(section.id);
      continue;
    }
    if (playableQuestions.length < section.questions.length) {
      withoutListening = true;
    }
    sections.push({ ...section, questions: playableQuestions });
  }

  return { sections, withoutListening, excludedSectionIds };
}

export function createExamSession(
  pkg: ExamPackage,
  mode: ExamMode,
): ExamSessionState {
  const prep = prepareExamSections(pkg, mode);
  return {
    packageId: pkg.id,
    examType: pkg.examType,
    mode,
    stage: "intro",
    sections: prep.sections,
    withoutListening: prep.withoutListening,
    excludedSectionIds: prep.excludedSectionIds,
    lockSectionBackNavigation: mode === "exam" && pkg.lockSectionBackNavigation,
    sectionIndex: 0,
    questionIndex: 0,
    answers: {},
    flaggedQuestionIds: [],
    sectionEndsAtMs: null,
    startedAtMs: null,
    completedAt: null,
  };
}

export function startExamSession(
  session: ExamSessionState,
  nowMs: number,
): ExamSessionState {
  if (session.sections.length === 0) {
    return {
      ...session,
      stage: "submitted",
      startedAtMs: nowMs,
      sectionEndsAtMs: null,
      completedAt: new Date(nowMs).toISOString(),
    };
  }
  const firstSection = session.sections[0];
  return {
    ...session,
    stage: "in-section",
    sectionIndex: 0,
    questionIndex: 0,
    startedAtMs: nowMs,
    sectionEndsAtMs:
      session.mode === "exam" ? nowMs + firstSection.timeLimitSec * 1000 : null,
  };
}

export function getActiveSection(
  session: ExamSessionState,
): ExamSection | null {
  return session.sections[session.sectionIndex] ?? null;
}

export function getRemainingSeconds(
  session: ExamSessionState,
  nowMs: number,
): number | null {
  if (session.mode !== "exam" || session.sectionEndsAtMs === null) {
    return null;
  }
  return Math.max(0, Math.ceil((session.sectionEndsAtMs - nowMs) / 1000));
}

export function isSectionExpired(
  session: ExamSessionState,
  nowMs: number,
): boolean {
  if (
    session.mode !== "exam" ||
    session.sectionEndsAtMs === null ||
    session.stage === "intro" ||
    session.stage === "submitted"
  ) {
    return false;
  }
  return nowMs >= session.sectionEndsAtMs;
}

export function selectExamAnswer(
  session: ExamSessionState,
  questionId: string,
  optionId: string,
  nowMs: number,
): ExamSessionState {
  if (session.stage === "intro" || session.stage === "submitted") {
    return session;
  }
  if (isSectionExpired(session, nowMs)) {
    return autoAdvanceIfExpired(session, nowMs);
  }
  const section = getActiveSection(session);
  if (!section || !section.questions.some((q) => q.id === questionId)) {
    return session;
  }
  return {
    ...session,
    answers: {
      ...session.answers,
      [questionId]: optionId,
    },
  };
}

export function toggleFlagQuestion(
  session: ExamSessionState,
  questionId: string,
): ExamSessionState {
  const section = getActiveSection(session);
  if (!section || !section.allowFlag) {
    return session;
  }
  if (!section.questions.some((q) => q.id === questionId)) {
    return session;
  }
  const exists = session.flaggedQuestionIds.includes(questionId);
  return {
    ...session,
    flaggedQuestionIds: exists
      ? session.flaggedQuestionIds.filter((id) => id !== questionId)
      : [...session.flaggedQuestionIds, questionId],
  };
}

export function getFlaggedQuestionIndexes(session: ExamSessionState): number[] {
  const section = getActiveSection(session);
  if (!section || !section.allowFlag) {
    return [];
  }
  const flaggedSet = new Set(session.flaggedQuestionIds);
  const indexes: number[] = [];
  section.questions.forEach((question, index) => {
    if (flaggedSet.has(question.id)) {
      indexes.push(index);
    }
  });
  return indexes;
}

export function goToNextFlaggedQuestion(
  session: ExamSessionState,
): ExamSessionState {
  if (session.stage === "intro" || session.stage === "submitted") {
    return session;
  }
  const flaggedIndexes = getFlaggedQuestionIndexes(session);
  if (flaggedIndexes.length === 0) {
    return session;
  }
  const nextIndex =
    session.stage === "section-review"
      ? flaggedIndexes[0]
      : (flaggedIndexes.find((idx) => idx > session.questionIndex) ??
        flaggedIndexes[0]);
  return goToQuestion(session, nextIndex);
}

export function goToQuestion(
  session: ExamSessionState,
  questionIndex: number,
): ExamSessionState {
  const section = getActiveSection(session);
  if (!section || section.questions.length === 0) {
    return session;
  }
  const clamped = Math.max(0, Math.min(section.questions.length - 1, questionIndex));
  return {
    ...session,
    stage: "in-section",
    questionIndex: clamped,
  };
}

export function openSectionReview(session: ExamSessionState): ExamSessionState {
  if (session.stage === "intro" || session.stage === "submitted") {
    return session;
  }
  return {
    ...session,
    stage: "section-review",
  };
}

export function goToNextSection(
  session: ExamSessionState,
  nowMs: number,
): ExamSessionState {
  if (session.stage === "submitted") {
    return session;
  }
  const nextIndex = session.sectionIndex + 1;
  if (nextIndex >= session.sections.length) {
    return submitExamSession(session, new Date(nowMs).toISOString());
  }
  const nextSection = session.sections[nextIndex];
  return {
    ...session,
    stage: "in-section",
    sectionIndex: nextIndex,
    questionIndex: 0,
    sectionEndsAtMs:
      session.mode === "exam" ? nowMs + nextSection.timeLimitSec * 1000 : null,
  };
}

export function goToPreviousSection(
  session: ExamSessionState,
): ExamSessionState {
  if (
    session.stage === "intro" ||
    session.stage === "submitted" ||
    session.lockSectionBackNavigation
  ) {
    return session;
  }
  if (session.sectionIndex <= 0) {
    return session;
  }
  return {
    ...session,
    stage: "in-section",
    sectionIndex: session.sectionIndex - 1,
    questionIndex: 0,
  };
}

export function goToSection(
  session: ExamSessionState,
  targetSectionIndex: number,
  nowMs: number,
): ExamSessionState {
  if (session.stage === "intro" || session.stage === "submitted") {
    return session;
  }
  if (targetSectionIndex < 0 || targetSectionIndex >= session.sections.length) {
    return session;
  }
  if (targetSectionIndex === session.sectionIndex) {
    return {
      ...session,
      stage: "in-section",
    };
  }
  if (
    session.lockSectionBackNavigation &&
    targetSectionIndex < session.sectionIndex
  ) {
    return session;
  }
  const targetSection = session.sections[targetSectionIndex];
  return {
    ...session,
    stage: "in-section",
    sectionIndex: targetSectionIndex,
    questionIndex: 0,
    sectionEndsAtMs:
      session.mode === "exam" && targetSectionIndex > session.sectionIndex
        ? nowMs + targetSection.timeLimitSec * 1000
        : session.sectionEndsAtMs,
  };
}

export function restoreExamSessionState(
  raw: string | null,
  packageId: string,
  nowMs: number,
): ExamSessionState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as ExamSessionState;
    if (
      !parsed ||
      parsed.packageId !== packageId ||
      !Array.isArray(parsed.sections) ||
      parsed.stage === "submitted" ||
      parsed.stage === "intro"
    ) {
      return null;
    }
    return autoAdvanceIfExpired(parsed, nowMs);
  } catch {
    return null;
  }
}

export interface ReviewFilteredQuestion {
  question: QuizQuestion;
  originalIndex: number;
}

export function filterSectionQuestionsForReview(
  section: ExamSection,
  answers: Readonly<Record<string, string | undefined>>,
  filter: "all" | "wrong",
): ReviewFilteredQuestion[] {
  return section.questions
    .map((question, originalIndex) => ({ question, originalIndex }))
    .filter(({ question }) => {
      if (filter === "all") return true;
      return answers[question.id] !== question.answerOptionId;
    });
}

export function autoAdvanceIfExpired(
  session: ExamSessionState,
  nowMs: number,
): ExamSessionState {
  if (!isSectionExpired(session, nowMs)) {
    return session;
  }
  return goToNextSection(session, nowMs);
}

export function submitExamSession(
  session: ExamSessionState,
  completedAtIso = new Date().toISOString(),
): ExamSessionState {
  return {
    ...session,
    stage: "submitted",
    sectionEndsAtMs: null,
    completedAt: completedAtIso,
  };
}

function createAttemptId(packageId: string, completedAt: string): string {
  return `${packageId}-${completedAt.replace(/[^0-9]/g, "").slice(0, 14)}`;
}

export function scoreExamSession(
  pkg: ExamPackage,
  session: ExamSessionState,
  completedAtIso?: string,
): ExamScoreResult {
  const completedAt =
    completedAtIso ?? session.completedAt ?? new Date().toISOString();
  const sectionCount = Math.max(1, session.sections.length);
  const baseSectionScale = Math.floor(pkg.scaleMax / sectionCount);
  const scaleRemainder = pkg.scaleMax % sectionCount;
  const originalSectionShare = pkg.scaleMax / Math.max(1, pkg.sections.length);

  const hasScoringGroups = session.sections.some((s) => Boolean(s.scoringGroup));
  const hasExplicitScaleMax = session.sections.some(
    (s) => s.scaleMax !== undefined,
  );

  const GROUP_MAX: Record<NonNullable<ExamSection["scoringGroup"]>, number> = {
    "language-knowledge": 120,
    listening: 60,
  };

  let rawCorrect = 0;
  let rawTotal = 0;
  let estimatedTotal = 0;
  let allSectionsPassed = true;
  const wrongQuestionIds: string[] = [];
  const mondaiResults: MondaiScoreResult[] = [];
  const scoringGroupResults: ScoringGroupResult[] = [];

  const sectionRawStats = session.sections.map((section) => {
    let secCorrect = 0;
    const secTotal = section.questions.length;
    const questionById = new Map<string, QuizQuestion>();

    for (const q of section.questions) {
      questionById.set(q.id, q);
      const selected = session.answers[q.id];
      if (selected === q.answerOptionId) {
        secCorrect += 1;
      } else if (selected !== undefined) {
        wrongQuestionIds.push(q.id);
      }
    }

    if (section.mondai) {
      for (const m of section.mondai) {
        let mCorrect = 0;
        let mTotal = 0;
        for (const qId of m.questionIds) {
          const q = questionById.get(qId);
          if (!q) continue;
          mTotal += 1;
          if (session.answers[qId] === q.answerOptionId) {
            mCorrect += 1;
          }
        }
        mondaiResults.push({
          sectionId: section.id,
          mondaiId: m.id,
          number: m.number,
          title: m.title,
          rawCorrect: mCorrect,
          rawTotal: mTotal,
          accuracyPct: mTotal > 0 ? Math.round((mCorrect / mTotal) * 100) : 0,
        });
      }
    }

    rawCorrect += secCorrect;
    rawTotal += secTotal;

    return { section, secCorrect, secTotal };
  });

  let sectionResults: SectionScoreResult[];

  if (hasScoringGroups) {
    const groupTotals = new Map<
      NonNullable<ExamSection["scoringGroup"]>,
      { rawCorrect: number; rawTotal: number }
    >();

    for (const { section, secCorrect, secTotal } of sectionRawStats) {
      if (!section.scoringGroup) continue;
      const existing = groupTotals.get(section.scoringGroup) ?? {
        rawCorrect: 0,
        rawTotal: 0,
      };
      groupTotals.set(section.scoringGroup, {
        rawCorrect: existing.rawCorrect + secCorrect,
        rawTotal: existing.rawTotal + secTotal,
      });
    }

    const activeGroupMaxSum = Array.from(groupTotals.keys()).reduce(
      (sum, g) => sum + GROUP_MAX[g],
      0,
    );
    const scaleFactor =
      activeGroupMaxSum > 0 && activeGroupMaxSum !== pkg.scaleMax
        ? pkg.scaleMax / activeGroupMaxSum
        : 1;

    const groupPassMap = new Map<
      NonNullable<ExamSection["scoringGroup"]>,
      { estimatedScore: number; scaleMax: number; passingMin: number | null; passed: boolean }
    >();

    for (const [group, totals] of groupTotals.entries()) {
      const gScaleMax = Math.round(GROUP_MAX[group] * scaleFactor);
      const ratio = totals.rawTotal > 0 ? totals.rawCorrect / totals.rawTotal : 0;
      const gEstimated = Math.round(ratio * gScaleMax);
      const passingMin =
        pkg.passingSectionMin !== undefined ? pkg.passingSectionMin : null;
      const passed = passingMin === null ? true : gEstimated >= passingMin;
      if (!passed) {
        allSectionsPassed = false;
      }
      groupPassMap.set(group, {
        estimatedScore: gEstimated,
        scaleMax: gScaleMax,
        passingMin,
        passed,
      });
      scoringGroupResults.push({
        group,
        rawCorrect: totals.rawCorrect,
        rawTotal: totals.rawTotal,
        estimatedScore: gEstimated,
        scaleMax: gScaleMax,
        passingMin,
        passedEstimate: passed,
      });
      estimatedTotal += gEstimated;
    }

    sectionResults = sectionRawStats.map(({ section, secCorrect, secTotal }, idx) => {
      if (section.scoringGroup) {
        const gTotals = groupTotals.get(section.scoringGroup)!;
        const gInfo = groupPassMap.get(section.scoringGroup)!;
        const secShare =
          section.scaleMax ??
          (gTotals.rawTotal > 0
            ? Math.round((secTotal / gTotals.rawTotal) * gInfo.scaleMax)
            : 0);
        const secEst =
          gTotals.rawTotal > 0
            ? Math.round((secCorrect / gTotals.rawTotal) * gInfo.scaleMax)
            : 0;
        return {
          sectionId: section.id,
          title: section.title,
          kind: section.kind,
          scoringGroup: section.scoringGroup,
          rawCorrect: secCorrect,
          rawTotal: secTotal,
          estimatedScore: secEst,
          scaleMax: secShare,
          passingMin: gInfo.passingMin,
          passedEstimate: gInfo.passed,
        };
      }

      const scaledMax =
        section.scaleMax ?? baseSectionScale + (idx < scaleRemainder ? 1 : 0);
      const ratio = secTotal > 0 ? secCorrect / secTotal : 0;
      const secEstimated = Math.round(ratio * scaledMax);
      estimatedTotal += secEstimated;
      const passingMin =
        pkg.passingSectionMin !== undefined ? pkg.passingSectionMin : null;
      const secPassed = passingMin === null ? true : secEstimated >= passingMin;
      if (!secPassed) allSectionsPassed = false;
      return {
        sectionId: section.id,
        title: section.title,
        kind: section.kind,
        rawCorrect: secCorrect,
        rawTotal: secTotal,
        estimatedScore: secEstimated,
        scaleMax: scaledMax,
        passingMin,
        passedEstimate: secPassed,
      };
    });
  } else {
    sectionResults = sectionRawStats.map(({ section, secCorrect, secTotal }, idx) => {
      const scaledMax = hasExplicitScaleMax
        ? (section.scaleMax ?? baseSectionScale + (idx < scaleRemainder ? 1 : 0))
        : baseSectionScale + (idx < scaleRemainder ? 1 : 0);
      const ratio = secTotal > 0 ? secCorrect / secTotal : 0;
      const secEstimated = Math.round(ratio * scaledMax);
      estimatedTotal += secEstimated;

      const passingMin =
        pkg.passingSectionMin !== undefined
          ? Math.round(
              pkg.passingSectionMin * (scaledMax / Math.max(1, originalSectionShare)),
            )
          : null;
      const secPassed = passingMin === null ? true : secEstimated >= passingMin;
      if (!secPassed) {
        allSectionsPassed = false;
      }

      return {
        sectionId: section.id,
        title: section.title,
        kind: section.kind,
        rawCorrect: secCorrect,
        rawTotal: secTotal,
        estimatedScore: secEstimated,
        scaleMax: scaledMax,
        passingMin,
        passedEstimate: secPassed,
      };
    });
  }

  const clampedEstimated = Math.min(pkg.scaleMax, estimatedTotal);
  const passedEstimate =
    allSectionsPassed && clampedEstimated >= pkg.passingScore;

  const summary: ExamAttemptSummary = {
    attemptId: createAttemptId(pkg.id, completedAt),
    packageId: pkg.id,
    examType: pkg.examType,
    mode: session.mode,
    withoutListening: session.withoutListening,
    rawCorrect,
    rawTotal,
    estimatedScore: clampedEstimated,
    scaleMax: pkg.scaleMax,
    passedEstimate,
    completedAt,
  };

  return {
    packageId: pkg.id,
    examType: pkg.examType,
    mode: session.mode,
    withoutListening: session.withoutListening,
    excludedSectionIds: session.excludedSectionIds,
    rawCorrect,
    rawTotal,
    estimatedScore: clampedEstimated,
    scaleMax: pkg.scaleMax,
    passingScore: pkg.passingScore,
    passedEstimate,
    sectionResults,
    scoringGroupResults,
    mondaiResults,
    wrongQuestionIds,
    isEstimate: true,
    disclaimer: EXAM_SCORE_DISCLAIMER,
    completedAt,
    summary,
  };
}

export function applyExamAttempt(
  snapshot: ProgressSnapshot,
  summary: ExamAttemptSummary,
  wrongQuestionIds: readonly string[],
  source: WrongAnswerSource,
  timestamp = summary.completedAt,
): ProgressSnapshot {
  let next: ProgressSnapshot = {
    ...snapshot,
    examAttempts: [summary, ...snapshot.examAttempts],
  };
  for (const questionId of wrongQuestionIds) {
    next = applyWrongAnswer(next, questionId, source, timestamp);
  }
  return next;
}
