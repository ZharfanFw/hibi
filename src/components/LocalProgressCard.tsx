"use client";

import Link from "next/link";
import { ArrowRight, HardDrive } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { getDueCardIds } from "@/lib/srs";
import { useAppPreferences } from "./AppPreferencesProvider";

export function LocalProgressCard({ locale }: { locale: Locale }) {
  const messages = getMessages(locale);
  const { status, snapshot } = useAppPreferences();

  if (status === "loading") {
    return (
      <section
        className="rounded-xl border border-border bg-surface p-5 sm:p-6"
        aria-busy="true"
        aria-label={messages.controls.preferencesLoading}
      >
        <div className="h-4 w-48 rounded bg-elevated" />
        <div className="mt-3 h-4 w-full max-w-lg rounded bg-elevated" />
        <div className="mt-4 h-16 w-full rounded-lg bg-elevated" />
      </section>
    );
  }

  if (status === "error") {
    return (
      <section className="rounded-xl border border-danger/30 bg-danger-soft/60 p-5 sm:p-6">
        <h2 className="text-base font-semibold text-danger">
          {messages.controls.preferencesErrorTitle}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
          {messages.controls.preferencesErrorInline}
        </p>
      </section>
    );
  }

  const learningCount = Object.keys(snapshot.learningStates).length;
  const srsCount = Object.keys(snapshot.srsCards).length;
  const dueCount = getDueCardIds(snapshot.srsCards).length;
  const attemptCount = snapshot.examAttempts.length;
  const wrongCount = Object.values(snapshot.wrongAnswers).filter(
    (entry) => !entry.resolved,
  ).length;
  const hasAnyProgress =
    learningCount > 0 || srsCount > 0 || attemptCount > 0 || wrongCount > 0;

  const stats = [
    { label: messages.home.statTrackedItems, value: learningCount },
    { label: messages.home.statSrsCards, value: srsCount },
    { label: messages.home.statExamAttempts, value: attemptCount },
    { label: messages.home.statWrongBank, value: wrongCount },
  ];

  return (
    <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <HardDrive
              className="h-4 w-4 text-accent"
              aria-hidden="true"
            />
            <h2 className="text-base font-semibold text-ink">
              {messages.home.storageSummaryTitle}
            </h2>
            <span className="rounded-md border border-border bg-elevated px-2 py-0.5 text-xs font-medium text-ink-secondary">
              {messages.home.storageLocalBadge}
            </span>
          </div>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary">
            {messages.home.storageSummaryBody}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/${locale}/wrong-answers`}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-strong bg-canvas px-3.5 text-xs font-semibold text-ink transition-colors hover:bg-elevated"
          >
            {messages.wrongBank.openBankLink}
            {wrongCount > 0 ? (
              <span className="tabular-nums rounded bg-danger-soft px-1.5 py-0.5 text-[11px] font-semibold text-danger">
                {wrongCount}
              </span>
            ) : null}
          </Link>
          <Link
            href={`/${locale}/review`}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-accent px-3.5 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
          >
            {messages.review.title}
            {dueCount > 0 ? (
              <span className="tabular-nums rounded bg-accent-ink/20 px-1.5 py-0.5 text-[11px]">
                {dueCount}
              </span>
            ) : null}
          </Link>
          <Link
            href={`/${locale}/progress`}
            className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-border-strong bg-canvas px-3.5 text-xs font-semibold text-ink transition-colors hover:bg-elevated"
          >
            {messages.nav.progress}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {hasAnyProgress ? (
        <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-lg border border-border bg-canvas px-4 py-3"
            >
              <dt className="text-xs font-medium text-ink-muted">
                {stat.label}
              </dt>
              <dd className="tabular-nums mt-1 text-2xl font-bold text-ink">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <div className="mt-5 rounded-lg border border-dashed border-border-strong bg-canvas px-4 py-4">
          <p className="text-sm font-medium text-ink">
            {messages.home.storageEmptyTitle}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
            {messages.home.storageEmptyBody}
          </p>
        </div>
      )}
    </section>
  );
}
