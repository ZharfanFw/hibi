import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExamRunner } from "@/components/ExamRunner";
import { APP_CONFIG } from "@/config/app";
import { CONTENT_BUNDLE } from "@/data/bundle";
import {
  EXAM_PACKAGES,
  findExamBySlug,
  getExamSlug,
} from "@/data/exams-jlpt-n5";
import {
  buildCrossLinkMap,
  collectSegmentRefIds,
} from "@/lib/content/cross-link";
import { isLocale, resolveBilingual } from "@/lib/i18n";

export function generateStaticParams() {
  return APP_CONFIG.locales.flatMap((locale) =>
    EXAM_PACKAGES.map((pkg) => ({
      locale,
      slug: getExamSlug(pkg),
    })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const pkg = findExamBySlug(slug);
  if (!pkg) return {};

  const title = resolveBilingual(pkg.title, locale).text;
  const description = resolveBilingual(pkg.description, locale).text;
  const canonicalSlug = getExamSlug(pkg);

  return {
    title: `${title} — ${APP_CONFIG.name}`,
    description,
    alternates: {
      languages: {
        id: `/id/exams/${canonicalSlug}`,
        en: `/en/exams/${canonicalSlug}`,
      },
    },
  };
}

export default async function ExamDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const pkg = findExamBySlug(slug);
  if (!pkg) notFound();

  const refIds = new Set<string>();
  for (const section of pkg.sections) {
    for (const q of section.questions) {
      if (q.segments) {
        for (const id of collectSegmentRefIds(q.segments)) {
          refIds.add(id);
        }
      }
      if (q.refIds) {
        for (const id of q.refIds) {
          refIds.add(id);
        }
      }
    }
  }

  const crossLinks = buildCrossLinkMap(CONTENT_BUNDLE, Array.from(refIds), locale);

  return (
    <ExamRunner
      examPackage={pkg}
      locale={locale}
      crossLinks={crossLinks}
    />
  );
}
