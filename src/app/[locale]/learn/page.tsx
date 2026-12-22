import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LearnDashboard } from "@/components/LearnDashboard";
import { APP_CONFIG } from "@/config/app";
import { CONTENT_BUNDLE } from "@/data/bundle";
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
    title: `${messages.dashboard.title} — ${APP_CONFIG.name}`,
    description: messages.dashboard.subtitle,
    alternates: {
      languages: {
        id: "/id/learn",
        en: "/en/learn",
      },
    },
  };
}

export default async function LearnDashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }

  const units = [...CONTENT_BUNDLE.units].sort((a, b) => a.order - b.order);
  const stages = [...(CONTENT_BUNDLE.stages ?? [])].sort((a, b) => a.order - b.order);

  return (
    <LearnDashboard
      locale={locale}
      units={units}
      stages={stages}
      examPackageCount={CONTENT_BUNDLE.examPackages.length}
      n5Counts={{
        kanji: CONTENT_BUNDLE.kanji.length,
        vocab: CONTENT_BUNDLE.vocab.length,
        grammar: CONTENT_BUNDLE.grammar.length,
        dokkai: CONTENT_BUNDLE.dokkai.length,
      }}
    />
  );
}
