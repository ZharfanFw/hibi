import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import { AnnotatedText } from "@/components/AnnotatedText";
import { BilingualCopy } from "@/components/BilingualCopy";
import { KanaRomajiText } from "@/components/KanaRomajiText";
import { LearningStatusControls } from "@/components/LearningStatusControls";
import { ReferenceBankBreadcrumb } from "@/components/ReferenceBankBreadcrumb";
import { StrokeOrderViewer } from "@/components/StrokeOrderViewer";
import { APP_CONFIG } from "@/config/app";
import { CONTENT_BUNDLE } from "@/data/bundle";
import {
  findKanjiBySlug,
  getKanjiSlug,
  resolveContentHref,
} from "@/lib/content/routes";
import type { StrokeOrderRef } from "@/lib/content/schema";
import { isLocale, resolveBilingual } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";

export function generateStaticParams() {
  return APP_CONFIG.locales.flatMap((locale) =>
    CONTENT_BUNDLE.kanji.map((entry) => ({
      locale,
      slug: getKanjiSlug(entry),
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
  const entry = findKanjiBySlug(CONTENT_BUNDLE, slug);
  if (!entry) return {};
  const meaning = resolveBilingual(entry.meaning, locale).text;

  return {
    title: `${entry.char} (${meaning}) — Kanji ${entry.jlptLevel} · ${APP_CONFIG.name}`,
    description: `Kanji ${entry.jlptLevel} ${entry.char} — ${meaning}`,
    alternates: {
      languages: {
        id: `/id/kanji/${slug}`,
        en: `/en/kanji/${slug}`,
      },
    },
  };
}

export default async function KanjiDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) {
    notFound();
  }
  const entry = findKanjiBySlug(CONTENT_BUNDLE, slug);
  if (!entry) {
    notFound();
  }

  const messages = getMessages(locale);
  const strokeOrderRefMap = new Map(
    CONTENT_BUNDLE.strokeOrderRefs.map((ref) => [ref.id, ref]),
  );
  const strokeOrderRefs: StrokeOrderRef[] = entry.strokeOrderRefIds
    .map((id) => strokeOrderRefMap.get(id))
    .filter((ref): ref is StrokeOrderRef => ref !== undefined);

  const currentIndex = CONTENT_BUNDLE.kanji.findIndex((item) => item.id === entry.id);
  const prevEntry = currentIndex > 0 ? CONTENT_BUNDLE.kanji[currentIndex - 1] : undefined;
  const nextEntry =
    currentIndex >= 0 && currentIndex < CONTENT_BUNDLE.kanji.length - 1
      ? CONTENT_BUNDLE.kanji[currentIndex + 1]
      : undefined;

  return (
    <div className="space-y-6">
      <ReferenceBankBreadcrumb
        locale={locale}
        section="kanji"
        currentLabel={entry.char}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/${locale}/kanji`}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-elevated hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          {messages.kanji.backToIndex}
        </Link>

        <div className="flex items-center gap-2 text-xs font-medium">
          <span className="rounded-md border border-accent/40 bg-accent-soft px-2.5 py-1 text-accent">
            {entry.jlptLevel}
          </span>
          <span className="tabular-nums rounded-md border border-border-strong bg-elevated px-2.5 py-1 text-ink-secondary">
            {entry.strokeCount} {messages.kanji.strokesLabel}
          </span>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-6">
          <StrokeOrderViewer
            char={entry.char}
            strokeOrderRefs={strokeOrderRefs}
            locale={locale}
          />
        </div>

        <div className="space-y-5 lg:col-span-6">
          <LearningStatusControls itemId={entry.id} locale={locale} />
          <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-5 border-b border-border pb-5">
              <h1 className="jp-text text-7xl font-medium leading-none text-ink">
                {entry.char}
              </h1>
              <div className="space-y-1">
                <p className="text-xs font-medium text-ink-muted">
                  {messages.kanji.meaningLabel}
                </p>
                <p className="text-xl font-semibold text-ink">
                  <BilingualCopy content={entry.meaning} locale={locale} />
                </p>
                <p className="text-xs text-ink-muted">
                  {entry.sourceType === "original"
                    ? messages.kanji.sourceOriginal
                    : `${entry.sourceType.toUpperCase()} · KanjiVG SVG`}
                </p>
              </div>
            </div>

            <dl className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg bg-elevated/45 p-4">
                <dt className="text-xs font-medium text-ink-muted">
                  {messages.kanji.onyomiLabel}
                </dt>
                <dd className="jp-text mt-1 text-lg font-medium text-ink">
                  {entry.onyomi.length > 0 ? entry.onyomi.join("・") : "—"}
                </dd>
              </div>

              <div className="rounded-lg bg-elevated/45 p-4">
                <dt className="text-xs font-medium text-ink-muted">
                  {messages.kanji.kunyomiLabel}
                </dt>
                <dd className="jp-text mt-1 text-lg font-medium text-ink">
                  {entry.kunyomi.length > 0 ? entry.kunyomi.join("・") : "—"}
                </dd>
              </div>
            </dl>

            <div className="mt-5">
              <h2 className="mb-2.5 flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                <BookOpen className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                {messages.kanji.examplesLabel}
              </h2>
              <ul className="space-y-2.5">
                {entry.examples.map((example) => {
                  const href = example.refId
                    ? resolveContentHref(example.refId, locale)
                    : null;

                  const content = (
                    <>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <AnnotatedText
                          segments={[{ surface: example.word, reading: example.reading }]}
                          locale={locale}
                          textClassName="jp-text text-2xl font-medium text-ink"
                        />
                        <KanaRomajiText
                          romaji={example.romaji}
                          className="text-sm font-medium text-accent"
                        />
                      </div>
                      <div className="mt-1.5 flex items-center justify-between gap-2">
                        <p className="text-sm text-ink-secondary">
                          <BilingualCopy content={example.meaning} locale={locale} />
                        </p>
                        {href ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-accent">
                            {messages.kanji.openVocabHint}
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                        ) : null}
                      </div>
                    </>
                  );

                  return (
                    <li key={`${example.word}-${example.romaji}`}>
                      {href ? (
                        <Link
                          href={href}
                          className="block rounded-lg bg-elevated/45 p-4 transition-colors hover:bg-accent-soft/45"
                        >
                          {content}
                        </Link>
                      ) : (
                        <div className="rounded-lg bg-elevated/45 p-4">
                          {content}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>

          <nav
            aria-label={messages.kanji.navLabel}
            className="grid grid-cols-2 gap-3"
          >
            {prevEntry ? (
              <Link
                href={`/${locale}/kanji/${getKanjiSlug(prevEntry)}`}
                className="flex min-h-14 items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 transition-colors hover:border-accent/50 hover:bg-accent-soft"
              >
                <ArrowLeft className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-ink-muted">
                    {messages.kanji.prevKanji}
                  </p>
                  <p className="jp-text text-xl font-medium text-ink">
                    {prevEntry.char}
                  </p>
                </div>
              </Link>
            ) : (
              <div aria-hidden="true" />
            )}

            {nextEntry ? (
              <Link
                href={`/${locale}/kanji/${getKanjiSlug(nextEntry)}`}
                className="flex min-h-14 items-center justify-end gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-right transition-colors hover:border-accent/50 hover:bg-accent-soft"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-ink-muted">
                    {messages.kanji.nextKanji}
                  </p>
                  <p className="jp-text text-xl font-medium text-ink">
                    {nextEntry.char}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
              </Link>
            ) : (
              <div aria-hidden="true" />
            )}
          </nav>
        </div>
      </div>
    </div>
  );
}
