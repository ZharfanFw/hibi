import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import { AnnotatedText } from "@/components/AnnotatedText";
import { AudioSlot } from "@/components/AudioSlot";
import { BilingualCopy } from "@/components/BilingualCopy";
import { ConjugationTableCard } from "@/components/ConjugationTableCard";
import { LearningStatusControls } from "@/components/LearningStatusControls";
import { ReferenceBankBreadcrumb } from "@/components/ReferenceBankBreadcrumb";
import { VocabHeaderTerm } from "@/components/VocabHeaderTerm";
import { APP_CONFIG } from "@/config/app";
import { CONTENT_BUNDLE } from "@/data/bundle";
import { conjugateVocab } from "@/lib/conjugation";
import { findVocabBySlug, getVocabSlug } from "@/lib/content/routes";
import { isLocale, resolveBilingual } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";

export function generateStaticParams() {
  return APP_CONFIG.locales.flatMap((locale) =>
    CONTENT_BUNDLE.vocab.map((entry) => ({
      locale,
      slug: getVocabSlug(entry),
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
  const entry = findVocabBySlug(CONTENT_BUNDLE, slug);
  if (!entry) return {};
  const meaning = resolveBilingual(entry.meaning, locale).text;

  return {
    title: `${entry.word} (${entry.reading}) — ${meaning} · ${APP_CONFIG.name}`,
    description: `${entry.word} (${entry.romaji}) — ${meaning}`,
    alternates: {
      languages: {
        id: `/id/vocab/${slug}`,
        en: `/en/vocab/${slug}`,
      },
    },
  };
}

export default async function VocabDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) {
    notFound();
  }
  const entry = findVocabBySlug(CONTENT_BUNDLE, slug);
  if (!entry) {
    notFound();
  }

  const messages = getMessages(locale);
  const conjugationTable = conjugateVocab(entry);

  const currentIndex = CONTENT_BUNDLE.vocab.findIndex((item) => item.id === entry.id);
  const prevEntry = currentIndex > 0 ? CONTENT_BUNDLE.vocab[currentIndex - 1] : undefined;
  const nextEntry =
    currentIndex >= 0 && currentIndex < CONTENT_BUNDLE.vocab.length - 1
      ? CONTENT_BUNDLE.vocab[currentIndex + 1]
      : undefined;

  return (
    <div className="space-y-6">
      <ReferenceBankBreadcrumb
        locale={locale}
        section="vocab"
        currentLabel={entry.word}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/${locale}/vocab`}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-elevated hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          {messages.vocab.backToIndex}
        </Link>

        <div className="flex items-center gap-2 text-xs font-medium">
          <span className="rounded-md border border-accent/40 bg-accent-soft px-2.5 py-1 text-accent">
            {entry.jlptLevel}
          </span>
          <span className="rounded-md border border-border-strong bg-elevated px-2.5 py-1 text-ink-secondary">
            {messages.vocab.posLabels[entry.partOfSpeech]}
          </span>
        </div>
      </div>

      <LearningStatusControls itemId={entry.id} locale={locale} />

      <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-6 border-b border-border pb-5">
          <VocabHeaderTerm
            word={entry.word}
            reading={entry.reading}
            romaji={entry.romaji}
          />

          <div className="space-y-1 sm:text-right">
            <p className="text-xs font-medium text-ink-muted">
              {messages.vocab.meaningLabel}
            </p>
            <p className="text-2xl font-semibold text-ink">
              <BilingualCopy content={entry.meaning} locale={locale} />
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-5">
          <div>
            <h2 className="mb-2.5 flex items-center gap-1.5 text-xs font-medium text-ink-muted">
              <BookOpen className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              {messages.vocab.exampleLabel}
            </h2>
            <ul className="space-y-3">
              {entry.examples.map((example, idx) => (
                <li
                  key={`${entry.id}-ex-${idx}`}
                  className="rounded-lg bg-elevated/45 p-4 sm:p-5"
                >
                  <AnnotatedText segments={example.segments} locale={locale} />
                  <p className="mt-2.5 text-sm font-medium text-ink">
                    <BilingualCopy content={example.translation} locale={locale} />
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <AudioSlot
            audio={entry.audio}
            locale={locale}
            label={messages.vocab.audioLabel}
          />
        </div>
      </section>

      {conjugationTable ? (
        <ConjugationTableCard table={conjugationTable} locale={locale} />
      ) : null}

      <nav
        aria-label={messages.vocab.navLabel}
        className="grid grid-cols-2 gap-3"
      >
        {prevEntry ? (
          <Link
            href={`/${locale}/vocab/${getVocabSlug(prevEntry)}`}
            className="flex min-h-14 items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 transition-colors hover:border-accent/50 hover:bg-accent-soft"
          >
            <ArrowLeft className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-ink-muted">
                {messages.vocab.prevVocab}
              </p>
              <p className="jp-text truncate text-lg font-medium text-ink">
                {prevEntry.word}
              </p>
            </div>
          </Link>
        ) : (
          <div aria-hidden="true" />
        )}

        {nextEntry ? (
          <Link
            href={`/${locale}/vocab/${getVocabSlug(nextEntry)}`}
            className="flex min-h-14 items-center justify-end gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-right transition-colors hover:border-accent/50 hover:bg-accent-soft"
          >
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-ink-muted">
                {messages.vocab.nextVocab}
              </p>
              <p className="jp-text truncate text-lg font-medium text-ink">
                {nextEntry.word}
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
