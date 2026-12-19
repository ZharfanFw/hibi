import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { BilingualCopy } from "@/components/BilingualCopy";
import { APP_CONFIG } from "@/config/app";
import { KANJI_N5, getKanjiSlug } from "@/data/kanji-n5";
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
    title: `${messages.kanji.title} — ${APP_CONFIG.name}`,
    description: messages.kanji.subtitle,
    alternates: {
      languages: {
        id: "/id/kanji",
        en: "/en/kanji",
      },
    },
  };
}

export default async function KanjiIndexPage({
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
          {messages.kanji.backToHub}
        </Link>

        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-wider text-accent uppercase">
            {messages.kanji.eyebrow}
          </p>
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              {messages.kanji.title}
            </h1>
            <span className="tabular-nums text-xs font-semibold text-ink-secondary">
              {KANJI_N5.length} {messages.kanji.countLabel}
            </span>
          </div>
          <p className="max-w-2xl text-base leading-relaxed text-ink-secondary">
            {messages.kanji.subtitle}
          </p>
        </div>
      </div>

      {KANJI_N5.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border-strong bg-surface p-6 text-sm text-ink-secondary">
          {messages.kanji.emptyList}
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {KANJI_N5.map((entry) => {
            const slug = getKanjiSlug(entry);
            return (
              <Link
                key={entry.id}
                href={`/${locale}/kanji/${slug}`}
                className="group flex flex-col justify-between rounded-xl border border-border bg-surface p-4 transition-colors hover:border-accent/60 hover:bg-accent-soft/40"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="jp-text text-5xl font-medium leading-none text-ink transition-colors group-hover:text-accent">
                    {entry.char}
                  </span>
                  <span className="tabular-nums rounded bg-elevated px-1.5 py-0.5 text-[11px] font-medium text-ink-muted">
                    {entry.strokeCount}
                  </span>
                </div>

                <div className="mt-4 space-y-1">
                  <p className="text-sm font-semibold leading-snug text-ink">
                    <BilingualCopy content={entry.meaning} locale={locale} />
                  </p>
                  <p className="jp-text truncate text-xs text-ink-secondary">
                    {entry.kunyomi[0] ?? entry.onyomi[0]}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
