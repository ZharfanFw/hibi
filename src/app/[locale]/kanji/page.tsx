import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { KanjiBrowser, type KanjiSummaryItem } from "@/components/KanjiBrowser";
import { ReferenceBankBreadcrumb } from "@/components/ReferenceBankBreadcrumb";
import { APP_CONFIG } from "@/config/app";
import { CONTENT_BUNDLE } from "@/data/bundle";
import { getKanjiSlug } from "@/lib/content/routes";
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
    title: `${messages.kanji.title} — ${APP_CONFIG.name}`,
    description: messages.kanji.subtitle,
    alternates: {
      languages: {
        id: "/id/kanji",
        en: "/en/kanji",
      },
    },
  };
}

export default async function KanjiIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }
  const messages = getMessages(locale);
  const items: KanjiSummaryItem[] = CONTENT_BUNDLE.kanji.map((entry) => ({
    id: entry.id,
    slug: getKanjiSlug(entry),
    char: entry.char,
    strokeCount: entry.strokeCount,
    jlptLevel: entry.jlptLevel,
    meaning: entry.meaning,
    primaryReading: entry.kunyomi[0] ?? entry.onyomi[0] ?? "",
  }));

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <ReferenceBankBreadcrumb locale={locale} section="kanji" />

        <div className="space-y-2">
          <p className="text-xs font-medium text-accent">
            {messages.kanji.eyebrow}
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {messages.kanji.title}
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-ink-secondary">
            {messages.kanji.subtitle}
          </p>
        </div>
      </div>

      <KanjiBrowser locale={locale} items={items} />
    </div>
  );
}
