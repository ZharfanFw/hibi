"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Play,
  Trash2,
  Undo2,
  XCircle,
} from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import type { WrongAnswerEntry, WrongAnswerSource } from "@/lib/storage";
import {
  countActiveWrongAnswersBySource,
  getActiveWrongAnswers,
  getWrongAnswerQuestionCatalog,
  type WrongAnswerFilter,
  type WrongAnswerQuestionMeta,
} from "@/lib/wrong-answer-bank";
import { useAppPreferences } from "./AppPreferencesProvider";
import { BilingualCopy } from "./BilingualCopy";

interface WrongAnswerBankViewProps {
  locale: Locale;
}

interface DrillAnswerState {
  selectedOptionId: string;
  isCorrect: boolean;
  saveFailed: boolean;
}

interface DrillSession {
  questionIds: string[];
  currentIndex: number;
  answers: Record<string, DrillAnswerState>;
  completed: boolean;
}

const SOURCE_BADGE_CLASS: Record<WrongAnswerSource, string> = {
  dokkai: "border-accent/35 bg-accent-soft text-accent",
  jlpt: "border-warning/35 bg-warning-soft text-warning",
  jft: "border-success/35 bg-success-soft text-success",
  ssw: "border-border-strong bg-elevated text-ink",
  unit: "border-accent/35 bg-accent-soft/60 text-accent",
};

const SOURCE_FILTERS: readonly WrongAnswerFilter[] = [
  "all",
  "dokkai",
  "jlpt",
  "jft",
  "ssw",
  "unit",
];

function formatDateTime(iso: string, locale: Locale): string {
  const timestamp = Date.parse(iso);
  if (Number.isNaN(timestamp)) return iso;
  return new Intl.DateTimeFormat(locale === "en" ? "en-US" : "id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(timestamp));
}

export function WrongAnswerBankView({ locale }: WrongAnswerBankViewProps) {
  const messages = getMessages(locale);
  const t = messages.wrongBank;
  const {
    status,
    snapshot,
    recordWrongAnswer,
    resolveWrongAnswer,
    removeWrongAnswer,
    restoreWrongAnswer,
  } = useAppPreferences();

  const [sourceFilter, setSourceFilter] = useState<WrongAnswerFilter>("all");
  const [drill, setDrill] = useState<DrillSession | null>(null);
  const [lastRemoved, setLastRemoved] = useState<WrongAnswerEntry | null>(null);
  const [feedback, setFeedback] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);
  const drillRef = useRef<DrillSession | null>(null);

  useEffect(() => {
    drillRef.current = drill;
  }, [drill]);

  const catalog = useMemo(() => getWrongAnswerQuestionCatalog(), []);

  const counts = useMemo(
    () => countActiveWrongAnswersBySource(snapshot.wrongAnswers),
    [snapshot.wrongAnswers],
  );

  const activeEntries = useMemo(
    () => getActiveWrongAnswers(snapshot.wrongAnswers, sourceFilter),
    [snapshot.wrongAnswers, sourceFilter],
  );

  const drillableIds = useMemo(
    () => activeEntries.map((e) => e.questionId).filter((id) => Boolean(catalog[id])),
    [activeEntries, catalog],
  );

  const sourceLabel = useCallback(
    (source: WrongAnswerFilter): string => {
      switch (source) {
        case "all":
          return t.filterAll;
        case "dokkai":
          return t.filterDokkai;
        case "jlpt":
          return t.filterJlpt;
        case "jft":
          return t.filterJft;
        case "ssw":
          return t.filterSsw;
        case "unit":
          return t.filterUnit;
      }
    },
    [t],
  );

  const startDrill = useCallback((questionIds: string[]) => {
    if (questionIds.length === 0) return;
    setFeedback(null);
    const next: DrillSession = {
      questionIds,
      currentIndex: 0,
      answers: {},
      completed: false,
    };
    drillRef.current = next;
    setDrill(next);
  }, []);

  const exitDrill = useCallback(() => {
    drillRef.current = null;
    setDrill(null);
  }, []);

  const answerDrillOption = useCallback(
    (meta: WrongAnswerQuestionMeta, optionId: string) => {
      const current = drillRef.current;
      if (!current || current.completed) return;
      const qId = meta.question.id;
      if (current.answers[qId]) return;

      const isCorrect = optionId === meta.question.answerOptionId;
      const ok = isCorrect
        ? resolveWrongAnswer(qId)
        : recordWrongAnswer(qId, meta.source);

      const next: DrillSession = {
        ...current,
        answers: {
          ...current.answers,
          [qId]: {
            selectedOptionId: optionId,
            isCorrect,
            saveFailed: !ok,
          },
        },
      };
      drillRef.current = next;
      setDrill(next);
    },
    [recordWrongAnswer, resolveWrongAnswer],
  );

  const advanceDrill = useCallback(() => {
    const current = drillRef.current;
    if (!current) return;
    const isLast = current.currentIndex >= current.questionIds.length - 1;
    const next: DrillSession = isLast
      ? { ...current, completed: true }
      : { ...current, currentIndex: current.currentIndex + 1 };
    drillRef.current = next;
    setDrill(next);
  }, []);

  useEffect(() => {
    if (!drill || drill.completed) return;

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

      const activeQuestionId = drill.questionIds[drill.currentIndex];
      if (!activeQuestionId) return;

      if (event.key === "Enter" && drill.answers[activeQuestionId]) {
        event.preventDefault();
        advanceDrill();
        return;
      }

      const keyNum = Number.parseInt(event.key, 10);
      if (Number.isNaN(keyNum) || keyNum < 1 || keyNum > 4) return;

      if (drill.answers[activeQuestionId]) return;
      const meta = catalog[activeQuestionId];
      if (!meta) return;
      const option = meta.question.options[keyNum - 1];
      if (!option) return;

      event.preventDefault();
      answerDrillOption(meta, option.id);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [advanceDrill, answerDrillOption, catalog, drill]);

  const handleRemove = useCallback(
    (questionId: string) => {
      const existing = snapshot.wrongAnswers[questionId] ?? null;
      const ok = removeWrongAnswer(questionId);
      if (ok) {
        setLastRemoved(existing);
        setFeedback({ kind: "success", text: t.removeSuccess });
      } else {
        setLastRemoved(null);
        setFeedback({ kind: "error", text: t.saveError });
      }
    },
    [removeWrongAnswer, snapshot.wrongAnswers, t.removeSuccess, t.saveError],
  );

  const handleUndoRemove = useCallback(() => {
    if (!lastRemoved) return;
    const ok = restoreWrongAnswer(lastRemoved);
    if (ok) {
      setLastRemoved(null);
      setFeedback(null);
    } else {
      setFeedback({ kind: "error", text: t.saveError });
    }
  }, [lastRemoved, restoreWrongAnswer, t.saveError]);

  if (status === "loading") {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="h-14 rounded-2xl border border-border bg-surface" />
        <div className="h-32 rounded-2xl border border-border bg-surface" />
        <div className="h-32 rounded-2xl border border-border bg-surface" />
      </div>
    );
  }

  if (status === "error") {
    return (
      <section className="rounded-2xl border border-danger/30 bg-danger-soft/60 p-6">
        <h2 className="text-base font-semibold text-danger">
          {messages.controls.preferencesErrorTitle}
        </h2>
        <p className="mt-1.5 text-sm text-ink-secondary">
          {messages.controls.preferencesErrorInline}
        </p>
      </section>
    );
  }

  if (drill) {
    if (drill.completed) {
      const clearedCount = Object.values(drill.answers).filter(
        (item) => item.isCorrect && !item.saveFailed,
      ).length;
      const remainingInSession = drill.questionIds.length - clearedCount;

      return (
        <section className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-6 w-6 text-success" aria-hidden="true" />
            <h2 className="text-xl font-bold tracking-tight text-ink">
              {t.drillCompleteTitle}
            </h2>
          </div>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-secondary">
            {t.drillCompleteBody}
          </p>

          <dl className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-success/35 bg-success-soft/60 p-4">
              <dt className="text-xs font-medium text-success">
                {t.drillClearedCount}
              </dt>
              <dd className="tabular-nums mt-1 text-3xl font-bold text-success">
                {clearedCount}
              </dd>
            </div>
            <div className="rounded-xl border border-border bg-canvas p-4">
              <dt className="text-xs font-medium text-ink-muted">
                {t.drillRemainingCount}
              </dt>
              <dd className="tabular-nums mt-1 text-3xl font-bold text-ink">
                {remainingInSession}
              </dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={exitDrill}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {t.drillBackToBank}
            </button>
          </div>
        </section>
      );
    }

    const currentQuestionId = drill.questionIds[drill.currentIndex];
    const meta = catalog[currentQuestionId];
    const answerState = drill.answers[currentQuestionId];
    const isAnswered = Boolean(answerState);
    const isLast = drill.currentIndex >= drill.questionIds.length - 1;

    if (!meta) {
      return (
        <section className="rounded-2xl border border-border bg-surface p-6">
          <p className="text-sm text-ink-secondary">{t.missingQuestionTitle}</p>
          <button
            type="button"
            onClick={advanceDrill}
            className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-accent-ink hover:bg-accent-hover"
          >
            {isLast ? t.drillFinish : t.drillNext}
          </button>
        </section>
      );
    }

    return (
      <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${SOURCE_BADGE_CLASS[meta.source]}`}
              >
                {sourceLabel(meta.source)}
              </span>
              <span className="tabular-nums text-xs font-semibold text-ink-secondary">
                {t.drillProgress} {drill.currentIndex + 1} /{" "}
                {drill.questionIds.length}
              </span>
            </div>
            <h2 className="text-lg font-bold tracking-tight text-ink">
              {t.drillTitle}
            </h2>
          </div>

          <button
            type="button"
            onClick={exitDrill}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-strong bg-canvas px-3.5 text-xs font-semibold text-ink transition-colors hover:bg-elevated"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            {t.drillExit}
          </button>
        </div>

        <p className="mt-4 text-xs text-ink-muted">{t.drillKeyboardHint}</p>

        <article className="mt-4 space-y-4">
          <div className="space-y-1">
            <p className="flex flex-wrap items-center gap-2 text-xs font-medium text-ink-muted">
              <span>
                <BilingualCopy content={meta.parentTitle} locale={locale} />
                {meta.sectionTitle ? (
                  <>
                    {" · "}
                    <BilingualCopy content={meta.sectionTitle} locale={locale} />
                  </>
                ) : null}
              </span>
              <Link
                href={`/${locale}${meta.parentHrefSuffix}`}
                className="inline-flex min-h-11 items-center gap-1 font-medium text-accent hover:underline"
              >
                {t.openSource}
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </Link>
            </p>
            <h3 className="text-base font-semibold leading-snug text-ink sm:text-lg">
              <BilingualCopy content={meta.question.prompt} locale={locale} />
            </h3>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {meta.question.options.map((option, optIndex) => {
              const isSelected = answerState?.selectedOptionId === option.id;
              const isCorrectOption = option.id === meta.question.answerOptionId;

              let optionStyle =
                "border-border bg-canvas text-ink hover:border-accent/50 hover:bg-accent-soft/40";
              if (isAnswered) {
                if (isCorrectOption) {
                  optionStyle = "border-success bg-success-soft text-success";
                } else if (isSelected) {
                  optionStyle = "border-danger bg-danger-soft text-danger";
                } else {
                  optionStyle = "border-border bg-canvas/60 text-ink-muted";
                }
              }

              return (
                <button
                  key={option.id}
                  type="button"
                  disabled={isAnswered}
                  aria-pressed={isSelected}
                  onClick={() => answerDrillOption(meta, option.id)}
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
              className={`rounded-xl border p-4 text-sm ${
                answerState.isCorrect
                  ? "border-success/35 bg-success-soft/60"
                  : "border-danger/35 bg-danger-soft/60"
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
                    ? t.drillCorrectLabel
                    : t.drillIncorrectLabel}
                </p>

                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                    answerState.saveFailed
                      ? "border-warning/40 bg-warning-soft text-warning"
                      : answerState.isCorrect
                        ? "border-success/30 bg-surface text-success"
                        : "border-border-strong bg-surface text-ink-secondary"
                  }`}
                >
                  {answerState.saveFailed
                    ? t.saveError
                    : answerState.isCorrect
                      ? t.drillClearedBadge
                      : t.drillKeptBadge}
                </span>
              </div>

              <div className="mt-3 space-y-1 text-ink-secondary">
                <p className="text-xs font-semibold text-ink">
                  {t.drillExplanationLabel}
                </p>
                <p className="leading-relaxed">
                  <BilingualCopy
                    content={meta.question.explanation}
                    locale={locale}
                  />
                </p>
              </div>

              <div className="mt-4 flex flex-wrap justify-end">
                <button
                  type="button"
                  onClick={advanceDrill}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
                >
                  {isLast ? t.drillFinish : t.drillNext}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : null}
        </article>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-4 sm:p-5">
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label={t.filterGroupLabel}
        >
          {SOURCE_FILTERS.map((filterKey) => {
            const isActive = sourceFilter === filterKey;
            return (
              <button
                key={filterKey}
                type="button"
                aria-pressed={isActive}
                onClick={() => {
                  setFeedback(null);
                  setSourceFilter(filterKey);
                }}
                className={`inline-flex min-h-11 items-center gap-2 rounded-lg border px-3.5 text-xs font-semibold transition-colors ${
                  isActive
                    ? "border-accent bg-accent-soft text-accent"
                    : "border-border bg-canvas text-ink-secondary hover:bg-elevated hover:text-ink"
                }`}
              >
                <span>{sourceLabel(filterKey)}</span>
                <span className="tabular-nums rounded bg-surface/80 px-1.5 py-0.5 text-[11px] font-semibold">
                  {counts[filterKey]}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          disabled={drillableIds.length === 0}
          onClick={() => startDrill(drillableIds)}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Play className="h-4 w-4" aria-hidden="true" />
          {t.startDrill}
          {drillableIds.length > 0 ? (
            <span className="tabular-nums rounded bg-accent-ink/20 px-1.5 py-0.5 text-xs">
              {drillableIds.length}
            </span>
          ) : null}
        </button>
      </section>

      {feedback ? (
        <div
          role={feedback.kind === "error" ? "alert" : "status"}
          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
            feedback.kind === "error"
              ? "border-danger/35 bg-danger-soft text-danger"
              : "border-success/35 bg-success-soft text-success"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.kind === "error" ? (
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{feedback.text}</span>
          </div>
          {lastRemoved && feedback.kind === "success" ? (
            <button
              type="button"
              onClick={handleUndoRemove}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-success/40 bg-surface px-3 text-xs font-semibold text-ink hover:bg-elevated"
            >
              <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
              {t.undoRemoveButton}
            </button>
          ) : null}
        </div>
      ) : null}

      {counts.all === 0 ? (
        <section className="rounded-2xl border border-dashed border-border-strong bg-surface p-8 text-center">
          <CheckCircle2
            className="mx-auto h-8 w-8 text-success"
            aria-hidden="true"
          />
          <h2 className="mt-3 text-lg font-bold tracking-tight text-ink">
            {t.emptyTitle}
          </h2>
          <p className="mx-auto mt-1.5 max-w-lg text-sm leading-relaxed text-ink-secondary">
            {t.emptyBody}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={`/${locale}/dokkai`}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-strong bg-canvas px-4 text-sm font-semibold text-ink transition-colors hover:bg-elevated"
            >
              {t.emptyActionDokkai}
            </Link>
            <Link
              href={`/${locale}/exams`}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-accent px-4 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
            >
              {t.emptyActionExams}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      ) : activeEntries.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-border-strong bg-surface p-8 text-center">
          <h2 className="text-base font-bold text-ink">
            {t.filteredEmptyTitle}
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-secondary">
            {t.filteredEmptyBody}
          </p>
          <button
            type="button"
            onClick={() => setSourceFilter("all")}
            className="mt-4 inline-flex min-h-11 items-center rounded-lg border border-border-strong bg-canvas px-4 text-sm font-semibold text-ink transition-colors hover:bg-elevated"
          >
            {t.showAllFilter}
          </button>
        </section>
      ) : (
        <div className="space-y-3">
          {activeEntries.map((entry) => {
            const meta = catalog[entry.questionId];

            return (
              <article
                key={entry.questionId}
                className="rounded-2xl border border-border bg-surface p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${SOURCE_BADGE_CLASS[entry.source]}`}
                      >
                        {sourceLabel(entry.source)}
                      </span>
                      <span className="tabular-nums rounded-md border border-danger/30 bg-danger-soft px-2 py-0.5 text-xs font-semibold text-danger">
                        {t.wrongCountPrefix} {entry.wrongCount}
                        {t.wrongCountSuffix}
                      </span>
                      <span className="tabular-nums text-xs text-ink-muted">
                        {t.lastWrongLabel}:{" "}
                        {formatDateTime(entry.lastWrongAt, locale)}
                      </span>
                    </div>

                    {meta ? (
                      <>
                        <p className="text-sm font-semibold leading-snug text-ink sm:text-base">
                          <BilingualCopy
                            content={meta.question.prompt}
                            locale={locale}
                          />
                        </p>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                          <span>
                            <BilingualCopy
                              content={meta.parentTitle}
                              locale={locale}
                            />
                            {meta.sectionTitle ? (
                              <>
                                {" · "}
                                <BilingualCopy
                                  content={meta.sectionTitle}
                                  locale={locale}
                                />
                              </>
                            ) : null}
                          </span>
                          <Link
                            href={`/${locale}${meta.parentHrefSuffix}`}
                            className="inline-flex min-h-11 items-center gap-1 font-medium text-accent hover:underline"
                          >
                            {t.openSource}
                            <ExternalLink
                              className="h-3 w-3"
                              aria-hidden="true"
                            />
                          </Link>
                        </div>
                      </>
                    ) : (
                      <div className="space-y-1">
                        <p className="text-sm font-semibold text-ink">
                          {t.missingQuestionTitle}
                        </p>
                        <p className="text-xs text-ink-muted">
                          {t.missingQuestionBody} ({entry.questionId})
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {meta ? (
                      <button
                        type="button"
                        onClick={() => startDrill([entry.questionId])}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-accent/40 bg-accent-soft px-3.5 text-xs font-semibold text-accent transition-colors hover:bg-accent/15"
                      >
                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                        {t.practiceOne}
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => handleRemove(entry.questionId)}
                      aria-label={`${t.removeItem}: ${entry.questionId}`}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-strong bg-canvas px-3.5 text-xs font-semibold text-ink-secondary transition-colors hover:border-danger/40 hover:bg-danger-soft hover:text-danger"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.removeItem}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
