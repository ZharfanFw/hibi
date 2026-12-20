"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  HelpCircle,
  Languages,
  Layers,
  RotateCcw,
  ScrollText,
  Sparkles,
  XCircle,
} from "lucide-react";
import type {
  DokkaiEntry,
  GrammarEntry,
  KanjiEntry,
  LearningUnit,
  VocabEntry,
} from "@/lib/content/schema";
import { resolveContentHref } from "@/lib/content/routes";
import type { Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import {
  calculateUnitProgress,
  recommendNextUnit,
  type MiniCheckResult,
} from "@/lib/unit-progress";
import { useAppPreferences } from "./AppPreferencesProvider";
import { BilingualCopy } from "./BilingualCopy";

interface UnitLearningViewProps {
  locale: Locale;
  unit: LearningUnit;
  kanji: readonly KanjiEntry[];
  vocab: readonly VocabEntry[];
  grammar: readonly GrammarEntry[];
  dokkai: readonly DokkaiEntry[];
  units: readonly LearningUnit[];
}

function SectionHeading({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof BookOpen;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3 border-b border-border pb-3">
      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-accent/30 bg-accent-soft text-accent">
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="min-w-0 space-y-1">
        <h2 className="text-xl font-semibold tracking-tight text-ink">
          {title}
        </h2>
        <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary">
          {description}
        </p>
      </div>
    </div>
  );
}

function UnitItemCompleteButton({
  locale,
  unit,
  itemId,
  completed,
}: {
  locale: Locale;
  unit: LearningUnit;
  itemId: string;
  completed: boolean;
}) {
  const messages = getMessages(locale);
  const { status, completeUnitItem } = useAppPreferences();
  const [saveFailed, setSaveFailed] = useState(false);
  const ready = status === "ready";

  return (
    <div className="flex shrink-0 flex-col items-end gap-1">
      <button
        type="button"
        disabled={completed || !ready}
        aria-pressed={completed}
        onClick={() => {
          const ok = completeUnitItem(unit, itemId);
          setSaveFailed(!ok);
        }}
        className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors disabled:cursor-default ${
          completed
            ? "border-success/40 bg-success-soft text-success"
            : "border-border-strong bg-canvas text-ink-secondary hover:border-accent/50 hover:bg-accent-soft hover:text-accent disabled:opacity-60"
        }`}
      >
        {completed ? (
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <Circle className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        {completed ? messages.unit.completed : messages.unit.markComplete}
      </button>
      {saveFailed ? (
        <p role="alert" className="text-[11px] font-medium text-danger">
          {messages.unit.saveFailed}
        </p>
      ) : null}
    </div>
  );
}

export function UnitLearningView({
  locale,
  unit,
  kanji,
  vocab,
  grammar,
  dokkai,
  units,
}: UnitLearningViewProps) {
  const messages = getMessages(locale);
  const t = messages.unit;
  const {
    status,
    snapshot,
    submitUnitMiniCheck,
  } = useAppPreferences();

  const progress = calculateUnitProgress(unit, snapshot.unitProgress[unit.id]);
  const completedSet = new Set(progress.completedItemIds);
  const recommendedUnit = recommendNextUnit(units, snapshot.unitProgress);
  const ready = status === "ready";

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submittedResult, setSubmittedResult] =
    useState<MiniCheckResult | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [miniCheckSaveFailed, setMiniCheckSaveFailed] = useState(false);

  const answeredCount = unit.miniCheck.filter((question) =>
    Boolean(answers[question.id]),
  ).length;
  const allAnswered = answeredCount === unit.miniCheck.length;

  const handleSelectAnswer = (questionId: string, optionId: string) => {
    if (submitted) return;
    setMiniCheckSaveFailed(false);
    setAnswers((previous) => ({ ...previous, [questionId]: optionId }));
  };

  const handleSubmitMiniCheck = () => {
    if (!allAnswered || submitted) return;
    const submission = submitUnitMiniCheck(unit, answers);
    if (!submission) {
      setMiniCheckSaveFailed(true);
      return;
    }
    setSubmittedResult(submission.result);
    setSubmitted(true);
    setMiniCheckSaveFailed(!submission.ok);
  };

  const handleRetryMiniCheck = () => {
    setAnswers({});
    setSubmittedResult(null);
    setSubmitted(false);
    setMiniCheckSaveFailed(false);
  };

  const sortedUnits = [...units].sort((a, b) => a.order - b.order);
  const totalItemsInRecommendation = recommendedUnit
    ? calculateUnitProgress(
        recommendedUnit,
        snapshot.unitProgress[recommendedUnit.id],
      )
    : null;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/${locale}/n5`}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-elevated hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          {t.backToHub}
        </Link>
        <span className="text-xs font-semibold tracking-wider text-accent uppercase">
          {t.eyebrow}
        </span>
      </div>

      <header className="space-y-4 rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-md border border-accent/40 bg-accent-soft px-2 py-0.5 font-semibold text-accent">
                {t.orderLabel} {String(unit.order).padStart(2, "0")} ·{" "}
                {unit.level}
              </span>
              <span className="inline-flex items-center gap-1 text-ink-muted">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {unit.estimatedMinutes} {t.minutesLabel}
              </span>
              {progress.isCompleted ? (
                <span className="inline-flex items-center gap-1 rounded-md border border-success/40 bg-success-soft px-2 py-0.5 font-semibold text-success">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.completedBadge}
                </span>
              ) : null}
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              <BilingualCopy content={unit.title} locale={locale} />
            </h1>
            <p className="max-w-3xl text-sm leading-relaxed text-ink-secondary sm:text-base">
              <BilingualCopy content={unit.summary} locale={locale} />
            </p>
          </div>
        </div>

        <div className="space-y-2 border-t border-border pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="font-semibold text-ink">{t.progressLabel}</span>
            <span className="tabular-nums text-ink-secondary">
              {progress.completedItems}/{progress.totalItems}{" "}
              {t.progressItemsLabel} · {progress.completionPercent}%
            </span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={progress.completionPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={t.progressLabel}
            className="h-2.5 overflow-hidden rounded-full bg-elevated"
          >
            <div
              className="h-full rounded-full bg-accent transition-all"
              style={{ width: `${progress.completionPercent}%` }}
            />
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
            <span>
              {t.miniCheckBestLabel}:{" "}
              <strong className="text-ink-secondary">
                {progress.miniCheckBestScore !== undefined
                  ? `${progress.miniCheckBestScore}%`
                  : "—"}
              </strong>
            </span>
            <span>
              {t.miniCheckAttemptsLabel}:{" "}
              <strong className="text-ink-secondary">
                {progress.miniCheckAttempts}
              </strong>
            </span>
            <span>{t.sourceOriginal}</span>
          </div>
        </div>
      </header>

      {kanji.length > 0 ? (
        <section className="space-y-4">
          <SectionHeading
            icon={Languages}
            title={t.sectionKanji}
            description={t.sectionKanjiDesc}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            {kanji.map((entry) => {
              const relatedHref = resolveContentHref(entry.id, locale);
              return (
                <article
                  key={entry.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-surface p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <span
                        className="jp-text flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-stamp/30 bg-stamp/10 text-2xl font-bold text-stamp"
                        aria-hidden="true"
                      >
                        {entry.char}
                      </span>
                      <div className="min-w-0 space-y-1">
                        <p className="text-sm font-semibold text-ink">
                          <BilingualCopy
                            content={entry.meaning}
                            locale={locale}
                          />
                        </p>
                        {entry.onyomi.length > 0 ? (
                          <p className="jp-text text-xs text-ink-secondary">
                            On: {entry.onyomi.join("・")}
                          </p>
                        ) : null}
                        {entry.kunyomi.length > 0 ? (
                          <p className="jp-text text-xs text-ink-secondary">
                            Kun: {entry.kunyomi.join("・")}
                          </p>
                        ) : null}
                      </div>
                    </div>
                    <UnitItemCompleteButton
                      locale={locale}
                      unit={unit}
                      itemId={entry.id}
                      completed={completedSet.has(entry.id)}
                    />
                  </div>
                  {relatedHref ? (
                    <Link
                      href={relatedHref}
                      className="inline-flex min-h-11 items-center gap-1.5 self-start text-xs font-semibold text-accent hover:underline"
                    >
                      {t.openDetail}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  ) : null}
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      {vocab.length > 0 ? (
        <section className="space-y-4">
          <SectionHeading
            icon={BookOpen}
            title={t.sectionVocab}
            description={t.sectionVocabDesc}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            {vocab.map((entry) => {
              const relatedHref = resolveContentHref(entry.id, locale);
              return (
                <article
                  key={entry.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-surface p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <p className="jp-text text-lg font-semibold text-ink">
                        {entry.word}
                      </p>
                      <p className="text-xs text-ink-secondary">
                        {entry.reading} · {entry.romaji}
                      </p>
                      <p className="text-sm text-ink">
                        <BilingualCopy
                          content={entry.meaning}
                          locale={locale}
                        />
                      </p>
                    </div>
                    <UnitItemCompleteButton
                      locale={locale}
                      unit={unit}
                      itemId={entry.id}
                      completed={completedSet.has(entry.id)}
                    />
                  </div>
                  {relatedHref ? (
                    <Link
                      href={relatedHref}
                      className="inline-flex min-h-11 items-center gap-1.5 self-start text-xs font-semibold text-accent hover:underline"
                    >
                      {t.openDetail}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  ) : null}
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      {grammar.length > 0 ? (
        <section className="space-y-4">
          <SectionHeading
            icon={ScrollText}
            title={t.sectionGrammar}
            description={t.sectionGrammarDesc}
          />
          <div className="space-y-3">
            {grammar.map((entry) => {
              const relatedHref = resolveContentHref(entry.id, locale);
              return (
                <article
                  key={entry.id}
                  className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4 sm:p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1.5">
                      <p className="jp-text text-base font-semibold text-accent">
                        {entry.pattern}
                      </p>
                      <h3 className="text-base font-semibold text-ink">
                        <BilingualCopy content={entry.title} locale={locale} />
                      </h3>
                      <p className="text-sm leading-relaxed text-ink-secondary">
                        <BilingualCopy
                          content={entry.explanation}
                          locale={locale}
                        />
                      </p>
                    </div>
                    <UnitItemCompleteButton
                      locale={locale}
                      unit={unit}
                      itemId={entry.id}
                      completed={completedSet.has(entry.id)}
                    />
                  </div>
                  {relatedHref ? (
                    <Link
                      href={relatedHref}
                      className="inline-flex min-h-11 items-center gap-1.5 self-start text-xs font-semibold text-accent hover:underline"
                    >
                      {t.openDetail}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  ) : null}
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      {dokkai.length > 0 ? (
        <section className="space-y-4">
          <SectionHeading
            icon={Layers}
            title={t.sectionDokkai}
            description={t.sectionDokkaiDesc}
          />
          <div className="space-y-4">
            {dokkai.map((entry) => {
              const relatedHref = resolveContentHref(entry.id, locale);
              const passage = entry.segments
                .map((segment) => segment.surface)
                .join("");
              return (
                <article
                  key={entry.id}
                  className="space-y-4 rounded-xl border border-border bg-surface p-4 sm:p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <h3 className="text-lg font-semibold text-ink">
                        <BilingualCopy
                          content={entry.title}
                          locale={locale}
                        />
                      </h3>
                      <p className="text-xs text-ink-muted">
                        {entry.questions.length}{" "}
                        {messages.dokkai.questionCountUnit}
                      </p>
                    </div>
                    <UnitItemCompleteButton
                      locale={locale}
                      unit={unit}
                      itemId={entry.id}
                      completed={completedSet.has(entry.id)}
                    />
                  </div>
                  <div className="rounded-xl border border-border bg-canvas/70 p-4">
                    <p className="jp-text text-base leading-relaxed text-ink">
                      {passage}
                    </p>
                    <p className="mt-3 border-t border-border pt-3 text-sm leading-relaxed text-ink-secondary">
                      <BilingualCopy
                        content={entry.translation}
                        locale={locale}
                      />
                    </p>
                  </div>
                  {relatedHref ? (
                    <Link
                      href={relatedHref}
                      className="inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
                    >
                      {t.dokkaiReadLink}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  ) : null}
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      <section className="space-y-4">
        <SectionHeading
          icon={HelpCircle}
          title={t.sectionMiniCheck}
          description={t.sectionMiniCheckDesc}
        />

        <div className="space-y-5 rounded-2xl border border-border bg-surface p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
            <span className="tabular-nums rounded-full border border-border-strong bg-elevated px-3 py-1 text-xs font-semibold text-ink-secondary">
              {t.answeredLabel}: {answeredCount}/{unit.miniCheck.length}
            </span>
            {submitted && submittedResult ? (
              <button
                type="button"
                onClick={handleRetryMiniCheck}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-canvas px-3 text-xs font-semibold text-ink-secondary transition-colors hover:bg-elevated hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                {t.retryMiniCheck}
              </button>
            ) : null}
          </div>

          {submitted && submittedResult ? (
            <div
              role="status"
              className={`space-y-2 rounded-xl border p-4 text-sm ${
                submittedResult.passed
                  ? "border-success/30 bg-success-soft/60"
                  : "border-warning/35 bg-warning-soft/60"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p
                  className={`inline-flex items-center gap-1.5 font-semibold ${
                    submittedResult.passed
                      ? "text-success"
                      : "text-warning"
                  }`}
                >
                  {submittedResult.passed ? (
                    <CheckCircle2
                      className="h-4 w-4"
                      aria-hidden="true"
                    />
                  ) : (
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                  )}
                  {submittedResult.passed
                    ? t.miniCheckPassedTitle
                    : t.miniCheckNotYetTitle}
                </p>
                <span className="tabular-nums text-xs font-semibold text-ink-secondary">
                  {t.miniCheckScoreLabel}: {submittedResult.score}% (
                  {submittedResult.correctCount}/{submittedResult.total})
                </span>
              </div>
              <p className="text-xs leading-relaxed text-ink-secondary">
                {t.miniCheckPassHint}
              </p>
              {miniCheckSaveFailed ? (
                <p
                  role="alert"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-danger"
                >
                  <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.wrongBankError}
                </p>
              ) : submittedResult.wrongQuestionIds.length > 0 ? (
                <p className="text-xs font-medium text-ink-secondary">
                  {t.savedToWrongBank}
                </p>
              ) : null}
            </div>
          ) : null}

          <div className="space-y-6">
            {unit.miniCheck.map((question, questionIndex) => {
              const selectedOptionId = answers[question.id];

              return (
                <article
                  key={question.id}
                  className="rounded-xl border border-border bg-canvas/60 p-4 sm:p-5"
                >
                  <div className="flex items-start gap-3">
                    <span className="tabular-nums inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-accent/30 bg-accent-soft text-xs font-semibold text-accent">
                      {questionIndex + 1}
                    </span>
                    <h3 className="text-base font-semibold leading-snug text-ink">
                      <BilingualCopy
                        content={question.prompt}
                        locale={locale}
                      />
                    </h3>
                  </div>

                  <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                    {question.options.map((option, optionIndex) => {
                      const isSelected = selectedOptionId === option.id;
                      const isCorrectOption =
                        option.id === question.answerOptionId;

                      let optionStyle =
                        "border-border bg-surface text-ink hover:border-accent/50 hover:bg-accent-soft/40";
                      if (submitted) {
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
                      } else if (isSelected) {
                        optionStyle =
                          "border-accent bg-accent-soft text-accent";
                      }

                      return (
                        <button
                          key={option.id}
                          type="button"
                          disabled={submitted || !ready}
                          aria-pressed={isSelected}
                          onClick={() =>
                            handleSelectAnswer(question.id, option.id)
                          }
                          className={`flex min-h-12 w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition-colors disabled:cursor-default ${optionStyle}`}
                        >
                          <span className="tabular-nums inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border border-current/25 text-xs font-semibold">
                            {optionIndex + 1}
                          </span>
                          <span className="min-w-0 flex-1">
                            <BilingualCopy
                              content={option.label}
                              locale={locale}
                            />
                          </span>
                          {submitted && isCorrectOption ? (
                            <CheckCircle2
                              className="h-4 w-4 shrink-0 text-success"
                              aria-hidden="true"
                            />
                          ) : submitted && isSelected && !isCorrectOption ? (
                            <XCircle
                              className="h-4 w-4 shrink-0 text-danger"
                              aria-hidden="true"
                            />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>

                  {submitted && submittedResult ? (
                    <div
                      className={`mt-4 rounded-xl border p-4 text-sm ${
                        selectedOptionId === question.answerOptionId
                          ? "border-success/30 bg-success-soft/60"
                          : "border-danger/30 bg-danger-soft/60"
                      }`}
                    >
                      <p
                        className={`inline-flex items-center gap-1.5 font-semibold ${
                          selectedOptionId === question.answerOptionId
                            ? "text-success"
                            : "text-danger"
                        }`}
                      >
                        {selectedOptionId === question.answerOptionId ? (
                          <CheckCircle2
                            className="h-4 w-4"
                            aria-hidden="true"
                          />
                        ) : (
                          <XCircle className="h-4 w-4" aria-hidden="true" />
                        )}
                        {selectedOptionId === question.answerOptionId
                          ? t.correctLabel
                          : t.incorrectLabel}
                      </p>
                      <div className="mt-2 space-y-1 text-ink">
                        <p className="text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
                          {t.explanationLabel}
                        </p>
                        <p className="leading-relaxed">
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

          {!submitted ? (
            <div className="space-y-2 border-t border-border pt-4">
              <button
                type="button"
                disabled={!allAnswered || !ready}
                onClick={handleSubmitMiniCheck}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-accent px-4 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                {t.submitMiniCheck}
              </button>
              {!allAnswered ? (
                <p className="text-xs text-ink-muted">
                  {t.miniCheckNeedAnswers}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-accent/40 bg-accent-soft/30 p-5">
          <div className="min-w-0 space-y-1">
            <p className="text-xs font-semibold tracking-wider text-accent uppercase">
              {t.nextUnitTitle}
            </p>
            {recommendedUnit ? (
              <>
                <h2 className="text-lg font-semibold tracking-tight text-ink">
                  {t.orderLabel}{" "}
                  {String(recommendedUnit.order).padStart(2, "0")} ·{" "}
                  <BilingualCopy
                    content={recommendedUnit.title}
                    locale={locale}
                  />
                </h2>
                {totalItemsInRecommendation ? (
                  <p className="tabular-nums text-xs text-ink-secondary">
                    {totalItemsInRecommendation.completedItems}/
                    {totalItemsInRecommendation.totalItems}{" "}
                    {t.progressItemsLabel}
                  </p>
                ) : null}
              </>
            ) : (
              <p className="text-sm font-medium text-ink">
                {t.allUnitsCompleted}
              </p>
            )}
          </div>
          {recommendedUnit && recommendedUnit.id !== unit.id ? (
            <Link
              href={`/${locale}/learn/${recommendedUnit.slug}`}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-accent px-4 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
            >
              {t.openUnit}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : null}
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-semibold tracking-tight text-ink">
            {t.allUnitsTitle}
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary">
            {t.allUnitsDesc}
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            {sortedUnits.map((item) => {
              const itemProgress = calculateUnitProgress(
                item,
                snapshot.unitProgress[item.id],
              );
              const isCurrent = item.id === unit.id;
              return (
                <Link
                  key={item.id}
                  href={`/${locale}/learn/${item.slug}`}
                  aria-current={isCurrent ? "page" : undefined}
                  className={`flex h-full flex-col justify-between gap-3 rounded-xl border p-4 transition-colors ${
                    isCurrent
                      ? "border-accent bg-accent-soft/40"
                      : "border-border bg-surface hover:border-accent/50 hover:bg-accent-soft/25"
                  }`}
                >
                  <div className="space-y-1">
                    <p className="flex flex-wrap items-center gap-2 text-xs font-semibold text-accent">
                      <span>
                        {t.orderLabel}{" "}
                        {String(item.order).padStart(2, "0")}
                      </span>
                      {isCurrent ? (
                        <span className="rounded border border-accent/40 bg-surface px-1.5 py-0.5 text-[10px] font-semibold text-accent">
                          {t.currentUnitBadge}
                        </span>
                      ) : null}
                    </p>
                    <h3 className="text-sm font-semibold text-ink">
                      <BilingualCopy content={item.title} locale={locale} />
                    </h3>
                  </div>
                  <div className="space-y-1">
                    <div className="h-1.5 overflow-hidden rounded-full bg-elevated">
                      <div
                        className="h-full rounded-full bg-accent"
                        style={{
                          width: `${itemProgress.completionPercent}%`,
                        }}
                      />
                    </div>
                    <p className="tabular-nums text-[11px] text-ink-muted">
                      {itemProgress.completedItems}/{itemProgress.totalItems}{" "}
                      {t.progressItemsLabel}
                      {itemProgress.isCompleted ? ` · ${t.completedBadge}` : ""}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
