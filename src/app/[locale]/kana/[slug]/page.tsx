import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import { AudioSlot } from "@/components/AudioSlot";
import { BilingualCopy } from "@/components/BilingualCopy";
import { KanaRomajiText } from "@/components/KanaRomajiText";
import { LearningStatusControls } from "@/components/LearningStatusControls";
import { ReferenceBankBreadcrumb } from "@/components/ReferenceBankBreadcrumb";
import { StrokeOrderViewer } from "@/components/StrokeOrderViewer";
import { APP_CONFIG } from "@/config/app";
import {
  ALL_KANA,
  getKanaByScript,
  getKanaBySlug,
  getKanaSlug,
} from "@/data/kana";
import { STROKE_ORDER_REF_MAP } from "@/data/stroke-order-refs";
import type { KanaCategory, StrokeOrderRef } from "@/lib/content/schema";
import { isLocale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";

export function generateStaticParams() {
  return APP_CONFIG.locales.flatMap((locale) =>
    ALL_KANA.map((item) => ({
      locale,
      slug: getKanaSlug(item),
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
  const entry = getKanaBySlug(slug);
  if (!entry) return {};
  const messages = getMessages(locale);
  const scriptLabel =
    entry.script === "hiragana"
      ? messages.kana.scriptHiragana
      : messages.kana.scriptKatakana;

  return {
    title: `${entry.char} (${entry.romaji}) — ${scriptLabel} · ${APP_CONFIG.name}`,
    description: `${scriptLabel} ${entry.char} (${entry.romaji}) — ${messages.kana.viewerTitle}`,
    alternates: {
      languages: {
        id: `/id/kana/${slug}`,
        en: `/en/kana/${slug}`,
      },
    },
  };
}

function getCategoryLabel(
  category: KanaCategory,
  messages: ReturnType<typeof getMessages>,
): string {
  switch (category) {
    case "basic":
      return messages.kana.categoryBasic;
    case "dakuten":
      return messages.kana.categoryDakuten;
    case "handakuten":
      return messages.kana.categoryHandakuten;
    case "yoon":
      return messages.kana.categoryYoon;
  }
}

export default async function KanaDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) {
    notFound();
  }
  const entry = getKanaBySlug(slug);
  if (!entry) {
    notFound();
  }

  const messages = getMessages(locale);
  const scriptLabel =
    entry.script === "hiragana"
      ? messages.kana.scriptHiragana
      : messages.kana.scriptKatakana;
  const categoryLabel = getCategoryLabel(entry.category, messages);

  const strokeOrderRefs: StrokeOrderRef[] = entry.strokeOrderRefIds
    .map((id) => STROKE_ORDER_REF_MAP.get(id))
    .filter((ref): ref is StrokeOrderRef => ref !== undefined);

  const totalStrokes = strokeOrderRefs.reduce(
    (sum, ref) => sum + ref.strokeCount,
    0,
  );

  const siblings = getKanaByScript(entry.script);
  const currentIndex = siblings.findIndex((item) => item.id === entry.id);
  const prevEntry = currentIndex > 0 ? siblings[currentIndex - 1] : undefined;
  const nextEntry =
    currentIndex >= 0 && currentIndex < siblings.length - 1
      ? siblings[currentIndex + 1]
      : undefined;

  const backHref =
    entry.script === "katakana"
      ? `/${locale}/kana?script=katakana`
      : `/${locale}/kana`;

  return (
    <div className="space-y-6">
      <ReferenceBankBreadcrumb
        locale={locale}
        section="kana"
        currentLabel={entry.char}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={backHref}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-elevated hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          {messages.kana.backToChart}
        </Link>

        <div className="flex items-center gap-2 text-xs font-medium">
          <span className="rounded-md border border-accent/40 bg-accent-soft px-2.5 py-1 text-accent">
            {scriptLabel}
          </span>
          <span className="rounded-md border border-border-strong bg-elevated px-2.5 py-1 text-ink-secondary">
            {categoryLabel}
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
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
              <div className="flex items-baseline gap-4">
                <h1 className="jp-text text-6xl font-medium leading-none text-ink sm:text-7xl">
                  {entry.char}
                </h1>
                <KanaRomajiText
                  romaji={entry.romaji}
                  className="text-2xl font-semibold tracking-tight text-accent sm:text-3xl"
                />
              </div>

              <p className="tabular-nums rounded-md border border-border bg-elevated px-3 py-1.5 text-xs font-semibold text-ink-secondary">
                {totalStrokes} {messages.kana.strokesLabel}
              </p>
            </div>

            <div className="mt-5 space-y-5">
              <div>
                <h2 className="mb-2 flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                  <BookOpen className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  {messages.kana.exampleLabel}
                </h2>
                <ul className="space-y-2.5">
                  {entry.examples.map((example) => (
                    <li
                      key={`${example.word}-${example.romaji}`}
                      className="rounded-lg bg-elevated/45 p-4"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="jp-text text-2xl font-medium text-ink">
                          {example.word}
                        </span>
                        <KanaRomajiText
                          romaji={example.romaji}
                          className="text-sm font-medium text-ink-secondary"
                        />
                      </div>
                      <p className="mt-1.5 text-sm text-ink-secondary">
                        <BilingualCopy content={example.meaning} locale={locale} />
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              {entry.note ? (
                <div className="rounded-lg bg-accent-soft/60 p-4">
                  <h2 className="text-xs font-medium text-accent">
                    {messages.kana.noteLabel}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink">
                    <BilingualCopy content={entry.note} locale={locale} />
                  </p>
                </div>
              ) : null}

              <AudioSlot audio={entry.audio} locale={locale} />
            </div>
          </section>

          <nav
            aria-label={`${messages.kana.charNavLabel} ${scriptLabel}`}
            className="grid grid-cols-2 gap-3"
          >
            {prevEntry ? (
              <Link
                href={`/${locale}/kana/${getKanaSlug(prevEntry)}`}
                className="flex min-h-14 items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 transition-colors hover:border-accent/50 hover:bg-accent-soft"
              >
                <ArrowLeft className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-ink-muted">
                    {messages.kana.prevChar}
                  </p>
                  <p className="flex items-baseline gap-1.5">
                    <span className="jp-text text-lg font-medium text-ink">
                      {prevEntry.char}
                    </span>
                    <KanaRomajiText
                      romaji={prevEntry.romaji}
                      className="text-xs text-ink-secondary"
                    />
                  </p>
                </div>
              </Link>
            ) : (
              <div aria-hidden="true" />
            )}

            {nextEntry ? (
              <Link
                href={`/${locale}/kana/${getKanaSlug(nextEntry)}`}
                className="flex min-h-14 items-center justify-end gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-right transition-colors hover:border-accent/50 hover:bg-accent-soft"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-ink-muted">
                    {messages.kana.nextChar}
                  </p>
                  <p className="flex items-baseline justify-end gap-1.5">
                    <KanaRomajiText
                      romaji={nextEntry.romaji}
                      className="text-xs text-ink-secondary"
                    />
                    <span className="jp-text text-lg font-medium text-ink">
                      {nextEntry.char}
                    </span>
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
