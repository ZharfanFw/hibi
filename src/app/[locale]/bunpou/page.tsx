import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BunpouBrowser, type BunpouSummaryItem } from "@/components/BunpouBrowser";
import { ReferenceBankBreadcrumb } from "@/components/ReferenceBankBreadcrumb";
import { APP_CONFIG } from "@/config/app";
import { CONTENT_BUNDLE } from "@/data/bundle";
import { getGrammarSlug } from "@/lib/content/routes";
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
    title: `${messages.bunpou.title} — ${APP_CONFIG.name}`,
    description: messages.bunpou.subtitle,
    alternates: {
      languages: {
        id: "/id/bunpou",
        en: "/en/bunpou",
      },
    },
  };
}

export default async function BunpouIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }
  const messages = getMessages(locale);
  const items: BunpouSummaryItem[] = CONTENT_BUNDLE.grammar.map((entry) => ({
    id: entry.id,
    slug: getGrammarSlug(entry),
    pattern: entry.pattern,
    jlptLevel: entry.jlptLevel,
    title: entry.title,
    explanation: entry.explanation,
    exampleCount: entry.examples.length,
  }));

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <ReferenceBankBreadcrumb locale={locale} section="bunpou" />

        <div className="space-y-2">
          <p className="text-xs font-medium text-accent">
            {messages.bunpou.eyebrow}
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {messages.bunpou.title}
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-ink-secondary">
            {messages.bunpou.subtitle}
          </p>
        </div>
      </div>

      <BunpouBrowser locale={locale} items={items} />
    </div>
  );
}
