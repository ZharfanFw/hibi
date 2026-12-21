import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ClipboardCheck, Flag, Lock, VolumeX } from "lucide-react";
import { BilingualCopy } from "@/components/BilingualCopy";
import { ExamAttemptHistory } from "@/components/ExamAttemptHistory";
import { APP_CONFIG } from "@/config/app";
import { CONTENT_BUNDLE } from "@/data/bundle";
import { getExamSlug, SSW_SECTORS } from "@/data/exams";
import { defaultEntitlementChecker } from "@/lib/entitlement";
import { prepareExamSections } from "@/lib/exam-engine";
import { isLocale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const messages = getMessages(locale).exams;

  return {
    title: `${messages.hubTitle} — ${APP_CONFIG.name}`,
    description: messages.hubSubtitle,
    alternates: {
      languages: {
        id: "/id/exams",
        en: "/en/exams",
      },
    },
  };
}

export default async function ExamsHubPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const messages = getMessages(locale).exams;

  const visiblePackages = CONTENT_BUNDLE.examPackages.filter((pkg) =>
    defaultEntitlementChecker.canAccess(pkg.tier ?? "free"),
  );

  return (
    <div className="space-y-10">
      <header className="space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-medium text-accent">
          <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
          <span>{messages.eyebrow}</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          {messages.hubTitle}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary sm:text-base">
          {messages.hubSubtitle}
        </p>
      </header>

      {visiblePackages.length === 0 ? (
        <section className="rounded-xl border border-dashed border-border-strong bg-surface p-6">
          <h2 className="text-base font-semibold text-ink">
            {messages.emptyTitle}
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">{messages.emptyBody}</p>
        </section>
      ) : (
        <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {visiblePackages.map((pkg) => {
            const slug = getExamSlug(pkg);
            const totalQuestions = pkg.sections.reduce(
              (sum, sec) => sum + sec.questions.length,
              0,
            );
            const examPrep = prepareExamSections(pkg, "exam");
            const supportsFlag = pkg.sections.some((sec) => sec.allowFlag);

            return (
              <article
                key={pkg.id}
                className="flex h-full flex-col justify-between rounded-xl border border-border bg-surface p-6 transition-colors hover:border-border-strong"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-md bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent uppercase">
                      {pkg.examType}
                    </span>
                    {examPrep.withoutListening ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-warning-soft px-2.5 py-0.5 text-xs font-semibold text-warning">
                        <VolumeX className="h-3 w-3" aria-hidden="true" />
                        {messages.withoutListeningBadge}
                      </span>
                    ) : null}
                  </div>
                  {(pkg.sector || pkg.lockSectionBackNavigation || supportsFlag) ? (
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-muted">
                      {pkg.sector ? (
                        <span>
                          {messages.sectorLabel}: {pkg.sector}
                        </span>
                      ) : null}
                      {pkg.sector && (pkg.lockSectionBackNavigation || supportsFlag) ? (
                        <span aria-hidden="true">·</span>
                      ) : null}
                      {pkg.lockSectionBackNavigation ? (
                        <span className="inline-flex items-center gap-1">
                          <Lock className="h-3 w-3" aria-hidden="true" />
                          {messages.sectionLockedLabel}
                        </span>
                      ) : null}
                      {pkg.lockSectionBackNavigation && supportsFlag ? (
                        <span aria-hidden="true">·</span>
                      ) : null}
                      {supportsFlag ? (
                        <span className="inline-flex items-center gap-1">
                          <Flag className="h-3 w-3" aria-hidden="true" />
                          {messages.flagSupportedLabel}
                        </span>
                      ) : null}
                    </div>
                  ) : null}

                  <h2 className="text-xl font-bold tracking-tight text-ink">
                    <BilingualCopy content={pkg.title} locale={locale} />
                  </h2>
                  <p className="text-sm leading-relaxed text-ink-secondary">
                    <BilingualCopy content={pkg.description} locale={locale} />
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                  <div className="flex flex-wrap gap-3 text-xs text-ink-muted">
                    <span className="tabular-nums">
                      {pkg.sections.length} {messages.sectionsLabel}
                    </span>
                    <span className="tabular-nums">
                      {totalQuestions} {messages.questionsLabel}
                    </span>
                    <span className="tabular-nums">
                      0–{pkg.scaleMax}
                    </span>
                  </div>

                  <Link
                    href={`/${locale}/exams/${slug}`}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-accent px-4 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
                  >
                    {messages.openExam}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </section>
      )}

      <section className="space-y-4 rounded-xl border border-border bg-surface p-6">
        <div className="space-y-1">
          <h2 className="text-lg font-bold tracking-tight text-ink">
            {messages.sswRoadmapTitle}
          </h2>
          <p className="text-sm text-ink-secondary">
            {messages.sswRoadmapSubtitle}
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SSW_SECTORS.map((sector) => (
            <div
              key={sector.id}
              className="flex h-full flex-col justify-between rounded-lg bg-elevated/45 p-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                      sector.status === "available"
                        ? "border-success/35 bg-success-soft text-success"
                        : "border-border-strong bg-elevated text-ink-muted"
                    }`}
                  >
                    {sector.status === "available"
                      ? messages.openExam
                      : messages.comingSoonLabel}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-ink">
                  <BilingualCopy content={sector.label} locale={locale} />
                </h3>
                <p className="text-xs leading-relaxed text-ink-secondary">
                  <BilingualCopy content={sector.description} locale={locale} />
                </p>
              </div>
              {sector.status === "available" && sector.examSlug ? (
                <Link
                  href={`/${locale}/exams/${sector.examSlug}`}
                  className="mt-3 inline-flex min-h-11 items-center gap-1 text-xs font-semibold text-accent hover:text-accent-hover"
                >
                  {messages.openExam}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              ) : null}
            </div>
          ))}
        </div>
      </section>

      <ExamAttemptHistory locale={locale} />
    </div>
  );
}
