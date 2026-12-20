import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { VocabBrowser, type VocabSummaryItem, type VocabUnitOption } from "@/components/VocabBrowser";
import { APP_CONFIG } from "@/config/app";
import { N5_UNITS } from "@/data/units-n5";
import { VOCAB_N5, getVocabSlug } from "@/data/vocab-n5";
import { isConjugatablePartOfSpeech } from "@/lib/conjugation";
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
    title: `${messages.vocab.title} — ${APP_CONFIG.name}`,
    description: messages.vocab.subtitle,
    alternates: {
      languages: {
        id: "/id/vocab",
        en: "/en/vocab",
      },
    },
  };
}

export default async function VocabIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }
  const messages = getMessages(locale);

  const sortedUnits = [...N5_UNITS].sort((a, b) => a.order - b.order);
  const unitOptions: VocabUnitOption[] = sortedUnits.map((unit) => ({
    id: unit.id,
    order: unit.order,
    title: unit.title,
  }));

  const unitIdsByVocab = new Map<string, string[]>();
  for (const unit of sortedUnits) {
    for (const vocabId of unit.vocabIds) {
      const existing = unitIdsByVocab.get(vocabId) ?? [];
      existing.push(unit.id);
      unitIdsByVocab.set(vocabId, existing);
    }
  }

  const summaryItems: VocabSummaryItem[] = VOCAB_N5.map((entry) => ({
    id: entry.id,
    slug: getVocabSlug(entry),
    word: entry.word,
    reading: entry.reading,
    romaji: entry.romaji,
    meaning: entry.meaning,
    partOfSpeech: entry.partOfSpeech,
    hasConjugation: isConjugatablePartOfSpeech(entry.partOfSpeech),
    unitIds: unitIdsByVocab.get(entry.id) ?? [],
  }));

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <Link
          href={`/${locale}/n5`}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-elevated hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          {messages.vocab.backToHub}
        </Link>

        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-wider text-accent uppercase">
            {messages.vocab.eyebrow}
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {messages.vocab.title}
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-ink-secondary">
            {messages.vocab.subtitle}
          </p>
        </div>
      </div>

      <VocabBrowser locale={locale} items={summaryItems} units={unitOptions} />
    </div>
  );
}
