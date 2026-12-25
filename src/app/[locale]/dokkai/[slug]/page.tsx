import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import { AnnotatedText } from "@/components/AnnotatedText";
import { BilingualCopy } from "@/components/BilingualCopy";
import { ChoukaiSlotCard } from "@/components/ChoukaiSlotCard";
import { DokkaiQuizCard } from "@/components/DokkaiQuizCard";
import { DokkaiTranslationToggle } from "@/components/DokkaiTranslationToggle";
import { ReferenceBankBreadcrumb } from "@/components/ReferenceBankBreadcrumb";
import { APP_CONFIG } from "@/config/app";
import { CONTENT_BUNDLE } from "@/data/bundle";
import { buildCrossLinkMap, collectSegmentRefIds } from "@/lib/content/cross-link";
import { findDokkaiBySlug, getDokkaiSlug } from "@/lib/content/routes";
import { isLocale, resolveBilingual } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";

export function generateStaticParams() {
  return APP_CONFIG.locales.flatMap((locale) =>
    CONTENT_BUNDLE.dokkai.map((entry) => ({
      locale,
      slug: getDokkaiSlug(entry),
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
  const entry = findDokkaiBySlug(CONTENT_BUNDLE, slug);
  if (!entry) return {};
  const title = resolveBilingual(entry.title, locale).text;

  return {
    title: `${title} — Dokkai ${entry.jlptLevel} · ${APP_CONFIG.name}`,
    description: resolveBilingual(entry.translation, locale).text,
    alternates: {
      languages: {
        id: `/id/dokkai/${slug}`,
        en: `/en/dokkai/${slug}`,
      },
    },
  };
}

export default async function DokkaiDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) {
    notFound();
  }
  const entry = findDokkaiBySlug(CONTENT_BUNDLE, slug);
  if (!entry) {
    notFound();
  }

  const messages = getMessages(locale);
  const refIds = collectSegmentRefIds(entry.segments);
  const crossLinks = buildCrossLinkMap(CONTENT_BUNDLE, refIds, locale);

  const currentIndex = CONTENT_BUNDLE.dokkai.findIndex((item) => item.id === entry.id);
  const titleText = resolveBilingual(entry.title, locale).text;
  const prevEntry = currentIndex > 0 ? CONTENT_BUNDLE.dokkai[currentIndex - 1] : undefined;
  const nextEntry =
    currentIndex >= 0 && currentIndex < CONTENT_BUNDLE.dokkai.length - 1
      ? CONTENT_BUNDLE.dokkai[currentIndex + 1]
      : undefined;

  return (
    <div className="space-y-6">
      <ReferenceBankBreadcrumb
        locale={locale}
        section="dokkai"
        currentLabel={titleText}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/${locale}/dokkai`}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-elevated hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          {messages.dokkai.backToIndex}
        </Link>

        <div className="flex items-center gap-2 text-xs font-medium">
          <span className="rounded-md border border-accent/40 bg-accent-soft px-2.5 py-1 text-accent">
            {entry.jlptLevel}
          </span>
          <span className="tabular-nums rounded-md border border-border-strong bg-elevated px-2.5 py-1 text-ink-secondary">
            {entry.questions.length} {messages.dokkai.questionCountUnit}
          </span>
        </div>
      </div>

      <article className="space-y-5 rounded-xl border border-border bg-surface p-5 sm:p-6">
        <header className="space-y-1.5 border-b border-border pb-4">
          <p className="text-xs font-medium text-accent">
            {messages.dokkai.passageLabel}
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            <BilingualCopy content={entry.title} locale={locale} />
          </h1>
          <p className="text-xs text-ink-muted">{messages.dokkai.sourceOriginal}</p>
        </header>

        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs text-ink-muted">
            <BookOpen className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>{messages.dokkai.popoverHint}</span>
          </div>
          <div className="rounded-lg bg-elevated/45 p-5 sm:p-6">
            <AnnotatedText
              segments={entry.segments}
              crossLinks={crossLinks}
              locale={locale}
              textClassName="jp-text text-xl font-medium text-ink sm:text-2xl"
              romajiClassName="mt-4 border-t border-border pt-3 text-sm leading-relaxed text-ink-secondary"
            />
          </div>
        </div>

        <DokkaiTranslationToggle translation={entry.translation} locale={locale} />

        {entry.audio ? (
          <ChoukaiSlotCard
            audio={entry.audio}
            locale={locale}
          />
        ) : null}
      </article>

      <DokkaiQuizCard questions={entry.questions} locale={locale} />

      <nav
        aria-label={messages.dokkai.navLabel}
        className="grid grid-cols-2 gap-3"
      >
        {prevEntry ? (
          <Link
            href={`/${locale}/dokkai/${getDokkaiSlug(prevEntry)}`}
            className="flex min-h-14 items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 transition-colors hover:border-accent/50 hover:bg-accent-soft"
          >
            <ArrowLeft className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-ink-muted">
                {messages.dokkai.prevDokkai}
              </p>
              <p className="truncate text-sm font-medium text-ink">
                <BilingualCopy content={prevEntry.title} locale={locale} />
              </p>
            </div>
          </Link>
        ) : (
          <div aria-hidden="true" />
        )}

        {nextEntry ? (
          <Link
            href={`/${locale}/dokkai/${getDokkaiSlug(nextEntry)}`}
            className="flex min-h-14 items-center justify-end gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-right transition-colors hover:border-accent/50 hover:bg-accent-soft"
          >
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-ink-muted">
                {messages.dokkai.nextDokkai}
              </p>
              <p className="truncate text-sm font-medium text-ink">
                <BilingualCopy content={nextEntry.title} locale={locale} />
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
