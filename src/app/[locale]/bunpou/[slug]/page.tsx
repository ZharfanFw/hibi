import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, Info } from "lucide-react";
import { AnnotatedText } from "@/components/AnnotatedText";
import { BilingualCopy } from "@/components/BilingualCopy";
import { LearningStatusControls } from "@/components/LearningStatusControls";
import { ReferenceBankBreadcrumb } from "@/components/ReferenceBankBreadcrumb";
import { APP_CONFIG } from "@/config/app";
import { CONTENT_BUNDLE } from "@/data/bundle";
import { buildCrossLinkMap, collectSegmentRefIds } from "@/lib/content/cross-link";
import { findGrammarBySlug, getGrammarSlug } from "@/lib/content/routes";
import { isLocale, resolveBilingual } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";

export function generateStaticParams() {
  return APP_CONFIG.locales.flatMap((locale) =>
    CONTENT_BUNDLE.grammar.map((entry) => ({
      locale,
      slug: getGrammarSlug(entry),
    })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const entry = findGrammarBySlug(CONTENT_BUNDLE, slug);
  if (!entry) return {};
  const title = resolveBilingual(entry.title, locale).text;

  return {
    title: `${entry.pattern} — ${title} · ${APP_CONFIG.name}`,
    description: resolveBilingual(entry.explanation, locale).text,
    alternates: {
      languages: {
        id: `/id/bunpou/${slug}`,
        en: `/en/bunpou/${slug}`,
      },
    },
  };
}

export default async function BunpouDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) {
    notFound();
  }
  const entry = findGrammarBySlug(CONTENT_BUNDLE, slug);
  if (!entry) {
    notFound();
  }

  const messages = getMessages(locale);
  const refIds = entry.examples.flatMap((example) =>
    collectSegmentRefIds(example.segments),
  );
  const crossLinks = buildCrossLinkMap(CONTENT_BUNDLE, refIds, locale);

  const currentIndex = CONTENT_BUNDLE.grammar.findIndex((item) => item.id === entry.id);
  const prevEntry = currentIndex > 0 ? CONTENT_BUNDLE.grammar[currentIndex - 1] : undefined;
  const nextEntry =
    currentIndex >= 0 && currentIndex < CONTENT_BUNDLE.grammar.length - 1
      ? CONTENT_BUNDLE.grammar[currentIndex + 1]
      : undefined;

  return (
    <div className="space-y-6">
      <ReferenceBankBreadcrumb
        locale={locale}
        section="bunpou"
        currentLabel={entry.pattern}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/${locale}/bunpou`}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-elevated hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          {messages.bunpou.backToIndex}
        </Link>

        <div className="flex items-center gap-2 text-xs font-medium">
          <span className="rounded-md border border-accent/40 bg-accent-soft px-2.5 py-1 text-accent">
            {entry.jlptLevel}
          </span>
          <span className="tabular-nums rounded-md border border-border-strong bg-elevated px-2.5 py-1 text-ink-secondary">
            {currentIndex + 1} / {CONTENT_BUNDLE.grammar.length}
          </span>
        </div>
      </div>

      <LearningStatusControls itemId={entry.id} locale={locale} />

      <article className="space-y-6 rounded-xl border border-border bg-surface p-5 sm:p-6">
        <header className="space-y-2 border-b border-border pb-5">
          <p className="text-xs font-medium text-ink-muted">
            {messages.bunpou.patternLabel}
          </p>
          <p className="jp-text text-3xl font-semibold tracking-tight text-accent sm:text-4xl">
            {entry.pattern}
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            <BilingualCopy content={entry.title} locale={locale} />
          </h1>
          <p className="text-xs text-ink-muted">{messages.bunpou.sourceOriginal}</p>
        </header>

        <section className="space-y-2">
          <h2 className="text-xs font-medium text-ink-muted">
            {messages.bunpou.explanationLabel}
          </h2>
          <p className="text-base leading-relaxed text-ink">
            <BilingualCopy content={entry.explanation} locale={locale} />
          </p>
        </section>

        {entry.notes ? (
          <section className="rounded-lg bg-accent-soft/45 p-4">
            <h2 className="flex items-center gap-1.5 text-xs font-medium text-accent">
              <Info className="h-3.5 w-3.5" aria-hidden="true" />
              {messages.bunpou.notesLabel}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink">
              <BilingualCopy content={entry.notes} locale={locale} />
            </p>
          </section>
        ) : null}

        <section className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
              <BookOpen className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              {messages.bunpou.examplesLabel}
            </h2>
            <p className="text-xs text-ink-muted">{messages.bunpou.popoverHint}</p>
          </div>

          <ul className="space-y-3">
            {entry.examples.map((example, idx) => (
              <li
                key={`${entry.id}-ex-${idx}`}
                className="rounded-lg bg-elevated/45 p-4 sm:p-5"
              >
                <AnnotatedText
                  segments={example.segments}
                  crossLinks={crossLinks}
                  locale={locale}
                />
                <p className="mt-2.5 text-sm font-medium text-ink">
                  <BilingualCopy content={example.translation} locale={locale} />
                </p>
              </li>
            ))}
          </ul>
        </section>
      </article>

      <nav
        aria-label={messages.bunpou.navLabel}
        className="grid grid-cols-2 gap-3"
      >
        {prevEntry ? (
          <Link
            href={`/${locale}/bunpou/${getGrammarSlug(prevEntry)}`}
            className="flex min-h-14 items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 transition-colors hover:border-accent/50 hover:bg-accent-soft"
          >
            <ArrowLeft className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-ink-muted">
                {messages.bunpou.prevGrammar}
              </p>
              <p className="jp-text truncate text-base font-medium text-ink">
                {prevEntry.pattern}
              </p>
            </div>
          </Link>
        ) : (
          <div aria-hidden="true" />
        )}

        {nextEntry ? (
          <Link
            href={`/${locale}/bunpou/${getGrammarSlug(nextEntry)}`}
            className="flex min-h-14 items-center justify-end gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-right transition-colors hover:border-accent/50 hover:bg-accent-soft"
          >
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-ink-muted">
                {messages.bunpou.nextGrammar}
              </p>
              <p className="jp-text truncate text-base font-medium text-ink">
                {nextEntry.pattern}
              </p>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
          </Link>
        ) : (
          <div aria-hidden="true" />
        )}
      </nav>
    </div>
  );
}
