import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { UnitLearningView } from "@/components/UnitLearningView";
import { APP_CONFIG } from "@/config/app";
import { CONTENT_BUNDLE } from "@/data/bundle";
import { findUnitBySlug } from "@/lib/content/routes";
import { getUnitVocabIds } from "@/lib/unit-progress";
import { isLocale, resolveBilingual } from "@/lib/i18n";

export function generateStaticParams() {
  return APP_CONFIG.locales.flatMap((locale) =>
    CONTENT_BUNDLE.units.map((unit) => ({
      locale,
      unit: unit.slug,
    })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; unit: string }>;
}): Promise<Metadata> {
  const { locale, unit: unitSlug } = await params;
  if (!isLocale(locale)) return {};
  const unit = findUnitBySlug(CONTENT_BUNDLE, unitSlug);
  if (!unit) return {};
  const title = resolveBilingual(unit.title, locale).text;

  return {
    title: `${title} — Unit ${unit.order} ${unit.level} · ${APP_CONFIG.name}`,
    description: resolveBilingual(unit.summary, locale).text,
    alternates: {
      languages: {
        id: `/id/learn/${unit.slug}`,
        en: `/en/learn/${unit.slug}`,
      },
    },
  };
}

export default async function UnitLearningPage({
  params,
}: {
  params: Promise<{ locale: string; unit: string }>;
}) {
  const { locale, unit: unitSlug } = await params;
  if (!isLocale(locale)) {
    notFound();
  }
  const unit = findUnitBySlug(CONTENT_BUNDLE, unitSlug);
  if (!unit) {
    notFound();
  }

  const kanji = unit.kanjiIds.flatMap((id) => {
    const entry = CONTENT_BUNDLE.kanji.find((item) => item.id === id);
    return entry ? [entry] : [];
  });
  const vocabIds = getUnitVocabIds(unit);
  const vocab = vocabIds.flatMap((id) => {
    const entry = CONTENT_BUNDLE.vocab.find((item) => item.id === id);
    return entry ? [entry] : [];
  });
  const grammar = unit.grammarIds.flatMap((id) => {
    const entry = CONTENT_BUNDLE.grammar.find((item) => item.id === id);
    return entry ? [entry] : [];
  });
  const dokkai = unit.dokkaiIds.flatMap((id) => {
    const entry = CONTENT_BUNDLE.dokkai.find((item) => item.id === id);
    return entry ? [entry] : [];
  });
  const choukai = (unit.choukaiIds ?? []).flatMap((id) => {
    const entry = (CONTENT_BUNDLE.choukai ?? []).find((item) => item.id === id);
    return entry ? [entry] : [];
  });
  const stage = unit.stageId
    ? (CONTENT_BUNDLE.stages ?? []).find((item) => item.id === unit.stageId)
    : undefined;
  const units = [...CONTENT_BUNDLE.units]
    .filter((item) => item.level === unit.level)
    .sort((a, b) => a.order - b.order);

  return (
    <UnitLearningView
      locale={locale}
      unit={unit}
      stage={stage}
      kanji={kanji}
      vocab={vocab}
      grammar={grammar}
      dokkai={dokkai}
      choukai={choukai}
      units={units}
    />
  );
}
