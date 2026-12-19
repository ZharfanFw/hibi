import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Headphones } from "lucide-react";
import { BilingualCopy } from "@/components/BilingualCopy";
import { ChoukaiSlotCard } from "@/components/ChoukaiSlotCard";
import { APP_CONFIG } from "@/config/app";
import { CONTENT_BUNDLE } from "@/data/bundle";
import { CHOUKAI_SLOTS_N5 } from "@/data/choukai-n5";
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

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <Link
          href={`/${locale}/n5`}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-elevated hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          {messages.choukai.backToHub}
        </Link>

        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-wider text-accent uppercase">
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

      {CHOUKAI_SLOTS_N5.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border-strong bg-surface p-6 text-sm text-ink-secondary">
          {messages.choukai.emptyList}
        </p>
      ) : (
        <div className="space-y-5">
          {CHOUKAI_SLOTS_N5.map((slot, idx) => {
            const refIds = collectSegmentRefIds(slot.segments);
            const crossLinks = buildCrossLinkMap(CONTENT_BUNDLE, refIds, locale);

            return (
              <article
                key={slot.id}
                className="space-y-4 rounded-2xl border border-border bg-surface p-5 sm:p-6"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="tabular-nums rounded-md border border-border bg-elevated px-2 py-0.5 text-[11px] font-semibold text-ink-secondary">
                      {slot.jlptLevel} · #{idx + 1}
                    </span>
                  </div>
                  <h2 className="text-xl font-semibold tracking-tight text-ink">
                    <BilingualCopy content={slot.title} locale={locale} />
                  </h2>
                  <p className="text-sm text-ink-secondary">
                    <span className="font-medium text-ink-muted">
                      {messages.choukai.contextLabel}:{" "}
                    </span>
                    <BilingualCopy content={slot.context} locale={locale} />
                  </p>
                </div>

                <ChoukaiSlotCard
                  audio={slot.audio}
                  segments={slot.segments}
                  crossLinks={crossLinks}
                  locale={locale}
                />
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
