import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CurriculumHubView } from "@/components/CurriculumHubView";
import { APP_CONFIG } from "@/config/app";
import { TRACK_DESCRIPTORS } from "@/lib/content/routes";
import { isLocale } from "@/lib/i18n";
import { getMessages, getTrackCopy } from "@/lib/messages";

const TRACK = "jlpt-n4" as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const trackCopy = getTrackCopy(TRACK, getMessages(locale));
  const { segment } = TRACK_DESCRIPTORS[TRACK];

  return {
    title: `${trackCopy.title} — ${APP_CONFIG.name}`,
    description: trackCopy.subtitle,
    alternates: {
      languages: {
        id: `/id/${segment}`,
        en: `/en/${segment}`,
      },
    },
  };
}

export default async function N4HubPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }

  return <CurriculumHubView locale={locale} track={TRACK} />;
}
