import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { UnitLearningView } from "@/components/UnitLearningView";
import { APP_CONFIG } from "@/config/app";
import { CONTENT_BUNDLE } from "@/data/bundle";
import { N5_UNITS, getLearningUnitBySlug } from "@/data/units-n5";
import { isLocale, resolveBilingual } from "@/lib/i18n";

export function generateStaticParams() {
  return APP_CONFIG.locales.flatMap((locale) =>
    N5_UNITS.map((unit) => ({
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
  const unit = getLearningUnitBySlug(unitSlug);
  if (!unit) return {};
  const title = resolveBilingual(unit.title, locale).text;

  return {
    title: `${title} — Unit ${unit.order} N5 · ${APP_CONFIG.name}`,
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
  const unit = getLearningUnitBySlug(unitSlug);
  if (!unit) {
    notFound();
  }

  const kanji = unit.kanjiIds.flatMap((id) => {
    const entry = CONTENT_BUNDLE.kanji.find((item) => item.id === id);
    return entry ? [entry] : [];
  });
  const vocab = unit.vocabIds.flatMap((id) => {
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
  const units = [...CONTENT_BUNDLE.units].sort((a, b) => a.order - b.order);

  return (
    <UnitLearningView
      locale={locale}
      unit={unit}
      kanji={kanji}
      vocab={vocab}
      grammar={grammar}
      dokkai={dokkai}
      units={units}
    />
  );
}
