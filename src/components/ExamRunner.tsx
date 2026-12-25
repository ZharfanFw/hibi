"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  Flag,
  Lock,
  RotateCcw,
  VolumeX,
  XCircle,
} from "lucide-react";
import type { CrossLinkMap } from "@/lib/content/cross-link";
import type { ExamPackage, QuizQuestion } from "@/lib/content/schema";
import {
  autoAdvanceIfExpired,
  createExamSession,
  filterSectionQuestionsForReview,
  getActiveSection,
  getFlaggedQuestionIndexes,
  getRemainingSeconds,
  goToNextFlaggedQuestion,
  goToNextSection,
  goToPreviousSection,
  goToQuestion,
  goToSection,
  hasAudioUrl,
  resolveExamReadingPolicy,
  openSectionReview,
  prepareExamSections,
  restoreExamSessionState,
  scoreExamSession,
  selectExamAnswer,
  startExamSession,
  submitExamSession,
  toggleFlagQuestion,
  type ExamMode,
  type ExamScoreResult,
  type ExamSessionState,
} from "@/lib/exam-engine";
import { resolveBilingual, type Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { resolveExamFocusMode } from "@/lib/navigation";
import { AnnotatedText } from "./AnnotatedText";
import { ExamAudioPlayer } from "./ExamAudioPlayer";
import { ExamStimulusCard } from "./ExamStimulusCard";
import { StarOrderWidget } from "./StarOrderWidget";
import { useAppPreferences } from "./AppPreferencesProvider";
import { BilingualCopy } from "./BilingualCopy";
import { ExamAttemptHistory } from "./ExamAttemptHistory";
import {
  useWorkspaceBreadcrumbLabel,
  useWorkspaceFocusMode,
} from "./WorkspaceShellContext";

interface ExamRunnerProps {
  examPackage: ExamPackage;
  locale: Locale;
  crossLinks: CrossLinkMap;
}

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function sessionStorageKey(packageId: string): string {
  return `hibi.exam-session.v1.${packageId}`;
}

function loadSavedSession(packageId: string, nowMs: number): ExamSessionState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(sessionStorageKey(packageId));
    return restoreExamSessionState(raw, packageId, nowMs);
  } catch {
    return null;
  }
}

function saveSession(packageId: string, session: ExamSessionState | null) {
  if (typeof window === "undefined") return;
  try {
    const key = sessionStorageKey(packageId);
    if (!session || session.stage === "intro" || session.stage === "submitted") {
      window.sessionStorage.removeItem(key);
    } else {
      window.sessionStorage.setItem(key, JSON.stringify(session));
    }
  } catch {
    // Ignore storage quota errors in ephemeral session state
  }
}

export function ExamRunner({ examPackage, locale, crossLinks }: ExamRunnerProps) {
  const messages = getMessages(locale).exams;
  const { status: prefsStatus, preferences, toggleRomaji, recordExamAttempt } =
    useAppPreferences();

  const [selectedMode, setSelectedMode] = useState<ExamMode>("practice");
  const [session, setSession] = useState<ExamSessionState>(() =>
    createExamSession(examPackage, "practice"),
  );
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [revealedTranscripts, setRevealedTranscripts] = useState<
    Record<string, boolean>
  >({});
  const [saveState, setSaveState] = useState<"idle" | "saved" | "error">("idle");
  const savedAttemptIdRef = useRef<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<"all" | "wrong">("all");

  const examPreviewPrep = useMemo(
    () => prepareExamSections(examPackage, "exam"),
    [examPackage],
  );

  // Restore in-progress session (including timestamp-based endsAt) after refresh
  useEffect(() => {
    const currentNow = Date.now();
    const restored = loadSavedSession(examPackage.id, currentNow);
    if (restored) {
      setSession(restored);
      setSelectedMode(restored.mode);
      setNowMs(currentNow);
    }
    setHydrated(true);
  }, [examPackage.id]);

  // Persist active session state to sessionStorage
  useEffect(() => {
    if (!hydrated) return;
    saveSession(examPackage.id, session);
  }, [examPackage.id, hydrated, session]);

  // Timer tick in Exam Mode using absolute endsAt timestamp
  useEffect(() => {
    if (
      session.mode !== "exam" ||
      (session.stage !== "in-section" && session.stage !== "section-review")
    ) {
      return;
    }

    const tick = () => {
      const currentNow = Date.now();
      setNowMs(currentNow);
      setSession((prev) => autoAdvanceIfExpired(prev, currentNow));
    };

    tick();
    const timer = window.setInterval(tick, 1000);
    const onVisibility = () => {
      if (document.visibilityState === "visible") tick();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [session.mode, session.stage]);

  const result: ExamScoreResult | null = useMemo(() => {
    if (session.stage !== "submitted") return null;
    return scoreExamSession(examPackage, session);
  }, [examPackage, session]);

  // Record finished attempt and wrong answers once prefs are ready
  useEffect(() => {
    if (!result || prefsStatus !== "ready") return;
    if (savedAttemptIdRef.current === result.summary.attemptId) return;
    savedAttemptIdRef.current = result.summary.attemptId;
    const ok = recordExamAttempt(
      result.summary,
      result.wrongQuestionIds,
      examPackage.examType,
    );
    setSaveState(ok ? "saved" : "error");
  }, [examPackage.examType, prefsStatus, recordExamAttempt, result]);

  const activeSection = getActiveSection(session);
  const activeQuestion: QuizQuestion | null =
    activeSection?.questions[session.questionIndex] ?? null;
  const remainingSec = getRemainingSeconds(session, nowMs);
  const examFocusMode = resolveExamFocusMode(
    activeSection && activeQuestion ? session.stage : "intro",
    hydrated,
  );
  useWorkspaceFocusMode(examFocusMode);
  const examBreadcrumbLabel = useMemo(
    () => resolveBilingual(examPackage.title, locale).text,
    [examPackage.title, locale],
  );
  useWorkspaceBreadcrumbLabel(examBreadcrumbLabel);

  const handleStart = useCallback(
    (mode: ExamMode) => {
      const startNow = Date.now();
      savedAttemptIdRef.current = null;
      setSaveState("idle");
      setReviewFilter("all");
      setRevealedTranscripts({});
      setSelectedMode(mode);
      setNowMs(startNow);
      setSession(startExamSession(createExamSession(examPackage, mode), startNow));
    },
    [examPackage],
  );

  const handleSelectOption = useCallback(
    (questionId: string, optionId: string) => {
      const currentNow = Date.now();
      setNowMs(currentNow);
      setSession((prev) => selectExamAnswer(prev, questionId, optionId, currentNow));
    },
    [],
  );

  // Keyboard shortcuts 1–4 for current question options
  useEffect(() => {
    if (session.stage !== "in-section" || !activeQuestion) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      const keyNum = Number.parseInt(event.key, 10);
      if (Number.isNaN(keyNum) || keyNum < 1 || keyNum > 4) return;
      const option = activeQuestion.options[keyNum - 1];
      if (!option) return;
      event.preventDefault();
      handleSelectOption(activeQuestion.id, option.id);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeQuestion, handleSelectOption, session.stage]);

  // Wait for sessionStorage hydration before showing intro to prevent flicker
  if (!hydrated) {
    return (
      <section
        aria-busy="true"
        aria-label={messages.restoringSession}
        className="space-y-4 rounded-xl border border-border bg-surface p-6 sm:p-8"
      >
        <div className="h-6 w-48 rounded bg-elevated" />
        <div className="h-24 w-full rounded-lg bg-elevated" />
        <div className="h-12 w-40 rounded-lg bg-elevated" />
      </section>
    );
  }

  // --- INTRO SCREEN ---
  if (session.stage === "intro") {
    const totalQuestions = examPackage.sections.reduce(
      (sum, s) => sum + s.questions.length,
      0,
    );

    return (
      <div className="space-y-8">
        <div className="space-y-3">
          <Link
            href={`/${locale}/exams`}
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-ink-secondary transition-colors hover:text-accent"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {messages.backToHub}
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent uppercase">
              {examPackage.examType}
            </span>
            {examPreviewPrep.withoutListening ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-warning/35 bg-warning-soft px-2.5 py-0.5 text-xs font-semibold text-warning">
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                {messages.withoutListeningBadge}
              </span>
            ) : null}
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-ink">
            <BilingualCopy content={examPackage.title} locale={locale} />
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary sm:text-base">
            <BilingualCopy content={examPackage.description} locale={locale} />
          </p>

          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-ink-muted">
            <span>
              {examPackage.sections.length} {messages.sectionsLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {totalQuestions} {messages.questionsLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {messages.scaleLabel}: 0–{examPackage.scaleMax}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {messages.passingLabel}: ≥{examPackage.passingScore}
            </span>
          </p>
        </div>

        {/* Mode selection */}
        <section className="grid gap-4 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setSelectedMode("practice")}
            aria-pressed={selectedMode === "practice"}
            className={`flex flex-col items-start gap-2 rounded-xl border p-5 text-left transition-colors ${
              selectedMode === "practice"
                ? "border-accent bg-accent-soft/50"
                : "border-border bg-surface hover:border-border-strong"
            }`}
          >
            <span className="text-base font-semibold text-ink">
              {messages.modePractice}
            </span>
            <span className="text-sm leading-relaxed text-ink-secondary">
              {messages.modePracticeDesc}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedMode("exam")}
            aria-pressed={selectedMode === "exam"}
            className={`flex flex-col items-start gap-2 rounded-xl border p-5 text-left transition-colors ${
              selectedMode === "exam"
                ? "border-accent bg-accent-soft/50"
                : "border-border bg-surface hover:border-border-strong"
            }`}
          >
            <span className="text-base font-semibold text-ink">
              {messages.modeExam}
            </span>
            <span className="text-sm leading-relaxed text-ink-secondary">
              {messages.modeExamDesc}
            </span>
          </button>
        </section>

        {/* Contextual notices */}
        <div className="space-y-3">
          {examPreviewPrep.withoutListening ? (
            <div className="flex items-start gap-3 rounded-lg border border-warning/35 bg-warning-soft/50 p-4 text-sm">
              <VolumeX
                className="mt-0.5 h-4 w-4 shrink-0 text-warning"
                aria-hidden="true"
              />
              <p className="leading-relaxed text-ink">
                {messages.withoutListeningNotice}
              </p>
            </div>
          ) : null}

          {selectedMode === "exam" && examPackage.lockSectionBackNavigation ? (
            <div className="flex items-start gap-3 rounded-lg border border-border-strong bg-elevated/70 p-4 text-sm">
              <Lock
                className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                aria-hidden="true"
              />
              <p className="leading-relaxed text-ink-secondary">
                {messages.lockedBackNavNotice}
              </p>
            </div>
          ) : null}

          {selectedMode === "exam" ? (
            <div className="flex items-start gap-3 rounded-xl border border-border-strong bg-elevated/60 p-4 text-sm">
              <Lock
                className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                aria-hidden="true"
              />
              <div className="space-y-0.5">
                <p className="font-semibold text-ink">
                  {locale === "id"
                    ? "Mode ujian ketat aktif"
                    : "Strict exam mode enabled"}
                </p>
                <p className="text-xs leading-relaxed text-ink-secondary">
                  {locale === "id"
                    ? "Romaji, furigana non-resmi, dan popover klik-kata otomatis dikunci OFF selama ujian berlangsung, lalu aktif kembali di halaman review."
                    : "Romaji, non-official furigana, and word popovers are locked OFF during the exam and re-enabled in post-submit review."}
                </p>
              </div>
            </div>
          ) : null}
        </div>

        {/* Section outline */}
        <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
          <ul className="divide-y divide-border/70">
            {examPackage.sections.map((sec, idx) => {
              const excludedInExam =
                selectedMode === "exam" &&
                examPreviewPrep.excludedSectionIds.includes(sec.id);
              return (
                <li
                  key={sec.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center gap-3">
                    <span className="tabular-nums inline-flex h-7 w-7 items-center justify-center rounded-md bg-elevated/70 text-xs font-semibold text-ink-secondary">
                      {idx + 1}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        <BilingualCopy content={sec.title} locale={locale} />
                      </p>
                      <p className="text-xs text-ink-muted">
                        {sec.questions.length} {messages.questionsLabel} ·{" "}
                        {Math.round(sec.timeLimitSec / 60)} min
                      </p>
                    </div>
                  </div>
                  {excludedInExam ? (
                    <span className="rounded-full border border-warning/35 bg-warning-soft px-2.5 py-0.5 text-xs font-medium text-warning">
                      {messages.withoutListeningBadge}
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </section>

        <div>
          <button
            type="button"
            onClick={() => handleStart(selectedMode)}
            className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-accent px-6 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
          >
            {messages.startButton}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <ExamAttemptHistory locale={locale} packageIdFilter={examPackage.id} />
      </div>
    );
  }

  // --- RESULTS SCREEN ---
  if (session.stage === "submitted" && result) {
    return (
      <div className="space-y-8">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent">
              {result.mode === "exam"
                ? messages.historyModeExam
                : messages.historyModePractice}
            </span>
            {result.withoutListening ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-warning/35 bg-warning-soft px-2.5 py-0.5 text-xs font-semibold text-warning">
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                {messages.withoutListeningBadge}
              </span>
            ) : null}
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-ink">
            {messages.resultTitle}
          </h1>
          <p className="text-sm text-ink-secondary">
            <BilingualCopy content={examPackage.title} locale={locale} />
          </p>
        </div>

        {/* Score summary card */}
        <section className="rounded-xl border border-border bg-surface p-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg bg-elevated/45 p-4">
              <p className="text-xs font-medium text-ink-muted">
                {messages.rawScoreLabel}
              </p>
              <p className="tabular-nums mt-1 text-3xl font-bold text-ink">
                {result.rawCorrect}/{result.rawTotal}
              </p>
            </div>
            <div className="rounded-lg bg-elevated/45 p-4">
              <p className="text-xs font-medium text-ink-muted">
                {messages.estimatedScoreLabel}
              </p>
              <p className="tabular-nums mt-1 text-3xl font-bold text-ink">
                {result.estimatedScore}
                <span className="text-base font-medium text-ink-muted">
                  /{result.scaleMax}
                </span>
              </p>
            </div>
            <div className="rounded-lg bg-elevated/45 p-4">
              <p className="text-xs font-medium text-ink-muted">
                {messages.passingThresholdLabel}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <span className="tabular-nums text-2xl font-bold text-ink">
                  ≥{result.passingScore}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                    result.passedEstimate
                      ? "border-success/35 bg-success-soft text-success"
                      : "border-warning/35 bg-warning-soft text-warning"
                  }`}
                >
                  {result.passedEstimate ? (
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {result.passedEstimate
                    ? messages.resultPassed
                    : messages.resultNotPassed}
                </span>
              </div>
            </div>
          </div>

          {/* Explicit disclaimer */}
          <div
            role="note"
            className="mt-5 flex items-start gap-3 rounded-lg bg-warning-soft/50 p-4 text-sm"
          >
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-warning"
              aria-hidden="true"
            />
            <div>
              <p className="text-xs font-semibold text-warning">
                {messages.disclaimerLabel}
              </p>
              <p className="mt-0.5 leading-relaxed text-ink">
                {resolveBilingual(result.disclaimer, locale).text}
              </p>
            </div>
          </div>

          {/* Save status */}
          {saveState === "saved" ? (
            <p className="mt-3 text-xs font-medium text-success">
              {messages.savedHistoryNotice}
            </p>
          ) : saveState === "error" ? (
            <p className="mt-3 text-xs font-medium text-danger">
              {messages.saveHistoryError}
            </p>
          ) : null}
        </section>

        {/* Per-section breakdown */}
        <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
          <h2 className="text-base font-semibold tracking-tight text-ink">
            {messages.sectionBreakdownTitle}
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {result.sectionResults.map((sec) => (
              <div
                key={sec.sectionId}
                className="flex items-center justify-between gap-3 rounded-lg bg-elevated/45 p-4"
              >
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-ink">
                    <BilingualCopy content={sec.title} locale={locale} />
                  </p>
                  <p className="tabular-nums text-xs text-ink-secondary">
                    {messages.rawScoreLabel}: {sec.rawCorrect}/{sec.rawTotal}
                    {sec.passingMin !== null
                      ? ` · min ≥${sec.passingMin}`
                      : ""}
                  </p>
                </div>
                <div className="text-right">
                  <p className="tabular-nums text-lg font-bold text-ink">
                    {sec.estimatedScore}/{sec.scaleMax}
                  </p>
                  <span
                    className={`text-xs font-semibold ${
                      sec.passedEstimate ? "text-success" : "text-warning"
                    }`}
                  >
                    {sec.passedEstimate
                      ? messages.resultPassed
                      : messages.resultNotPassed}
                  </span>
                </div>
              </div>
            ))}
          </div>
          {result.scoringGroupResults.length > 0 ? (
            <div className="mt-4 grid gap-2.5 border-t border-border pt-4 sm:grid-cols-2">
              {result.scoringGroupResults.map((grp) => (
                <div
                  key={grp.group}
                  className="flex items-center justify-between rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-semibold text-ink">
                      {grp.group === "language-knowledge"
                        ? locale === "id"
                          ? "Pengetahuan Bahasa (Vocab + Grammar/Reading)"
                          : "Language Knowledge (Vocab + Grammar/Reading)"
                        : locale === "id"
                          ? "Listening (Choukai)"
                          : "Listening (Choukai)"}
                    </p>
                    <p className="tabular-nums text-ink-secondary">
                      {grp.rawCorrect}/{grp.rawTotal}
                      {grp.passingMin !== null ? ` · min ≥${grp.passingMin}` : ""}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="tabular-nums text-sm font-bold text-ink">
                      {grp.estimatedScore}/{grp.scaleMax}
                    </p>
                    <span
                      className={`font-semibold ${
                        grp.passedEstimate ? "text-success" : "text-warning"
                      }`}
                    >
                      {grp.passedEstimate
                        ? messages.resultPassed
                        : messages.resultNotPassed}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </section>

        {/* Per-Mondai breakdown */}
        {result.mondaiResults.length > 0 ? (
          <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
            <h2 className="text-base font-semibold tracking-tight text-ink">
              {locale === "id"
                ? "Akurasi per Mondai"
                : "Accuracy by Mondai"}
            </h2>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {result.mondaiResults.map((m) => (
                <div
                  key={m.mondaiId}
                  className="flex items-center justify-between gap-2 rounded-lg bg-elevated/45 px-3.5 py-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink">
                      <BilingualCopy content={m.title} locale={locale} />
                    </p>
                    <p className="tabular-nums text-ink-secondary">
                      {m.rawCorrect}/{m.rawTotal}
                    </p>
                  </div>
                  <span className="tabular-nums shrink-0 rounded-md bg-surface px-2 py-1 text-xs font-bold text-ink">
                    {m.accuracyPct}%
                  </span>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {/* Actions */}
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => handleStart("practice")}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:bg-elevated"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {messages.retryPractice}
          </button>
          <button
            type="button"
            onClick={() => handleStart("exam")}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-accent px-4 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {messages.retryExam}
          </button>
          <Link
            href={`/${locale}/wrong-answers`}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-accent/40 bg-accent-soft px-4 text-sm font-semibold text-accent transition-colors hover:bg-accent/15"
          >
            {messages.openWrongBank}
            {result.wrongQuestionIds.length > 0 ? (
              <span className="tabular-nums rounded bg-surface px-1.5 py-0.5 text-xs">
                {result.wrongQuestionIds.length}
              </span>
            ) : null}
          </Link>
          <Link
            href={`/${locale}/exams`}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-canvas px-4 text-sm font-medium text-ink-secondary transition-colors hover:bg-elevated hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {messages.backToHub}
          </Link>
        </div>

        {/* Full explanation review */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold tracking-tight text-ink">
              {messages.reviewAllTitle}
            </h2>
            <div
              role="group"
              aria-label={messages.reviewAllTitle}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface p-1"
            >
              <button
                type="button"
                aria-pressed={reviewFilter === "all"}
                onClick={() => setReviewFilter("all")}
                className={`inline-flex min-h-9 items-center rounded-lg px-3 text-xs font-semibold transition-colors ${
                  reviewFilter === "all"
                    ? "bg-accent text-accent-ink"
                    : "text-ink-secondary hover:bg-elevated hover:text-ink"
                }`}
              >
                {messages.filterReviewAll}
              </button>
              <button
                type="button"
                aria-pressed={reviewFilter === "wrong"}
                onClick={() => setReviewFilter("wrong")}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors ${
                  reviewFilter === "wrong"
                    ? "bg-danger text-danger-ink"
                    : "text-ink-secondary hover:bg-elevated hover:text-ink"
                }`}
              >
                <span>{messages.filterReviewWrong}</span>
                <span className="tabular-nums rounded bg-black/10 px-1.5 py-0.5 text-[11px]">
                  {result.wrongQuestionIds.length}
                </span>
              </button>
            </div>
          </div>
          {session.sections.map((sec) => {
            const filteredQuestions = filterSectionQuestionsForReview(
              sec,
              session.answers,
              reviewFilter,
            );
            return (
              <div key={sec.id} className="space-y-3">
                <h3 className="text-sm font-medium text-ink-muted">
                  <BilingualCopy content={sec.title} locale={locale} />
                </h3>
                {filteredQuestions.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-border bg-surface px-4 py-3 text-xs text-ink-muted">
                    {messages.filterReviewWrongEmpty}
                  </p>
                ) : (
                  filteredQuestions.map(({ question: q, originalIndex: qIdx }) => {
                    const pickedId = session.answers[q.id];
                    const isCorrect = pickedId === q.answerOptionId;
                    const pickedOpt = q.options.find((o) => o.id === pickedId);
                    const correctOpt = q.options.find((o) => o.id === q.answerOptionId);

                    return (
                      <article
                        key={q.id}
                        className={`rounded-lg border p-4 text-sm ${
                          isCorrect
                            ? "border-success/30 bg-success-soft/40"
                            : "border-danger/30 bg-danger-soft/40"
                        }`}
                      >
                        <p className="font-semibold text-ink">
                          {qIdx + 1}. <BilingualCopy content={q.prompt} locale={locale} />
                        </p>
                        {q.segments && q.segments.length > 0 ? (
                          <div className="mt-2 rounded-md bg-surface/80 p-3">
                            <AnnotatedText
                              segments={q.segments}
                              locale={locale}
                              crossLinks={crossLinks}
                              underlineText={q.underlineText}
                              textClassName="jp-text text-base font-medium text-ink"
                              romajiClassName="mt-1 text-xs text-ink-secondary"
                            />
                          </div>
                        ) : null}
                        <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-xs">
                          <span className="text-ink-secondary">
                            {messages.yourAnswerLabel}:{" "}
                            <strong className={isCorrect ? "text-success" : "text-danger"}>
                              {pickedOpt ? (
                                <BilingualCopy content={pickedOpt.label} locale={locale} />
                              ) : (
                                messages.noAnswerLabel
                              )}
                            </strong>
                          </span>
                          {!isCorrect && correctOpt ? (
                            <span className="text-ink-secondary">
                              {messages.correctAnswerLabel}:{" "}
                              <strong className="text-success">
                                <BilingualCopy content={correctOpt.label} locale={locale} />
                              </strong>
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-2 leading-relaxed text-ink">
                          <span className="font-semibold">{messages.explanationLabel}: </span>
                          <BilingualCopy content={q.explanation} locale={locale} />
                        </p>
                      </article>
                    );
                  })
                )}
              </div>
            );
          })}
        </section>
      </div>
    );
  }

  if (!activeSection || !activeQuestion) {
    return null;
  }

  const isLastSection = session.sectionIndex >= session.sections.length - 1;
  const readingPolicy = resolveExamReadingPolicy(
    session.mode,
    session.stage,
    activeSection,
    activeQuestion,
  );
  const selectedOptionId = session.answers[activeQuestion.id];
  const isAnswered = selectedOptionId !== undefined;
  const isCorrect = selectedOptionId === activeQuestion.answerOptionId;
  const isFlagged = session.flaggedQuestionIds.includes(activeQuestion.id);
  const activeMondai = activeQuestion.mondaiId
    ? activeSection.mondai?.find((m) => m.id === activeQuestion.mondaiId)
    : undefined;
  const activeStimulus = activeQuestion.stimulusId
    ? activeSection.stimuli?.find((st) => st.id === activeQuestion.stimulusId)
    : undefined;
  const needsTranscriptFallback =
    (activeSection.kind === "listening" || activeQuestion.type === "listening") &&
    !hasAudioUrl(activeQuestion) &&
    Boolean(activeQuestion.audio?.transcript);
  const transcriptShown = Boolean(revealedTranscripts[activeQuestion.id]);
  const answeredInSection = activeSection.questions.filter(
    (q) => session.answers[q.id] !== undefined,
  ).length;
  const flaggedIndexesInSection = getFlaggedQuestionIndexes(session);

  return (
    <div className="space-y-4">
      {/* Top runner bar */}
      <header className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-border bg-surface px-4 py-3">
        <div className="min-w-0 space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="truncate text-sm font-bold tracking-tight text-ink">
              <BilingualCopy content={examPackage.title} locale={locale} />
            </h1>
            <span className="rounded-md bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent">
              {session.mode === "exam"
                ? messages.historyModeExam
                : messages.historyModePractice}
            </span>
            {session.withoutListening ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-warning/35 bg-warning-soft px-2 py-0.5 text-[11px] font-semibold text-warning">
                <VolumeX className="h-3 w-3" aria-hidden="true" />
                {messages.withoutListeningBadge}
              </span>
            ) : null}
          </div>
          <p className="text-xs font-medium text-ink-secondary">
            <BilingualCopy content={activeSection.title} locale={locale} />
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {session.mode === "exam" && remainingSec !== null ? (
            <div
              role="timer"
              aria-label={messages.timerLabel}
              className={`tabular-nums inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-bold ${
                remainingSec <= 60
                  ? "border-danger/45 bg-danger-soft text-danger"
                  : "border-border-strong bg-elevated text-ink"
              }`}
            >
              <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
              {formatClock(remainingSec)}
            </div>
          ) : null}
        </div>
      </header>

      {/* Section tabs */}
      <nav
        aria-label={messages.sectionsLabel}
        className="flex flex-wrap items-center gap-2"
      >
        {session.sections.map((sec, idx) => {
          const isCurrent = idx === session.sectionIndex;
          const isPastLocked =
            session.lockSectionBackNavigation && idx < session.sectionIndex;
          const secAnswered = sec.questions.filter(
            (q) => session.answers[q.id] !== undefined,
          ).length;
          return (
            <button
              key={sec.id}
              type="button"
              disabled={isPastLocked}
              aria-current={isCurrent ? "step" : undefined}
              onClick={() => {
                const now = Date.now();
                setNowMs(now);
                setSession((prev) => goToSection(prev, idx, now));
              }}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors lg:min-h-9 ${
                isCurrent
                  ? "border-accent bg-accent-soft text-accent"
                  : isPastLocked
                    ? "cursor-not-allowed border-border bg-elevated/60 text-ink-muted"
                    : "border-border bg-surface text-ink-secondary hover:border-border-strong hover:bg-elevated hover:text-ink"
              }`}
            >
              {isPastLocked ? (
                <Lock className="h-3 w-3" aria-hidden="true" />
              ) : null}
              <span>
                {idx + 1}. <BilingualCopy content={sec.title} locale={locale} />
              </span>
              <span className="tabular-nums rounded bg-canvas/80 px-1.5 py-0.5 text-[11px] font-medium text-ink-muted">
                {secAnswered}/{sec.questions.length}
              </span>
            </button>
          );
        })}
      </nav>

      {/* SECTION REVIEW STAGE */}
      {session.stage === "section-review" ? (
        <section className="space-y-5 rounded-xl border border-border bg-surface p-6">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-ink">
              {messages.sectionReviewTitle}
            </h2>
            <p className="text-sm text-ink-secondary">
              {messages.sectionReviewSubtitle}
            </p>
            <p className="tabular-nums text-xs font-semibold text-ink-muted">
              {messages.answeredCount}: {answeredInSection}/
              {activeSection.questions.length}
              {activeSection.allowFlag && flaggedIndexesInSection.length > 0
                ? ` · ${messages.flaggedCount}: ${flaggedIndexesInSection.length}`
                : ""}
            </p>
            {activeSection.allowFlag && flaggedIndexesInSection.length > 0 ? (
              <button
                type="button"
                onClick={() =>
                  setSession((prev) => goToNextFlaggedQuestion(prev))
                }
                className="mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-warning/45 bg-warning-soft px-3.5 text-xs font-semibold text-warning hover:bg-warning-soft/80"
              >
                <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                {messages.jumpToFlagged} ({flaggedIndexesInSection.length})
              </button>
            ) : null}
          </div>

          <div className="grid grid-cols-5 gap-2 sm:grid-cols-8">
            {activeSection.questions.map((q, idx) => {
              const answered = session.answers[q.id] !== undefined;
              const flagged = session.flaggedQuestionIds.includes(q.id);
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setSession((prev) => goToQuestion(prev, idx))}
                  className={`tabular-nums relative inline-flex min-h-11 items-center justify-center rounded-lg border text-sm font-semibold transition-colors ${
                    answered
                      ? "border-accent/40 bg-accent-soft text-accent"
                      : "border-border-strong bg-canvas text-ink-secondary hover:bg-elevated"
                  }`}
                >
                  {idx + 1}
                  {flagged ? (
                    <Flag
                      className="absolute top-1 right-1 h-3 w-3 text-warning"
                      aria-hidden="true"
                    />
                  ) : null}
                </button>
              );
            })}
          </div>

          {session.lockSectionBackNavigation && !isLastSection ? (
            <div className="flex items-start gap-2 rounded-xl border border-warning/35 bg-warning-soft/50 p-3.5 text-xs text-ink">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" aria-hidden="true" />
              <p>{messages.lockWarningOnAdvance}</p>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() =>
                setSession((prev) => goToQuestion(prev, prev.questionIndex))
              }
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-strong bg-canvas px-4 text-sm font-semibold text-ink hover:bg-elevated"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {messages.backToQuestions}
            </button>

            <button
              type="button"
              onClick={() => {
                const now = Date.now();
                setNowMs(now);
                setSession((prev) => goToNextSection(prev, now));
              }}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-accent px-5 text-sm font-semibold text-accent-ink hover:bg-accent-hover"
            >
              {isLastSection ? messages.submitExam : messages.nextSection}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      ) : (
        /* QUESTION STAGE */
        <section className="space-y-3.5 rounded-xl border border-border bg-surface p-4 sm:p-5">
          {/* Question number jumper */}
          <div
            aria-label={messages.questionJumperLabel}
            className="flex flex-wrap items-center gap-1.5"
          >
            {activeSection.questions.map((q, idx) => {
              const isCurrentQ = idx === session.questionIndex;
              const isAnsweredQ = session.answers[q.id] !== undefined;
              const isFlaggedQ = session.flaggedQuestionIds.includes(q.id);
              return (
                <button
                  key={q.id}
                  type="button"
                  aria-current={isCurrentQ ? "true" : undefined}
                  onClick={() => setSession((prev) => goToQuestion(prev, idx))}
                  className={`tabular-nums relative inline-flex h-11 min-w-11 items-center justify-center rounded-lg border px-2 text-xs font-semibold transition-colors lg:h-8 lg:min-w-8 ${
                    isCurrentQ
                      ? "border-accent bg-accent text-accent-ink"
                      : isAnsweredQ
                        ? "border-accent/40 bg-accent-soft text-accent"
                        : "border-border bg-canvas text-ink-secondary hover:bg-elevated"
                  }`}
                >
                  {idx + 1}
                  {isFlaggedQ ? (
                    <span
                      aria-hidden="true"
                      className="absolute top-0.5 right-0.5 h-1.5 w-1.5 rounded-full bg-warning"
                    />
                  ) : null}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
            <p className="tabular-nums text-xs font-medium text-ink-muted">
              {messages.questionProgress} {session.questionIndex + 1} /{" "}
              {activeSection.questions.length}
            </p>
            <div className="flex items-center gap-2">
              <p className="hidden text-xs text-ink-muted sm:block">
                {messages.keyboardHint}
              </p>
              {activeSection.allowFlag && flaggedIndexesInSection.length > 0 ? (
                <button
                  type="button"
                  onClick={() =>
                    setSession((prev) => goToNextFlaggedQuestion(prev))
                  }
                  className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-warning/45 bg-warning-soft px-3 text-xs font-semibold text-warning hover:bg-warning-soft/80"
                >
                  <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="tabular-nums">
                    {messages.jumpToFlagged} ({flaggedIndexesInSection.length})
                  </span>
                </button>
              ) : null}
              {activeSection.allowFlag ? (
                <button
                  type="button"
                  onClick={() =>
                    setSession((prev) => toggleFlagQuestion(prev, activeQuestion.id))
                  }
                  aria-pressed={isFlagged}
                  className={`inline-flex min-h-11 items-center gap-1 rounded-lg border px-3 text-xs font-semibold ${
                    isFlagged
                      ? "border-warning bg-warning-soft text-warning"
                      : "border-border bg-canvas text-ink-secondary hover:bg-elevated"
                  }`}
                >
                  <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                  {isFlagged ? messages.unflagButton : messages.flagButton}
                </button>
              ) : null}
            </div>
          </div>

          {activeMondai ? (
            <div className="space-y-2 rounded-xl border border-border bg-elevated/45 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded bg-accent-soft px-2 py-0.5 text-[11px] font-bold text-accent">
                  <BilingualCopy content={activeMondai.title} locale={locale} />
                </span>
              </div>
              <p className="text-xs leading-relaxed text-ink-secondary">
                <BilingualCopy content={activeMondai.instruction} locale={locale} />
              </p>
              {activeMondai.example ? (
                <div className="rounded-lg border border-border bg-surface p-3 text-xs">
                  <p className="font-semibold text-ink-muted">
                    れい
                  </p>
                  <p className="mt-1 text-ink">
                    <BilingualCopy
                      content={activeMondai.example.prompt}
                      locale={locale}
                    />
                  </p>
                  {activeMondai.example.segments &&
                  activeMondai.example.segments.length > 0 ? (
                    <div className="mt-1.5">
                      <AnnotatedText
                        segments={activeMondai.example.segments}
                        locale={locale}
                        crossLinks={crossLinks}
                        readingPolicy={readingPolicy}
                        textClassName="jp-text text-sm font-medium text-ink"
                      />
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : null}

          {activeStimulus ? (
            <ExamStimulusCard
              stimulus={activeStimulus}
              locale={locale}
              crossLinks={crossLinks}
              readingPolicy={readingPolicy}
            />
          ) : null}

          {activeSection.kind === "listening" ||
          activeQuestion.type === "listening" ||
          activeQuestion.audio?.url ||
          activeQuestion.ttsScript ? (
            <ExamAudioPlayer
              audio={activeQuestion.audio}
              ttsScript={activeQuestion.ttsScript}
              locale={locale}
            />
          ) : null}

          <h2 className="text-lg font-semibold leading-snug text-ink">
            <BilingualCopy content={activeQuestion.prompt} locale={locale} />
          </h2>

          {activeQuestion.segments && activeQuestion.segments.length > 0 ? (
            <div className="rounded-lg bg-elevated/45 p-4">
              <AnnotatedText
                segments={activeQuestion.segments}
                locale={locale}
                crossLinks={crossLinks}
                readingPolicy={readingPolicy}
                underlineText={activeQuestion.underlineText}
              />
            </div>
          ) : null}

          {activeQuestion.starOrder ? (
            <StarOrderWidget
              questionId={activeQuestion.id}
              options={activeQuestion.options}
              starOrder={activeQuestion.starOrder}
              selectedOptionId={selectedOptionId}
              onSelectOption={(optId) =>
                handleSelectOption(activeQuestion.id, optId)
              }
              locale={locale}
              disabled={false}
            />
          ) : null}

          {/* Practice Mode temporary transcript for audio-less listening */}
          {session.mode === "practice" && needsTranscriptFallback ? (
            <div className="rounded-lg border border-dashed border-border-strong bg-elevated/45 p-4">
              <p className="text-xs leading-relaxed text-ink-secondary">
                {messages.audioDeferredNotice}
              </p>
              <button
                type="button"
                onClick={() =>
                  setRevealedTranscripts((prev) => ({
                    ...prev,
                    [activeQuestion.id]: !prev[activeQuestion.id],
                  }))
                }
                aria-expanded={transcriptShown}
                className="mt-2.5 inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3.5 text-xs font-semibold text-ink hover:border-accent hover:text-accent"
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                {transcriptShown ? messages.hideTranscript : messages.showTranscript}
              </button>
              {transcriptShown && activeQuestion.audio?.transcript ? (
                <div className="mt-3 rounded-lg bg-surface p-3 text-sm whitespace-pre-line text-ink">
                  <p className="mb-1 text-xs font-medium text-ink-muted">
                    {messages.transcriptLabel}
                  </p>
                  <BilingualCopy
                    content={activeQuestion.audio.transcript}
                    locale={locale}
                  />
                </div>
              ) : null}
            </div>
          ) : null}

          {/* Answer options */}
          <div className="grid gap-2.5 sm:grid-cols-2">
            {activeQuestion.options.map((option, optIdx) => {
              const isSelected = selectedOptionId === option.id;
              const isRightOption = option.id === activeQuestion.answerOptionId;
              const revealNow = session.mode === "practice" && isAnswered;

              let optionClass =
                "border-border bg-canvas text-ink hover:border-accent/50 hover:bg-accent-soft/40";
              if (revealNow) {
                if (isRightOption) {
                  optionClass = "border-success bg-success-soft text-success";
                } else if (isSelected) {
                  optionClass = "border-danger bg-danger-soft text-danger";
                } else {
                  optionClass = "border-border bg-canvas/60 text-ink-muted";
                }
              } else if (isSelected) {
                optionClass = "border-accent bg-accent-soft text-accent";
              }

              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleSelectOption(activeQuestion.id, option.id)}
                  className={`flex min-h-12 w-full items-center gap-3 rounded-lg border px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${optionClass}`}
                >
                  <span className="tabular-nums inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border border-current/25 text-xs font-semibold">
                    {optIdx + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <BilingualCopy content={option.label} locale={locale} />
                  </span>
                  {revealNow && isRightOption ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                  ) : revealNow && isSelected && !isRightOption ? (
                    <XCircle className="h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
                  ) : null}
                </button>
              );
            })}
          </div>

          {/* Instant feedback in Practice Mode only */}
          {session.mode === "practice" && isAnswered ? (
            <div
              role="status"
              className={`rounded-lg border p-4 text-sm ${
                isCorrect
                  ? "border-success/30 bg-success-soft/60"
                  : "border-danger/30 bg-danger-soft/60"
              }`}
            >
              <p
                className={`inline-flex items-center gap-1.5 font-semibold ${
                  isCorrect ? "text-success" : "text-danger"
                }`}
              >
                {isCorrect ? (
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <XCircle className="h-4 w-4" aria-hidden="true" />
                )}
                {isCorrect ? messages.correctLabel : messages.incorrectLabel}
              </p>
              <p className="mt-1.5 leading-relaxed text-ink">
                <span className="font-semibold">{messages.explanationLabel}: </span>
                <BilingualCopy content={activeQuestion.explanation} locale={locale} />
              </p>
            </div>
          ) : null}

          {/* Navigation controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={session.questionIndex === 0}
                onClick={() =>
                  setSession((prev) => goToQuestion(prev, prev.questionIndex - 1))
                }
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-strong bg-canvas px-3.5 text-sm font-semibold text-ink disabled:opacity-45"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                {messages.prevQuestion}
              </button>

              {!session.lockSectionBackNavigation && session.sectionIndex > 0 ? (
                <button
                  type="button"
                  onClick={() => setSession((prev) => goToPreviousSection(prev))}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 text-xs font-semibold text-ink-secondary hover:bg-elevated"
                >
                  {messages.prevSection}
                </button>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-2">
              {session.questionIndex < activeSection.questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setSession((prev) => goToQuestion(prev, prev.questionIndex + 1))
                  }
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-accent px-4 text-sm font-semibold text-accent-ink hover:bg-accent-hover"
                >
                  {messages.nextQuestion}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setSession((prev) => openSectionReview(prev))}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-accent px-4 text-sm font-semibold text-accent-ink hover:bg-accent-hover"
                >
                  {messages.reviewSection}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
