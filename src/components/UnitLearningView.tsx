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
  ChoukaiEntry,
  DokkaiEntry,
  GrammarEntry,
  KanjiEntry,
  LearningStage,
  LearningUnit,
  VocabEntry,
} from "@/lib/content/schema";
import { resolveContentHref } from "@/lib/content/routes";
import type { Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { resolveStageScaffolding } from "@/lib/scaffolding";
import {
  calculateUnitProgress,
  getUnitBonusVocabIds,
  getUnitCoreVocabIds,
  recommendNextUnit,
  type MiniCheckResult,
} from "@/lib/unit-progress";
import { useAppPreferences } from "./AppPreferencesProvider";
import { BilingualCopy } from "./BilingualCopy";

interface UnitLearningViewProps {
  locale: Locale;
  unit: LearningUnit;
  stage?: LearningStage;
  kanji: readonly KanjiEntry[];
  vocab: readonly VocabEntry[];
  grammar: readonly GrammarEntry[];
  dokkai: readonly DokkaiEntry[];
  choukai?: readonly ChoukaiEntry[];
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
      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft/80 text-accent">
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
  stage,
  kanji,
  vocab,
  grammar,
  dokkai,
  choukai = [],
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

  const [romajiOverride, setRomajiOverride] = useState<boolean | undefined>(
    undefined,
  );
  const [furiganaOverride, setFuriganaOverride] = useState<boolean | undefined>(
    undefined,
  );
  const [dialogueRegister, setDialogueRegister] = useState<"polite" | "casual">(
    "polite",
  );
  const scaffolding = resolveStageScaffolding(stage, {
    showRomaji: romajiOverride,
    showFurigana: furiganaOverride,
  });

  const coreVocabIdSet = new Set(getUnitCoreVocabIds(unit));
  const bonusVocabIdSet = new Set(getUnitBonusVocabIds(unit));
  const coreVocab =
    unit.coreVocabIds && unit.coreVocabIds.length > 0
      ? vocab.filter((entry) => coreVocabIdSet.has(entry.id))
      : vocab.filter((entry) => !bonusVocabIdSet.has(entry.id));
  const bonusVocab =
    bonusVocabIdSet.size > 0
      ? vocab.filter(
          (entry) =>
            bonusVocabIdSet.has(entry.id) && !coreVocabIdSet.has(entry.id),
        )
      : [];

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
        <span className="text-xs font-medium text-ink-muted">
          {t.eyebrow}
        </span>
      </div>

      <header className="space-y-4 rounded-xl border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-muted">
              <span className="font-medium text-accent">
                {unit.unitKind === "review"
                  ? "Review Unit"
                  : `${t.orderLabel} ${String(unit.order).padStart(2, "0")}`}{" "}
                · {unit.level}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {unit.estimatedMinutes} {t.minutesLabel}
              </span>
              {progress.isCompleted ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 font-medium text-success">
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
            {unit.canDo ? (
              <p className="text-sm font-medium text-ink">
                {locale === "id" ? "Target: " : "Can-do: "}
                <BilingualCopy content={unit.canDo} locale={locale} />
              </p>
            ) : null}
            {unit.storyOpener ? (
              <div className="rounded-lg bg-elevated/45 p-3 text-sm leading-relaxed text-ink-secondary">
                <BilingualCopy content={unit.storyOpener} locale={locale} />
              </div>
            ) : null}
            {unit.prerequisiteUnitIds && unit.prerequisiteUnitIds.length > 0 ? (
              <p className="text-xs text-ink-muted">
                {locale === "id" ? "Prasyarat disarankan: " : "Suggested prerequisite: "}
                {unit.prerequisiteUnitIds.join(", ")}
              </p>
            ) : null}
            {stage ? (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs font-medium text-ink-muted">
                  Stage {stage.order} · {locale === "id" ? "Bantuan baca:" : "Reading aids:"}
                </span>
                <button
                  type="button"
                  aria-pressed={scaffolding.showRomaji}
                  onClick={() => setRomajiOverride(!scaffolding.showRomaji)}
                  className={`inline-flex min-h-11 items-center rounded-lg border px-3 text-xs font-semibold transition-colors ${
                    scaffolding.showRomaji
                      ? "border-accent/40 bg-accent-soft text-accent"
                      : "border-border bg-canvas text-ink-secondary hover:text-ink"
                  }`}
                >
                  Romaji: {scaffolding.showRomaji ? "ON" : "OFF"}
                </button>
                <button
                  type="button"
                  aria-pressed={scaffolding.showFurigana}
                  onClick={() => setFuriganaOverride(!scaffolding.showFurigana)}
                  className={`inline-flex min-h-11 items-center rounded-lg border px-3 text-xs font-semibold transition-colors ${
                    scaffolding.showFurigana
                      ? "border-accent/40 bg-accent-soft text-accent"
                      : "border-border bg-canvas text-ink-secondary hover:text-ink"
                  }`}
                >
                  Furigana: {scaffolding.showFurigana ? "ON" : "OFF"}
                </button>
              </div>
            ) : null}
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

      {unit.unitKind === "review" && unit.reviewSummary ? (
        <section className="space-y-4 rounded-xl border border-border bg-surface p-5 sm:p-6">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold tracking-tight text-ink">
              {locale === "id"
                ? "Peta Pola & Pasangan Rancu"
                : "Pattern Map & Confused Pairs"}
            </h2>
            <p className="text-sm text-ink-secondary">
              {locale === "id"
                ? "Ringkasan cepat untuk menyatukan seluruh pola pada stage ini."
                : "A concise recap to consolidate every pattern in this stage."}
            </p>
          </div>
          <ul className="list-disc space-y-1.5 pl-5 text-sm text-ink-secondary">
            {unit.reviewSummary.patternMap.map((item, idx) => (
              <li key={idx}>
                <BilingualCopy content={item} locale={locale} />
              </li>
            ))}
          </ul>
          {unit.reviewSummary.confusedPairs.length > 0 ? (
            <div className="grid gap-3 pt-2 sm:grid-cols-2">
              {unit.reviewSummary.confusedPairs.map((pair, idx) => (
                <div
                  key={idx}
                  className="space-y-2 rounded-lg bg-elevated/45 p-4"
                >
                  <h3 className="text-sm font-semibold text-ink">
                    <BilingualCopy content={pair.title} locale={locale} />
                  </h3>
                  <ul className="space-y-1 text-xs text-ink-secondary">
                    {pair.items.map((item, itemIdx) => (
                      <li key={itemIdx}>
                        <BilingualCopy content={item} locale={locale} />
                      </li>
                    ))}
                  </ul>
                  <p className="border-t border-border pt-2 text-xs text-ink-muted">
                    <BilingualCopy content={pair.tip} locale={locale} />
                  </p>
                </div>
              ))}
            </div>
          ) : null}
        </section>
      ) : null}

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
                        className="jp-text flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-stamp/30 bg-stamp/10 text-2xl font-bold text-stamp"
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

      {coreVocab.length > 0 ? (
        <section className="space-y-4">
          <SectionHeading
            icon={BookOpen}
            title={
              bonusVocab.length > 0
                ? locale === "id"
                  ? "Kosakata Inti (Core Vocabulary)"
                  : "Core Vocabulary"
                : t.sectionVocab
            }
            description={t.sectionVocabDesc}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            {coreVocab.map((entry) => {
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
                        {scaffolding.showFurigana ? entry.reading : null}
                        {scaffolding.showFurigana && scaffolding.showRomaji
                          ? " · "
                          : null}
                        {scaffolding.showRomaji ? entry.romaji : null}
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

          {bonusVocab.length > 0 ? (
            <div className="space-y-3 border-t border-border pt-4">
              <h3 className="text-base font-semibold text-ink">
                {locale === "id"
                  ? "Kosakata Bonus (Bonus Vocabulary)"
                  : "Bonus Vocabulary"}
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {bonusVocab.map((entry) => {
                  const relatedHref = resolveContentHref(entry.id, locale);
                  return (
                    <article
                      key={entry.id}
                      className="flex flex-col justify-between gap-3 rounded-lg bg-elevated/45 p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 space-y-1">
                          <p className="jp-text text-base font-semibold text-ink">
                            {entry.word}
                          </p>
                          <p className="text-xs text-ink-secondary">
                            {scaffolding.showFurigana ? entry.reading : null}
                            {scaffolding.showFurigana && scaffolding.showRomaji
                              ? " · "
                              : null}
                            {scaffolding.showRomaji ? entry.romaji : null}
                          </p>
                          <p className="text-sm text-ink-secondary">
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
                          <ArrowRight
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        </Link>
                      ) : null}
                    </article>
                  );
                })}
              </div>
            </div>
          ) : null}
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
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="jp-text text-base font-semibold text-accent">
                          {entry.pattern}
                        </p>
                        {entry.isBridge ? (
                          <span className="rounded-full bg-elevated px-2.5 py-0.5 text-xs font-medium text-ink-secondary">
                            Bridge Pattern (N5→N4)
                          </span>
                        ) : null}
                      </div>
                      <h3 className="text-base font-semibold text-ink">
                        <BilingualCopy content={entry.title} locale={locale} />
                      </h3>
                      <p className="text-sm leading-relaxed text-ink-secondary">
                        <BilingualCopy
                          content={entry.explanation}
                          locale={locale}
                        />
                      </p>
                      {entry.formation ? (
                        <p className="rounded-lg bg-elevated/45 px-3 py-2 text-xs text-ink-secondary">
                          <strong className="font-semibold text-ink">
                            {locale === "id" ? "Pembentukan: " : "Formation: "}
                          </strong>
                          <BilingualCopy
                            content={entry.formation}
                            locale={locale}
                          />
                        </p>
                      ) : null}
                      {entry.commonMistakes && entry.commonMistakes.length > 0 ? (
                        <div className="space-y-1.5 rounded-lg bg-elevated/45 p-3 text-xs">
                          <p className="font-semibold text-ink">
                            {locale === "id"
                              ? "Jebakan Umum"
                              : "Common Mistakes"}
                          </p>
                          {entry.commonMistakes.map((mistake, mIdx) => (
                            <div key={mIdx} className="space-y-0.5 text-ink-secondary">
                              <p>
                                <span className="font-semibold text-danger">×</span>{" "}
                                <span className="jp-text">{mistake.wrong}</span>
                                {" → "}
                                <span className="font-semibold text-success">○</span>{" "}
                                <span className="jp-text">{mistake.right}</span>
                              </p>
                              <p className="text-ink-muted">
                                <BilingualCopy
                                  content={mistake.explanation}
                                  locale={locale}
                                />
                              </p>
                            </div>
                          ))}
                        </div>
                      ) : null}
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
                  <div className="rounded-lg bg-elevated/45 p-4">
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

      {unit.dialogues && unit.dialogues.length > 0 ? (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <h2 className="text-xl font-semibold tracking-tight text-ink">
              {locale === "id" ? "Dialog Kontekstual" : "Contextual Dialogue"}
            </h2>
            {unit.dialogues.some((d) => d.register === "polite") &&
            unit.dialogues.some((d) => d.register === "casual") ? (
              <div className="flex items-center gap-1 rounded-lg bg-elevated p-1">
                {(["polite", "casual"] as const).map((register) => (
                  <button
                    key={register}
                    type="button"
                    aria-pressed={dialogueRegister === register}
                    onClick={() => setDialogueRegister(register)}
                    className={`min-h-11 rounded-md px-3 text-xs font-semibold transition-colors ${
                      dialogueRegister === register
                        ? "bg-surface text-ink"
                        : "text-ink-secondary hover:text-ink"
                    }`}
                  >
                    {register === "polite"
                      ? locale === "id"
                        ? "Sopan (です/ます)"
                        : "Polite"
                      : locale === "id"
                        ? "Kasual (普通形)"
                        : "Casual"}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
          <div className="space-y-3">
            {unit.dialogues
              .filter(
                (dialogue) =>
                  !unit.dialogues?.some((d) => d.register === dialogueRegister) ||
                  dialogue.register === dialogueRegister,
              )
              .map((dialogue) => (
                <article
                  key={dialogue.id}
                  className="space-y-3 rounded-xl border border-border bg-surface p-4 sm:p-5"
                >
                  <div className="space-y-1">
                    <h3 className="text-base font-semibold text-ink">
                      <BilingualCopy content={dialogue.title} locale={locale} />
                    </h3>
                    <p className="text-xs text-ink-secondary">
                      <BilingualCopy content={dialogue.context} locale={locale} />
                    </p>
                  </div>
                  <div className="space-y-2.5 border-t border-border pt-3">
                    {dialogue.turns.map((turn, tIdx) => (
                      <div key={tIdx} className="space-y-0.5 text-sm">
                        <p className="jp-text text-ink">
                          <span className="mr-2 font-semibold text-accent">
                            {turn.speaker}:
                          </span>
                          {turn.segments.map((seg) => seg.surface).join("")}
                        </p>
                        <p className="text-xs text-ink-secondary">
                          <BilingualCopy
                            content={turn.translation}
                            locale={locale}
                          />
                        </p>
                      </div>
                    ))}
                  </div>
                </article>
              ))}
          </div>
        </section>
      ) : null}

      {choukai.length > 0 ? (
        <section className="space-y-4">
          <SectionHeading
            icon={Sparkles}
            title={locale === "id" ? "Latihan Mendengar (Choukai)" : "Listening Practice (Choukai)"}
            description={
              locale === "id"
                ? "Dengarkan percakapan singkat yang terhubung langsung dengan unit ini."
                : "Listen to short dialogues tied directly to this unit."
            }
          />
          <div className="space-y-3">
            {choukai.map((item) => (
              <article
                key={item.id}
                className="space-y-3 rounded-xl border border-border bg-surface p-4 sm:p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <h3 className="text-base font-semibold text-ink">
                      <BilingualCopy content={item.title} locale={locale} />
                    </h3>
                    <p className="text-xs text-ink-secondary">
                      <BilingualCopy content={item.context} locale={locale} />
                    </p>
                  </div>
                  <UnitItemCompleteButton
                    locale={locale}
                    unit={unit}
                    itemId={item.id}
                    completed={completedSet.has(item.id)}
                  />
                </div>
                {item.audio.url ? (
                  <audio controls preload="none" className="w-full" src={item.audio.url} />
                ) : null}
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {unit.cultureNote ? (
        <section className="rounded-xl border border-border bg-surface p-5">
          <h2 className="text-base font-semibold text-ink">
            {locale === "id"
              ? "Catatan Budaya & Pembelajar Indonesia"
              : "Culture & Learner Note"}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            <BilingualCopy content={unit.cultureNote} locale={locale} />
          </p>
        </section>
      ) : null}

      <section className="space-y-4">
        <SectionHeading
          icon={HelpCircle}
          title={t.sectionMiniCheck}
          description={t.sectionMiniCheckDesc}
        />

        <div className="space-y-5 rounded-xl border border-border bg-surface p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
            <span className="tabular-nums text-xs font-medium text-ink-secondary">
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

          <div className="divide-y divide-border/70">
            {unit.miniCheck.map((question, questionIndex) => {
              const selectedOptionId = answers[question.id];

              return (
                <article
                  key={question.id}
                  className="py-5 first:pt-1 last:pb-1"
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
                          className={`flex min-h-12 w-full items-center gap-3 rounded-lg border px-3.5 py-2.5 text-left text-sm font-medium transition-colors disabled:cursor-default ${optionStyle}`}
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
                        <p className="text-xs font-medium text-ink-muted">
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
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-accent/35 bg-accent-soft/30 p-5">
          <div className="min-w-0 space-y-1">
            <p className="text-xs font-medium text-accent">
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
