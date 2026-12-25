import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Headphones } from "lucide-react";
import { ChoukaiBrowser, type ChoukaiBrowserItem } from "@/components/ChoukaiBrowser";
import { ReferenceBankBreadcrumb } from "@/components/ReferenceBankBreadcrumb";
import { APP_CONFIG } from "@/config/app";
import { CONTENT_BUNDLE } from "@/data/bundle";
import { buildCrossLinkMap, collectSegmentRefIds } from "@/lib/content/cross-link";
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
    title: `${messages.choukai.title} — ${APP_CONFIG.name}`,
    description: messages.choukai.subtitle,
    alternates: {
      languages: {
        id: "/id/choukai",
        en: "/en/choukai",
      },
    },
  };
}

export default async function ChoukaiPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }
  const messages = getMessages(locale);
  const items: ChoukaiBrowserItem[] = (CONTENT_BUNDLE.choukai ?? []).map(
    (slot) => {
      const refIds = collectSegmentRefIds(slot.segments);
      const crossLinks = buildCrossLinkMap(CONTENT_BUNDLE, refIds, locale);
      return {
        id: slot.id,
        jlptLevel: slot.jlptLevel,
        title: slot.title,
        context: slot.context,
        audio: slot.audio,
        segments: slot.segments,
        crossLinks,
      };
    },
  );

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <ReferenceBankBreadcrumb locale={locale} section="choukai" />

        <div className="space-y-2">
          <p className="text-xs font-medium text-accent">
            {messages.choukai.eyebrow}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              {messages.choukai.title}
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-warning/35 bg-warning-soft px-3 py-1 text-xs font-semibold text-warning">
              <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
              {messages.choukai.statusBadge}
            </span>
          </div>
          <p className="max-w-2xl text-base leading-relaxed text-ink-secondary">
            {messages.choukai.subtitle}
          </p>
        </div>
      </div>

      <ChoukaiBrowser locale={locale} items={items} />
    </div>
  );
}
