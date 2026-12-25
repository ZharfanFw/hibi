"use client";

import Link from "next/link";
import { useMemo } from "react";
import { AlertCircle, ArrowRight, BookOpen } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { computeKanaStageSummary } from "@/lib/learn-dashboard";
import { getMessages } from "@/lib/messages";
import { useAppPreferences } from "./AppPreferencesProvider";

interface KanaMasteryOverviewProps {
  locale: Locale;
  stage0Href?: string;
}

export function KanaMasteryOverview({
  locale,
  stage0Href,
}: KanaMasteryOverviewProps) {
  const messages = getMessages(locale);
  const t = messages.kana;
  const { status, snapshot } = useAppPreferences();

  const summary = useMemo(
    () =>
      status === "ready"
        ? computeKanaStageSummary(snapshot.learningStates)
        : null,
    [status, snapshot.learningStates],
  );

  const scripts = summary
    ? [
        {
          id: "hiragana",
          label: t.hiraganaMasteryLabel,
          mastered: summary.hiraganaMastered,
          total: summary.hiraganaTotal,
          learning: summary.hiraganaLearning,
          percent: summary.hiraganaPercent,
          basicMastered: summary.hiraganaBasicMastered,
          basicTotal: summary.hiraganaBasicTotal,
        },
        {
          id: "katakana",
          label: t.katakanaMasteryLabel,
          mastered: summary.katakanaMastered,
          total: summary.katakanaTotal,
          learning: summary.katakanaLearning,
          percent: summary.katakanaPercent,
          basicMastered: summary.katakanaBasicMastered,
          basicTotal: summary.katakanaBasicTotal,
        },
      ]
    : [];

  const isEmpty =
    summary !== null && summary.mastered === 0 && summary.learning === 0;

  return (
    <section
      aria-labelledby="kana-framing-title"
      className="space-y-5 rounded-xl border border-border bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1.5">
          <h2
            id="kana-framing-title"
            className="text-base font-bold tracking-tight text-ink"
          >
            {t.stage0FramingTitle}
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary">
            {t.stage0FramingBody}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          {stage0Href ? (
            <Link
              href={stage0Href}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-accent px-4 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
            >
              <span>{t.openStage0Cta}</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
          ) : null}
          <Link
            href={`/${locale}/n5#stage-0`}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-strong bg-canvas px-4 text-sm font-semibold text-ink transition-colors hover:bg-elevated"
          >
            <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.openCurriculumCta}</span>
          </Link>
        </div>
      </div>

      <div className="space-y-4 border-t border-border pt-4">
        <div className="space-y-0.5">
          <h3 className="text-sm font-bold text-ink">{t.masteryTitle}</h3>
          <p className="text-xs text-ink-secondary">{t.masterySubtitle}</p>
        </div>

        {status === "loading" ? (
          <div
            className="grid gap-4 sm:grid-cols-2"
            aria-busy="true"
            aria-label={t.masteryLoading}
          >
            {[0, 1].map((idx) => (
              <div key={idx} className="space-y-2 rounded-lg bg-elevated/45 p-4">
                <div className="h-4 w-28 rounded bg-elevated" />
                <div className="h-2 w-full rounded-full bg-surface" />
                <div className="h-3 w-36 rounded bg-elevated" />
              </div>
            ))}
          </div>
        ) : status === "error" ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-danger/30 bg-danger-soft p-3.5 text-sm text-ink-secondary"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-danger"
              aria-hidden="true"
            />
            <span>{t.masteryError}</span>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="grid gap-4 sm:grid-cols-2">
              {scripts.map((item) => (
                <div
                  key={item.id}
                  className="space-y-2 rounded-lg bg-elevated/45 p-4"
                >
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <span className="font-semibold text-ink">{item.label}</span>
                    <span className="tabular-nums text-xs text-ink-secondary">
                      <strong className="font-semibold text-ink">
                        {item.mastered}/{item.total}
                      </strong>{" "}
                      · {item.percent}%
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-valuenow={item.percent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${item.label}: ${item.mastered}/${item.total} (${item.percent}%)`}
                    className="h-2 w-full overflow-hidden rounded-full bg-surface"
                  >
                    <div
                      className={`h-full rounded-full transition-[width] duration-200 ease-out ${
                        item.total > 0 && item.mastered === item.total
                          ? "bg-success"
                          : "bg-accent"
                      }`}
                      style={{ width: `${item.percent}%` }}
                    />
                  </div>
                  <p className="tabular-nums text-xs text-ink-muted">
                    {t.basicMilestoneLabel}: {item.basicMastered}/
                    {item.basicTotal}
                    {item.learning > 0 ? (
                      <>
                        {" · "}
                        {item.learning} {t.learningCountLabel}
                      </>
                    ) : null}
                  </p>
                </div>
              ))}
            </div>

            {isEmpty ? (
              <p className="text-xs leading-relaxed text-ink-muted">
                {t.masteryEmptyHint}
              </p>
            ) : null}
          </div>
        )}
      </div>
    </section>
  );
}
