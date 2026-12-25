import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DokkaiBrowser, type DokkaiSummaryItem } from "@/components/DokkaiBrowser";
import { ReferenceBankBreadcrumb } from "@/components/ReferenceBankBreadcrumb";
import { APP_CONFIG } from "@/config/app";
import { CONTENT_BUNDLE } from "@/data/bundle";
import { getDokkaiSlug } from "@/lib/content/routes";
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
    title: `${messages.dokkai.title} — ${APP_CONFIG.name}`,
    description: messages.dokkai.subtitle,
    alternates: {
      languages: {
        id: "/id/dokkai",
        en: "/en/dokkai",
      },
    },
  };
}

export default async function DokkaiIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }
  const messages = getMessages(locale);
  const items: DokkaiSummaryItem[] = CONTENT_BUNDLE.dokkai.map((entry) => ({
    id: entry.id,
    slug: getDokkaiSlug(entry),
    jlptLevel: entry.jlptLevel,
    title: entry.title,
    preview: entry.segments
      .slice(0, 8)
      .map((s) => s.surface)
      .join(""),
    questionCount: entry.questions.length,
  }));

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <ReferenceBankBreadcrumb locale={locale} section="dokkai" />

        <div className="space-y-2">
          <p className="text-xs font-medium text-accent">
            {messages.dokkai.eyebrow}
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {messages.dokkai.title}
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-ink-secondary">
            {messages.dokkai.subtitle}
          </p>
        </div>
      </div>

      <DokkaiBrowser locale={locale} items={items} />
    </div>
  );
}
