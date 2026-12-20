import type { Metadata, MetadataRoute } from "next";
import { APP_CONFIG } from "@/config/app";
import { CONTENT_BUNDLE } from "@/data/bundle";
import { getDokkaiSlug } from "@/data/dokkai-n5";
import { getExamSlug } from "@/data/exams";
import { getGrammarSlug } from "@/data/grammar-n5";
import { getKanaSlug } from "@/data/kana";
import { getKanjiSlug } from "@/data/kanji-n5";
import { getVocabSlug } from "@/data/vocab-n5";
import type { Locale } from "@/lib/i18n";

const DEFAULT_SITE_URL = "https://hibi.app";

const CORE_ROUTES: readonly string[] = [
  "/",
  "/learn",
  "/kana",
  "/n5",
  "/kanji",
  "/vocab",
  "/bunpou",
  "/dokkai",
  "/choukai",
  "/exams",
  "/review",
  "/progress",
  "/wrong-answers",
  "/licenses",
];

function normalizeSubPath(path: string): string {
  const trimmed = path.trim();
  if (!trimmed || trimmed === "/") return "";
  const withLeadingSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withLeadingSlash.replace(/\/+$/, "");
}

export function getSiteUrl(raw?: string): string {
  const value = (raw ?? process.env.NEXT_PUBLIC_SITE_URL ?? "").trim();
  if (!value) return DEFAULT_SITE_URL;
  return value.replace(/\/+$/, "");
}

export function buildBilingualAlternates(locale: Locale, path: string) {
  const subPath = normalizeSubPath(path);
  return {
    canonical: `/${locale}${subPath}`,
    languages: {
      id: `/id${subPath}`,
      en: `/en${subPath}`,
      "x-default": `/id${subPath}`,
    },
  };
}

export function buildPageMetadata({
  locale,
  title,
  description,
  path,
}: {
  locale: Locale;
  title: string;
  description: string;
  path: string;
}): Metadata {
  const alternates = buildBilingualAlternates(locale, path);
  const ogLocale = locale === "id" ? "id_ID" : "en_US";
  const alternateLocale = locale === "id" ? ["en_US"] : ["id_ID"];

  return {
    title,
    description,
    alternates,
    openGraph: {
      title,
      description,
      type: "website",
      locale: ogLocale,
      alternateLocale,
      siteName: APP_CONFIG.name,
      url: alternates.canonical,
    },
    twitter: {
      card: "summary",
      title,
      description,
    },
  };
}

function collectDynamicPaths(): string[] {
  return [
    ...CONTENT_BUNDLE.units.map((item) => `/learn/${item.slug}`),
    ...CONTENT_BUNDLE.kana.map((item) => `/kana/${getKanaSlug(item)}`),
    ...CONTENT_BUNDLE.kanji.map((item) => `/kanji/${getKanjiSlug(item)}`),
    ...CONTENT_BUNDLE.vocab.map((item) => `/vocab/${getVocabSlug(item)}`),
    ...CONTENT_BUNDLE.grammar.map((item) => `/bunpou/${getGrammarSlug(item)}`),
    ...CONTENT_BUNDLE.dokkai.map((item) => `/dokkai/${getDokkaiSlug(item)}`),
    ...CONTENT_BUNDLE.examPackages.map((item) => `/exams/${getExamSlug(item)}`),
  ];
}

export function buildSitemapEntries(siteUrl: string): MetadataRoute.Sitemap {
  const base = getSiteUrl(siteUrl);
  const allPaths = [...CORE_ROUTES, ...collectDynamicPaths()];
  const entries: MetadataRoute.Sitemap = [];

  for (const rawPath of allPaths) {
    const subPath = normalizeSubPath(rawPath);
    const isHome = subPath === "";
    const priority = isHome ? 1 : CORE_ROUTES.includes(rawPath) ? 0.8 : 0.6;
    const changeFrequency = isHome ? "weekly" : "monthly";
    const languages = {
      id: `${base}/id${subPath}`,
      en: `${base}/en${subPath}`,
      "x-default": `${base}/id${subPath}`,
    };

    for (const locale of APP_CONFIG.locales) {
      entries.push({
        url: `${base}/${locale}${subPath}`,
        changeFrequency,
        priority,
        alternates: { languages },
      });
    }
  }

  return entries;
}

export function buildRobotsConfig(siteUrl: string): MetadataRoute.Robots {
  const base = getSiteUrl(siteUrl);
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${base}/sitemap.xml`,
  };
}
