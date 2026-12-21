"use client";

import { useState } from "react";
import { CheckCircle2, History, VolumeX, XCircle } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { useAppPreferences } from "./AppPreferencesProvider";

const HISTORY_PAGE_SIZE = 10;

export function ExamAttemptHistory({
  locale,
  packageIdFilter,
}: {
  locale: Locale;
  packageIdFilter?: string;
}) {
  const messages = getMessages(locale).exams;
  const controlMessages = getMessages(locale).controls;
  const { status, snapshot } = useAppPreferences();
  const [visibleCount, setVisibleCount] = useState(HISTORY_PAGE_SIZE);

  if (status === "loading") {
    return (
      <section
        aria-busy="true"
        aria-label={controlMessages.preferencesLoading}
        className="rounded-xl border border-border bg-surface p-5 sm:p-6"
      >
        <div className="h-5 w-48 rounded bg-elevated" />
        <div className="mt-4 h-14 w-full rounded-lg bg-elevated" />
      </section>
    );
  }

  if (status === "error") {
    return (
      <section className="rounded-xl border border-danger/30 bg-danger-soft/60 p-5 sm:p-6">
        <h2 className="text-base font-semibold text-danger">
          {controlMessages.preferencesErrorTitle}
        </h2>
        <p className="mt-1 text-sm text-ink-secondary">
          {controlMessages.preferencesErrorInline}
        </p>
      </section>
    );
  }

  const attempts = packageIdFilter
    ? snapshot.examAttempts.filter((a) => a.packageId === packageIdFilter)
    : snapshot.examAttempts;

  return (
    <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
      <div className="flex items-center gap-2 border-b border-border/70 pb-3">
        <History className="h-4 w-4 text-accent" aria-hidden="true" />
        <h2 className="text-base font-semibold tracking-tight text-ink">
          {messages.historyTitle}
        </h2>
      </div>

      {attempts.length === 0 ? (
        <p className="mt-4 rounded-lg border border-dashed border-border-strong bg-elevated/45 p-4 text-sm text-ink-secondary">
          {messages.historyEmpty}
        </p>
      ) : (
        <>
          <ul className="mt-4 divide-y divide-border/70">
            {attempts.slice(0, visibleCount).map((attempt) => {
            const dateLabel = new Date(attempt.completedAt).toLocaleString(
              locale === "id" ? "id-ID" : "en-US",
              {
                dateStyle: "medium",
                timeStyle: "short",
              },
            );
            return (
              <li
                key={attempt.attemptId}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm first:pt-0 last:pb-0"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="font-semibold text-ink uppercase">
                      {attempt.examType}
                    </span>
                    <span className="text-xs text-ink-muted" aria-hidden="true">·</span>
                    <span className="text-xs font-medium text-ink-secondary">
                      {attempt.mode === "exam"
                        ? messages.historyModeExam
                        : messages.historyModePractice}
                    </span>
                    {attempt.withoutListening ? (
                      <>
                        <span className="text-xs text-ink-muted" aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-warning">
                          <VolumeX className="h-3 w-3" aria-hidden="true" />
                          {messages.withoutListeningBadge}
                        </span>
                      </>
                    ) : null}
                  </div>
                  <p className="text-xs text-ink-muted">{dateLabel}</p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span className="tabular-nums text-xs font-medium text-ink-secondary">
                    {attempt.rawCorrect}/{attempt.rawTotal}
                  </span>
                  <span className="tabular-nums text-sm font-bold text-ink">
                    {attempt.estimatedScore}/{attempt.scaleMax}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      attempt.passedEstimate
                        ? "border-success/35 bg-success-soft text-success"
                        : "border-warning/35 bg-warning-soft text-warning"
                    }`}
                  >
                    {attempt.passedEstimate ? (
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {attempt.passedEstimate
                      ? messages.resultPassed
                      : messages.resultNotPassed}
                  </span>
                </div>
              </li>
            );
          })}
          </ul>
          {attempts.length > visibleCount ? (
            <div className="mt-4 flex justify-center">
              <button
                type="button"
                onClick={() =>
                  setVisibleCount((prev) => prev + HISTORY_PAGE_SIZE)
                }
                className="inline-flex min-h-10 items-center rounded-lg border border-border-strong bg-canvas px-4 text-xs font-semibold text-ink transition-colors hover:bg-elevated"
              >
                {messages.showMoreHistory} ({attempts.length - visibleCount})
              </button>
            </div>
          ) : null}
        </>
      )}
    </section>
  );
}
