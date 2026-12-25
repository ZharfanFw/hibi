import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReferenceBankBreadcrumb } from "@/components/ReferenceBankBreadcrumb";
import { VocabBrowser, type VocabSummaryItem, type VocabUnitOption } from "@/components/VocabBrowser";
import { APP_CONFIG } from "@/config/app";
import { CONTENT_BUNDLE } from "@/data/bundle";
import { isConjugatablePartOfSpeech } from "@/lib/conjugation";
import { compareJlptLevels } from "@/lib/content/level-scope";
import { getVocabSlug } from "@/lib/content/routes";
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

  const sortedUnits = [...CONTENT_BUNDLE.units].sort((a, b) => {
    if (a.level !== b.level) return compareJlptLevels(a.level, b.level);
    return a.order - b.order;
  });
  const unitOptions: VocabUnitOption[] = sortedUnits.map((unit) => ({
    id: unit.id,
    order: unit.order,
    level: unit.level,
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

  const summaryItems: VocabSummaryItem[] = CONTENT_BUNDLE.vocab.map((entry) => ({
    id: entry.id,
    slug: getVocabSlug(entry),
    word: entry.word,
    reading: entry.reading,
    romaji: entry.romaji,
    meaning: entry.meaning,
    partOfSpeech: entry.partOfSpeech,
    jlptLevel: entry.jlptLevel,
    hasConjugation: isConjugatablePartOfSpeech(entry.partOfSpeech),
    unitIds: unitIdsByVocab.get(entry.id) ?? [],
  }));

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <ReferenceBankBreadcrumb locale={locale} section="vocab" />

        <div className="space-y-2">
          <p className="text-xs font-medium text-accent">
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
