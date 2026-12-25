import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { N5CurriculumAccordion } from "@/components/N5CurriculumAccordion";
import { APP_CONFIG } from "@/config/app";
import { CONTENT_BUNDLE } from "@/data/bundle";
import { N5_STAGES } from "@/data/stages-n5";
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
    title: `${messages.n5.title} — ${APP_CONFIG.name}`,
    description: messages.n5.subtitle,
    alternates: {
      languages: {
        id: "/id/n5",
        en: "/en/n5",
      },
    },
  };
}

export default async function N5HubPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }
  const messages = getMessages(locale);

  const stages = [...N5_STAGES].sort((a, b) => a.order - b.order);
  const units = [...CONTENT_BUNDLE.units].sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="text-xs font-medium text-accent">
          {messages.n5.eyebrow}
        </p>
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {messages.n5.title}
          </h1>
          <p className="tabular-nums text-xs font-medium text-ink-secondary">
            {stages.length} {messages.n5.stagesCountLabel}
            <span className="mx-1.5 text-ink-muted" aria-hidden="true">
              ·
            </span>
            {units.length} {messages.n5.unitsCountLabel}
          </p>
        </div>
        <p className="max-w-2xl text-base leading-relaxed text-ink-secondary">
          {messages.n5.subtitle}
        </p>
      </header>

      <N5CurriculumAccordion
        locale={locale}
        stages={stages}
        units={units}
      />
    </div>
  );
}
