import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CurriculumAccordion } from "@/components/CurriculumAccordion";
import { TrackSwitcher } from "@/components/TrackSwitcher";
import { APP_CONFIG } from "@/config/app";
import { CONTENT_BUNDLE } from "@/data/bundle";
import { isLocale } from "@/lib/i18n";
import {
  filterStagesByTrack,
  filterUnitsByTrack,
} from "@/lib/learn-dashboard";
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

  const stages = filterStagesByTrack(CONTENT_BUNDLE.stages ?? [], "jlpt-n5");
  const units = filterUnitsByTrack(CONTENT_BUNDLE.units, "jlpt-n5");

  return (
    <div className="space-y-6">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-medium text-accent">
            {messages.n5.eyebrow}
          </p>
          <TrackSwitcher
            locale={locale}
            currentTrack="jlpt-n5"
            mode="link"
          />
        </div>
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

      <CurriculumAccordion
        locale={locale}
        track="jlpt-n5"
        stages={stages}
        units={units}
      />
    </div>
  );
}
