import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import { BilingualCopy } from "@/components/BilingualCopy";
import { APP_CONFIG } from "@/config/app";
import { DOKKAI_N5, getDokkaiSlug } from "@/data/dokkai-n5";
import { isLocale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const messages = getMessages(locale);

  return {
    title: `${messages.dokkai.title} — ${APP_CONFIG.name}`,
    description: messages.dokkai.subtitle,
    alternates: {
      languages: {
        id: "/id/dokkai",
        en: "/en/dokkai",
      },
    },
  };
}

export default async function DokkaiIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }
  const messages = getMessages(locale);

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <Link
          href={`/${locale}/n5`}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-elevated hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          {messages.dokkai.backToHub}
        </Link>

        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-wider text-accent uppercase">
            {messages.dokkai.eyebrow}
          </p>
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              {messages.dokkai.title}
            </h1>
            <span className="tabular-nums rounded-full border border-border-strong bg-elevated px-3 py-1 text-xs font-semibold text-ink-secondary">
              {DOKKAI_N5.length} {messages.dokkai.countLabel}
            </span>
          </div>
          <p className="max-w-2xl text-base leading-relaxed text-ink-secondary">
            {messages.dokkai.subtitle}
          </p>
        </div>
      </div>

      {DOKKAI_N5.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border-strong bg-surface p-6 text-sm text-ink-secondary">
          {messages.dokkai.emptyList}
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {DOKKAI_N5.map((entry, idx) => {
            const preview = entry.segments
              .slice(0, 8)
              .map((s) => s.surface)
              .join("");

            return (
              <Link
                key={entry.id}
                href={`/${locale}/dokkai/${getDokkaiSlug(entry)}`}
                className="group flex h-full flex-col justify-between rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-accent/50 hover:bg-accent-soft/25"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-accent/30 bg-accent-soft text-accent">
                      <BookOpen className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="tabular-nums rounded-md border border-border bg-elevated px-2 py-0.5 text-[11px] font-semibold text-ink-secondary">
                      {entry.jlptLevel} · #{idx + 1}
                    </span>
                  </div>

                  <h2 className="text-lg font-semibold tracking-tight text-ink">
                    <BilingualCopy content={entry.title} locale={locale} />
                  </h2>

                  <p className="jp-text line-clamp-2 text-sm text-ink-secondary">
                    {preview}…
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs">
                  <span className="tabular-nums text-ink-muted">
                    {entry.questions.length} {messages.dokkai.questionCountUnit}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-accent">
                    {messages.n5.openList}
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
