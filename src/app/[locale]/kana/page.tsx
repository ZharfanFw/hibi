import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { KanaChartBrowser, type KanaChartItem } from "@/components/KanaChartBrowser";
import { KanaMasteryOverview } from "@/components/KanaMasteryOverview";
import { ReferenceBankBreadcrumb } from "@/components/ReferenceBankBreadcrumb";
import { APP_CONFIG } from "@/config/app";
import { HIRAGANA_LIST, KATAKANA_LIST, getKanaSlug } from "@/data/kana";
import { N5_STAGES } from "@/data/stages-n5";
import { N5_UNITS } from "@/data/units-n5";
import type { KanaEntry, KanaScript } from "@/lib/content/schema";
import { isLocale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";

function toChartItems(entries: readonly KanaEntry[]): KanaChartItem[] {
  return entries.map((entry) => ({
    id: entry.id,
    slug: getKanaSlug(entry),
    char: entry.char,
    romaji: entry.romaji,
    category: entry.category,
    row: entry.row,
    col: entry.col,
    example: entry.examples[0]
      ? {
          word: entry.examples[0].word,
          reading: entry.examples[0].reading,
          romaji: entry.examples[0].romaji,
          meaning: entry.examples[0].meaning,
        }
      : undefined,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const messages = getMessages(locale);

  return {
    title: `${messages.kana.title} — ${APP_CONFIG.name}`,
    description: messages.kana.subtitle,
    alternates: {
      languages: {
        id: "/id/kana",
        en: "/en/kana",
      },
    },
  };
}

export default async function KanaChartPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ script?: string | string[] }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }
  const resolvedSearchParams = await searchParams;
  const scriptParam = Array.isArray(resolvedSearchParams.script)
    ? resolvedSearchParams.script[0]
    : resolvedSearchParams.script;
  const initialScript: KanaScript =
    scriptParam === "katakana" ? "katakana" : "hiragana";
  const messages = getMessages(locale);
  const stage0 = [...N5_STAGES]
    .sort((a, b) => a.order - b.order)
    .find((stage) => stage.order === 0);
  const stage0FirstUnit = stage0?.unitIds[0]
    ? N5_UNITS.find((unit) => unit.id === stage0.unitIds[0])
    : undefined;
  const stage0Href = stage0FirstUnit
    ? `/${locale}/learn/${stage0FirstUnit.slug}`
    : undefined;

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <ReferenceBankBreadcrumb locale={locale} section="kana" />

        <div className="space-y-2">
          <p className="text-xs font-medium text-accent">
            {messages.kana.eyebrow}
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {messages.kana.title}
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-ink-secondary">
            {messages.kana.subtitle}
          </p>
        </div>
      </div>

      <KanaMasteryOverview locale={locale} stage0Href={stage0Href} />

      <KanaChartBrowser
        locale={locale}
        initialScript={initialScript}
        hiragana={toChartItems(HIRAGANA_LIST)}
        katakana={toChartItems(KATAKANA_LIST)}
      />
    </div>
  );
}
