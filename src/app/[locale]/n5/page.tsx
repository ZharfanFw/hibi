import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BookOpen, Clock, Languages, ScrollText } from "lucide-react";
import { APP_CONFIG } from "@/config/app";
import { CONTENT_BUNDLE } from "@/data/bundle";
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

  const activeCards = [
    {
      id: "kanji",
      title: messages.n5.kanjiTitle,
      description: messages.n5.kanjiDesc,
      count: kanjiCount,
      href: `/${locale}/kanji`,
      icon: Languages,
    },
    {
      id: "vocab",
      title: messages.n5.vocabTitle,
      description: messages.n5.vocabDesc,
      count: vocabCount,
      href: `/${locale}/vocab`,
      icon: BookOpen,
    },
  ];

  const upcomingCards = [
    {
      id: "bunpou",
      title: messages.n5.bunpouTitle,
      description: messages.n5.bunpouDesc,
      count: grammarCount,
      icon: ScrollText,
    },
    {
      id: "dokkai",
      title: messages.n5.dokkaiTitle,
      description: messages.n5.dokkaiDesc,
      count: dokkaiCount,
      icon: BookOpen,
    },
  ];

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
          <span className="tabular-nums rounded-full border border-success/30 bg-success-soft px-3 py-1 text-xs font-semibold text-success">
            {totalCount} {messages.n5.verifiedSummary}
          </span>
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
                  {messages.n5.openList}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          );
        })}

        {upcomingCards.map((card) => {
          const Icon = card.icon;
          return (
            <article
              key={card.id}
              className="flex h-full flex-col justify-between rounded-2xl border border-dashed border-border-strong bg-surface/70 p-6"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-elevated text-ink-muted">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-border-strong bg-elevated px-2.5 py-0.5 text-xs font-medium text-ink-secondary">
                    <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                    {messages.n5.comingSoon}
                  </span>
                </div>
                <h2 className="text-xl font-semibold tracking-tight text-ink">
                  {card.title}
                </h2>
                <p className="text-sm leading-relaxed text-ink-secondary">
                  {card.description}
                </p>
              </div>

              <div className="mt-5 border-t border-border pt-4 text-xs text-ink-muted tabular-nums">
                {card.count} {messages.n5.itemCountUnit}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
