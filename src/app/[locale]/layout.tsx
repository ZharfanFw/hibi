import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { AppFooter } from "@/components/AppFooter";
import { AppHeader } from "@/components/AppHeader";
import { APP_CONFIG } from "@/config/app";
import { isLocale, resolveBilingual } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { buildPageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return APP_CONFIG.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const description = resolveBilingual(APP_CONFIG.tagline, locale).text;
  const meaning = resolveBilingual(APP_CONFIG.meaning, locale).text;
  return buildPageMetadata({
    locale,
    title: `${APP_CONFIG.name} (${APP_CONFIG.kanjiName}) — ${meaning}`,
    description,
    path: "/",
  });
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }
  const messages = getMessages(locale);

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-accent-ink"
      >
        {messages.nav.skipToContent}
      </a>
      <AppHeader locale={locale} />
      <main
        id="main-content"
        className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-12"
      >
        {children}
      </main>
      <AppFooter locale={locale} />
    </div>
  );
}
