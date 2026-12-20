import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BookOpen, Headphones, Languages, ScrollText } from "lucide-react";
import { BilingualCopy } from "@/components/BilingualCopy";
import { APP_CONFIG } from "@/config/app";
import { CONTENT_BUNDLE } from "@/data/bundle";
import { CHOUKAI_SLOTS_N5 } from "@/data/choukai-n5";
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

  const kanjiCount = CONTENT_BUNDLE.kanji.length;
  const vocabCount = CONTENT_BUNDLE.vocab.length;
  const grammarCount = CONTENT_BUNDLE.grammar.length;
  const dokkaiCount = CONTENT_BUNDLE.dokkai.length;
  const totalCount = kanjiCount + vocabCount + grammarCount + dokkaiCount;
  const choukaiSlotCount = CHOUKAI_SLOTS_N5.length;
  const units = [...CONTENT_BUNDLE.units].sort((a, b) => a.order - b.order);

  const activeCards = [
    {
      id: "kanji",
      title: messages.n5.kanjiTitle,
      description: messages.n5.kanjiDesc,
      count: kanjiCount,
      href: `/${locale}/kanji`,
      cta: messages.n5.openList,
      icon: Languages,
    },
    {
      id: "vocab",
      title: messages.n5.vocabTitle,
      description: messages.n5.vocabDesc,
      count: vocabCount,
      href: `/${locale}/vocab`,
      cta: messages.n5.openList,
      icon: BookOpen,
    },
    {
      id: "bunpou",
      title: messages.n5.bunpouTitle,
      description: messages.n5.bunpouDesc,
      count: grammarCount,
      href: `/${locale}/bunpou`,
      cta: messages.n5.openList,
      icon: ScrollText,
    },
    {
      id: "dokkai",
      title: messages.n5.dokkaiTitle,
      description: messages.n5.dokkaiDesc,
      count: dokkaiCount,
      href: `/${locale}/dokkai`,
      cta: messages.n5.openList,
      icon: BookOpen,
    },
  ];

  const choukaiCard = {
    id: "choukai",
    title: messages.n5.choukaiTitle,
    description: messages.n5.choukaiDesc,
    count: CHOUKAI_SLOTS_N5.length,
    href: `/${locale}/choukai`,
    cta: messages.n5.openSlot,
    icon: Headphones,
  };

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-semibold tracking-wider text-accent uppercase">
          {messages.n5.eyebrow}
        </p>
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {messages.n5.title}
          </h1>
          <div className="flex flex-wrap items-center gap-2">
            <span className="tabular-nums rounded-full border border-success/30 bg-success-soft px-3 py-1 text-xs font-semibold text-success">
              {totalCount} {messages.n5.verifiedSummary}
            </span>
            <span className="tabular-nums rounded-full border border-warning/30 bg-warning-soft px-3 py-1 text-xs font-semibold text-warning">
              {choukaiSlotCount} {messages.n5.pendingChoukaiSummary}
            </span>
          </div>
        </div>
        <p className="max-w-2xl text-base leading-relaxed text-ink-secondary">
          {messages.n5.subtitle}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {activeCards.map((card) => {
          const Icon = card.icon;
          return (
            <article
              key={card.id}
              className="flex h-full flex-col justify-between rounded-2xl border border-border bg-surface p-6 transition-colors hover:border-border-strong"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-accent/30 bg-accent-soft text-accent">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="tabular-nums rounded-full border border-border bg-elevated px-2.5 py-0.5 text-xs font-semibold text-ink-secondary">
                    {card.count} {messages.n5.itemCountUnit}
                  </span>
                </div>
                <h2 className="text-xl font-semibold tracking-tight text-ink">
                  {card.title}
                </h2>
                <p className="text-sm leading-relaxed text-ink-secondary">
                  {card.description}
                </p>
              </div>

              <div className="mt-5 border-t border-border pt-4">
                <Link
                  href={card.href}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-accent px-4 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
                >
                  {card.cta}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          );
        })}

        <article className="flex h-full flex-col justify-between rounded-2xl border border-dashed border-border-strong bg-surface/80 p-6 sm:col-span-2">
          <div className="space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-warning/35 bg-warning-soft text-warning">
                <choukaiCard.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-warning/35 bg-warning-soft px-2.5 py-0.5 text-xs font-semibold text-warning">
                {messages.n5.audioPendingBadge}
              </span>
            </div>
            <h2 className="text-xl font-semibold tracking-tight text-ink">
              {choukaiCard.title}
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary">
              {choukaiCard.description}
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            <span className="tabular-nums text-xs text-ink-muted">
              {choukaiCard.count} {messages.n5.choukaiSlotUnit}
            </span>
            <Link
              href={choukaiCard.href}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-strong bg-elevated px-4 text-sm font-semibold text-ink transition-colors hover:border-accent/50 hover:bg-accent-soft hover:text-accent"
            >
              {choukaiCard.cta}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </article>
      </div>

      {units.length > 0 ? (
        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold tracking-tight text-ink">
              {messages.n5.unitsTitle}
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary">
              {messages.n5.unitsDesc}
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {units.map((unit) => (
              <article
                key={unit.id}
                className="flex h-full flex-col justify-between rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-accent/50"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
                    <span className="rounded-md border border-accent/40 bg-accent-soft px-2 py-0.5 font-semibold text-accent">
                      {messages.unit.orderLabel}{" "}
                      {String(unit.order).padStart(2, "0")}
                    </span>
                    <span className="tabular-nums">
                      {unit.estimatedMinutes} {messages.unit.minutesLabel}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold tracking-tight text-ink">
                    <BilingualCopy content={unit.title} locale={locale} />
                  </h3>
                  <p className="text-sm leading-relaxed text-ink-secondary">
                    <BilingualCopy content={unit.summary} locale={locale} />
                  </p>
                </div>
                <div className="mt-4 border-t border-border pt-3">
                  <Link
                    href={`/${locale}/learn/${unit.slug}`}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-accent px-3.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
                  >
                    {messages.n5.openUnit}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
