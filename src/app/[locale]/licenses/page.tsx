import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, Scale, ShieldCheck } from "lucide-react";
import { BilingualCopy } from "@/components/BilingualCopy";
import { APP_CONFIG, LICENSE_SOURCES, type LicenseEntry } from "@/config/app";
import { isLocale, type Locale } from "@/lib/i18n";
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
    title: `${messages.licenses.title} — ${APP_CONFIG.name}`,
    description: messages.licenses.subtitle,
    alternates: {
      languages: {
        id: "/id/licenses",
        en: "/en/licenses",
      },
    },
  };
}

function LicenseCard({
  entry,
  locale,
}: {
  entry: LicenseEntry;
  locale: Locale;
}) {
  const messages = getMessages(locale);

  return (
    <article className="rounded-xl border border-border bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-lg font-semibold tracking-tight text-ink">
          {entry.name}
        </h3>
        <span className="rounded-md border border-border-strong bg-elevated px-2.5 py-1 text-xs font-semibold text-ink-secondary">
          {entry.license}
        </span>
      </div>

      <dl className="mt-4 space-y-2.5 text-sm">
        <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
          <dt className="min-w-28 shrink-0 font-medium text-ink-muted">
            {messages.licenses.authorLabel}
          </dt>
          <dd className="break-words text-ink">{entry.author}</dd>
        </div>
        <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
          <dt className="min-w-28 font-medium text-ink-muted">
            {messages.licenses.licenseLabel}
          </dt>
          <dd className="text-ink">{entry.license}</dd>
        </div>
        <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
          <dt className="min-w-28 font-medium text-ink-muted">
            {messages.licenses.usageLabel}
          </dt>
          <dd className="leading-relaxed text-ink-secondary">
            <BilingualCopy content={entry.usage} locale={locale} />
          </dd>
        </div>
      </dl>

      <p className="mt-4 border-t border-border pt-3 text-sm leading-relaxed text-ink-secondary">
        <BilingualCopy content={entry.notes} locale={locale} />
      </p>

      {entry.url ? (
        <div className="mt-4">
          <a
            href={entry.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-canvas px-4 text-sm font-medium text-accent transition-colors hover:border-accent/50 hover:bg-accent-soft"
          >
            {messages.licenses.visitSource}
            <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>
        </div>
      ) : null}
    </article>
  );
}

export default async function LicensesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }
  const messages = getMessages(locale);

  const originalEntries = LICENSE_SOURCES.filter(
    (entry) => entry.category === "original",
  );
  const thirdPartyEntries = LICENSE_SOURCES.filter(
    (entry) => entry.category === "third-party",
  );

  return (
    <div className="space-y-10">
      <div className="space-y-4">
        <Link
          href={`/${locale}`}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-elevated hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          {messages.licenses.backHome}
        </Link>

        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-wider text-accent uppercase">
            {messages.licenses.eyebrow}
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {messages.licenses.title}
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-ink-secondary">
            {messages.licenses.subtitle}
          </p>
        </div>
      </div>

      <section className="space-y-4">
        <div className="space-y-1 border-b border-border pb-3">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
            <ShieldCheck className="h-5 w-5 text-success" aria-hidden="true" />
            {messages.licenses.originalHeading}
          </h2>
          <p className="text-sm text-ink-secondary">
            {messages.licenses.originalDesc}
          </p>
        </div>

        <div className="grid gap-4">
          {originalEntries.map((entry) => (
            <LicenseCard key={entry.id} entry={entry} locale={locale} />
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="space-y-1 border-b border-border pb-3">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
            <Scale className="h-5 w-5 text-accent" aria-hidden="true" />
            {messages.licenses.thirdPartyHeading}
          </h2>
          <p className="text-sm text-ink-secondary">
            {messages.licenses.thirdPartyDesc}
          </p>
        </div>

        <div className="grid gap-4">
          {thirdPartyEntries.map((entry) => (
            <LicenseCard key={entry.id} entry={entry} locale={locale} />
          ))}
        </div>
      </section>
    </div>
  );
}
