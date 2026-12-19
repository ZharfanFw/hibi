"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  XCircle,
} from "lucide-react";
import type { QuizQuestion } from "@/lib/content/schema";
import type { Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { useAppPreferences } from "./AppPreferencesProvider";
import { BilingualCopy } from "./BilingualCopy";

interface DokkaiQuizCardProps {
  questions: readonly QuizQuestion[];
  locale: Locale;
}

type AnswerRecordState = Record<
  string,
  {
    selectedOptionId: string;
    isCorrect: boolean;
    recordedWrong: boolean;
    saveFailed: boolean;
  }
>;

export function DokkaiQuizCard({ questions, locale }: DokkaiQuizCardProps) {
  const messages = getMessages(locale).dokkai;
  const { status, recordWrongAnswer } = useAppPreferences();
  const [answers, setAnswers] = useState<AnswerRecordState>({});
  const answersRef = useRef<AnswerRecordState>({});

  const selectOption = useCallback(
    (question: QuizQuestion, optionId: string) => {
      if (answersRef.current[question.id]) return;

      const isCorrect = optionId === question.answerOptionId;
      let recordedWrong = false;
      let saveFailed = false;

      if (!isCorrect) {
        const ok = recordWrongAnswer(question.id, "dokkai");
        recordedWrong = ok;
        saveFailed = !ok;
      }

      const nextEntry = {
        selectedOptionId: optionId,
        isCorrect,
        recordedWrong,
        saveFailed,
      };
      const next = { ...answersRef.current, [question.id]: nextEntry };
      answersRef.current = next;
      setAnswers(next);
    },
    [recordWrongAnswer],
  );

  const resetQuiz = useCallback(() => {
    answersRef.current = {};
    setAnswers({});
  }, []);

  useEffect(() => {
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

      const nextUnanswered = questions.find((q) => !answers[q.id]);
      if (!nextUnanswered) return;
      const option = nextUnanswered.options[keyNum - 1];
      if (!option) return;

      event.preventDefault();
      selectOption(nextUnanswered, option.id);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [answers, questions, selectOption]);

  const answeredCount = Object.keys(answers).length;
  const correctCount = Object.values(answers).filter((a) => a.isCorrect).length;

  return (
    <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-4 w-4 text-accent" aria-hidden="true" />
            <h2 className="text-lg font-semibold tracking-tight text-ink">
              {messages.quizTitle}
            </h2>
          </div>
          <p className="max-w-2xl text-sm text-ink-secondary">
            {messages.quizSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="tabular-nums rounded-full border border-border-strong bg-elevated px-3 py-1 text-xs font-semibold text-ink-secondary">
            {messages.scoreLabel}: {correctCount}/{questions.length}
          </span>
          {answeredCount > 0 ? (
            <button
              type="button"
              onClick={resetQuiz}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-canvas px-3 text-xs font-semibold text-ink-secondary transition-colors hover:bg-elevated hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {messages.resetQuiz}
            </button>
          ) : null}
        </div>
      </div>

      {questions.length === 0 ? (
        <p className="mt-4 rounded-xl border border-dashed border-border-strong bg-canvas/70 p-4 text-sm text-ink-secondary">
          {messages.quizEmpty}
        </p>
      ) : (
        <div className="mt-5 space-y-6">
          <p className="text-xs text-ink-muted">{messages.quizKeyboardHint}</p>

          {questions.map((question, qIndex) => {
            const answerState = answers[question.id];
            const isAnswered = Boolean(answerState);

            return (
              <article
                key={question.id}
                className="rounded-xl border border-border bg-canvas/60 p-4 sm:p-5"
              >
                <div className="flex items-start gap-3">
                  <span className="tabular-nums inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-accent/30 bg-accent-soft text-xs font-semibold text-accent">
                    {qIndex + 1}
                  </span>
                  <h3 className="text-base font-semibold leading-snug text-ink">
                    <BilingualCopy content={question.prompt} locale={locale} />
                  </h3>
                </div>

                <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {question.options.map((option, optIndex) => {
                    const isSelected = answerState?.selectedOptionId === option.id;
                    const isCorrectOption = option.id === question.answerOptionId;

                    let optionStyle =
                      "border-border bg-surface text-ink hover:border-accent/50 hover:bg-accent-soft/40";
                    if (isAnswered) {
                      if (isCorrectOption) {
                        optionStyle =
                          "border-success bg-success-soft text-success";
                      } else if (isSelected) {
                        optionStyle =
                          "border-danger bg-danger-soft text-danger";
                      } else {
                        optionStyle =
                          "border-border bg-surface/60 text-ink-muted";
                      }
                    }

                    return (
                      <button
                        key={option.id}
                        type="button"
                        disabled={isAnswered}
                        aria-pressed={isSelected}
                        onClick={() => selectOption(question, option.id)}
                        className={`flex min-h-12 w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition-colors disabled:cursor-default ${optionStyle}`}
                      >
                        <span className="tabular-nums inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border border-current/25 text-xs font-semibold">
                          {optIndex + 1}
                        </span>
                        <span className="min-w-0 flex-1">
                          <BilingualCopy content={option.label} locale={locale} />
                        </span>
                        {isAnswered && isCorrectOption ? (
                          <CheckCircle2
                            className="h-4 w-4 shrink-0 text-success"
                            aria-hidden="true"
                          />
                        ) : isAnswered && isSelected && !isCorrectOption ? (
                          <XCircle
                            className="h-4 w-4 shrink-0 text-danger"
                            aria-hidden="true"
                          />
                        ) : null}
                      </button>
                    );
                  })}
                </div>

                {answerState ? (
                  <div
                    role="status"
                    className={`mt-4 rounded-xl border p-4 text-sm ${
                      answerState.isCorrect
                        ? "border-success/30 bg-success-soft/60"
                        : "border-danger/30 bg-danger-soft/60"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p
                        className={`inline-flex items-center gap-1.5 font-semibold ${
                          answerState.isCorrect ? "text-success" : "text-danger"
                        }`}
                      >
                        {answerState.isCorrect ? (
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <XCircle className="h-4 w-4" aria-hidden="true" />
                        )}
                        {answerState.isCorrect
                          ? messages.correctLabel
                          : messages.incorrectLabel}
                      </p>

                      {!answerState.isCorrect ? (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                            answerState.saveFailed || status === "error"
                              ? "border-warning/40 bg-warning-soft text-warning"
                              : "border-border-strong bg-surface text-ink-secondary"
                          }`}
                        >
                          <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          {answerState.saveFailed || status === "error"
                            ? messages.wrongBankError
                            : messages.savedToWrongBank}
                        </span>
                      ) : null}
                    </div>

                    <div className="mt-2 text-ink">
                      <p className="text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
                        {messages.explanationLabel}
                      </p>
                      <p className="mt-0.5 leading-relaxed">
                        <BilingualCopy
                          content={question.explanation}
                          locale={locale}
                        />
                      </p>
                    </div>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
