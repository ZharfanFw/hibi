import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { BilingualCopy } from "@/components/BilingualCopy";
import { APP_CONFIG } from "@/config/app";
import { GRAMMAR_N5, getGrammarSlug } from "@/data/grammar-n5";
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
    title: `${messages.bunpou.title} — ${APP_CONFIG.name}`,
    description: messages.bunpou.subtitle,
    alternates: {
      languages: {
        id: "/id/bunpou",
        en: "/en/bunpou",
      },
    },
  };
}

export default async function BunpouIndexPage({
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
          {messages.bunpou.backToHub}
        </Link>

        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-wider text-accent uppercase">
            {messages.bunpou.eyebrow}
          </p>
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              {messages.bunpou.title}
            </h1>
            <span className="tabular-nums rounded-full border border-border-strong bg-elevated px-3 py-1 text-xs font-semibold text-ink-secondary">
              {GRAMMAR_N5.length} {messages.bunpou.countLabel}
            </span>
          </div>
          <p className="max-w-2xl text-base leading-relaxed text-ink-secondary">
            {messages.bunpou.subtitle}
          </p>
        </div>
      </div>

      {GRAMMAR_N5.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border-strong bg-surface p-6 text-sm text-ink-secondary">
          {messages.bunpou.emptyList}
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {GRAMMAR_N5.map((entry, idx) => (
            <Link
              key={entry.id}
              href={`/${locale}/bunpou/${getGrammarSlug(entry)}`}
              className="group flex h-full flex-col justify-between rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-accent/50 hover:bg-accent-soft/25"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="tabular-nums inline-flex h-7 w-7 items-center justify-center rounded-lg border border-accent/30 bg-accent-soft text-xs font-semibold text-accent">
                    {idx + 1}
                  </span>
                  <span className="rounded-md border border-border bg-elevated px-2 py-0.5 text-[11px] font-semibold text-ink-secondary">
                    {entry.jlptLevel}
                  </span>
                </div>

                <p className="jp-text text-xl font-semibold text-ink sm:text-2xl">
                  {entry.pattern}
                </p>

                <h2 className="text-base font-semibold tracking-tight text-ink">
                  <BilingualCopy content={entry.title} locale={locale} />
                </h2>

                <p className="line-clamp-2 text-sm leading-relaxed text-ink-secondary">
                  <BilingualCopy content={entry.explanation} locale={locale} />
                </p>
              </div>

              <div className="mt-4 flex items-center justify-end gap-1 border-t border-border pt-3 text-xs font-semibold text-accent">
                <span>{entry.examples.length} {messages.n5.itemCountUnit}</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
