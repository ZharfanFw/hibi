import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock, Layers } from "lucide-react";
import { BilingualCopy } from "@/components/BilingualCopy";
import { LocalProgressCard } from "@/components/LocalProgressCard";
import { ReadingAidPreview } from "@/components/ReadingAidPreview";
import {
  APP_CONFIG,
  ROADMAP_MODULES,
  type RoadmapModule,
  type RoadmapStatus,
} from "@/config/app";
import { CONTENT_BUNDLE } from "@/data/bundle";
import { CHOUKAI_SLOTS_N5 } from "@/data/choukai-n5";
import { defaultEntitlementChecker } from "@/lib/entitlement";
import { isLocale, resolveBilingual, type Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { buildPageMetadata } from "@/lib/seo";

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

function StatusBadge({
  status,
  locale,
}: {
  status: RoadmapStatus;
  locale: Locale;
}) {
  const messages = getMessages(locale);

  if (status === "available") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-success/30 bg-success-soft px-2.5 py-0.5 text-xs font-semibold text-success">
        {messages.home.statusAvailable}
      </span>
    );
  }

  if (status === "in-progress") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-warning/30 bg-warning-soft px-2.5 py-0.5 text-xs font-semibold text-warning">
        <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
        {messages.home.statusInProgress}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded-full border border-border-strong bg-elevated px-2.5 py-0.5 text-xs font-medium text-ink-secondary">
      {messages.home.statusPlanned}
    </span>
  );
}

function RoadmapGroup({
  title,
  modules,
  locale,
  icon: Icon,
}: {
  title: string;
  modules: readonly RoadmapModule[];
  locale: Locale;
  icon: typeof BookOpen;
}) {
  const messages = getMessages(locale);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 border-b border-border pb-2">
        <Icon className="h-4 w-4 text-accent" aria-hidden="true" />
        <h3 className="text-sm font-semibold tracking-wide text-ink uppercase">
          {title}
        </h3>
      </div>

      {modules.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border-strong bg-surface p-4 text-sm text-ink-secondary">
          {messages.home.noModulesAvailable}
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {modules.map((mod) => {
            const hasAccess = defaultEntitlementChecker.canAccess(mod.tier);
            if (!hasAccess) return null;

            return (
              <article
                key={mod.id}
                className="flex h-full flex-col justify-between rounded-xl border border-border bg-surface p-5 transition-colors hover:border-border-strong"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h4 className="text-base font-semibold tracking-tight text-ink">
                      <BilingualCopy content={mod.title} locale={locale} />
                    </h4>
                    <StatusBadge status={mod.status} locale={locale} />
                  </div>
                  <p className="text-sm leading-relaxed text-ink-secondary">
                    <BilingualCopy content={mod.description} locale={locale} />
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-ink-muted">
                  <span>
                    <BilingualCopy content={mod.plannedScope} locale={locale} />
                  </span>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="tabular-nums font-medium text-ink-secondary">
                      {mod.itemCount} {messages.home.itemCountLabel}
                    </span>
                    {mod.secondaryCount !== undefined ? (
                      <span className="tabular-nums text-ink-muted">
                        + {mod.secondaryCount}{" "}
                        {mod.secondaryCountLabel ??
                          messages.home.choukaiSlotsLabel}
                      </span>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-3">
                    {mod.href ? (
                      <Link
                        href={`/${locale}${mod.href}`}
                        className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-accent/40 bg-accent-soft px-3 text-xs font-semibold text-accent transition-colors hover:bg-accent hover:text-accent-ink"
                      >
                        {messages.home.openModule}
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default async function LocaleHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }
  const messages = getMessages(locale);

  const n5Count =
    CONTENT_BUNDLE.kanji.length +
    CONTENT_BUNDLE.vocab.length +
    CONTENT_BUNDLE.grammar.length +
    CONTENT_BUNDLE.dokkai.length;
  const roadmapWithCounts: readonly RoadmapModule[] = ROADMAP_MODULES.map(
    (mod) => {
      if (mod.id === "kana") {
        return { ...mod, itemCount: CONTENT_BUNDLE.kana.length };
      }
      if (mod.id === "n5") {
        return {
          ...mod,
          itemCount: n5Count,
          secondaryCount: CHOUKAI_SLOTS_N5.length,
          secondaryCountLabel: messages.home.choukaiSlotsLabel,
        };
      }
      if (mod.id === "exam-jlpt-n5") {
        const pkg = CONTENT_BUNDLE.examPackages.find(
          (p) => p.examType === "jlpt",
        );
        const qCount = pkg
          ? pkg.sections.reduce((acc, s) => acc + s.questions.length, 0)
          : 0;
        return { ...mod, itemCount: qCount };
      }
      if (mod.id === "exam-jft-basic") {
        const pkg = CONTENT_BUNDLE.examPackages.find(
          (p) => p.examType === "jft",
        );
        const qCount = pkg
          ? pkg.sections.reduce((acc, s) => acc + s.questions.length, 0)
          : 0;
        return { ...mod, itemCount: qCount };
      }
      if (mod.id === "exam-ssw-food") {
        const pkg = CONTENT_BUNDLE.examPackages.find(
          (p) => p.examType === "ssw" && p.sector === "food-processing",
        );
        const qCount = pkg
          ? pkg.sections.reduce((acc, s) => acc + s.questions.length, 0)
          : 0;
        return { ...mod, itemCount: qCount };
      }
      return mod;
    },
  );
  const foundationModules = roadmapWithCounts.filter(
    (m) => m.group === "foundation",
  );
  const jlptModules = roadmapWithCounts.filter((m) => m.group === "jlpt");
  const examModules = roadmapWithCounts.filter((m) => m.group === "exam");

  return (
    <div className="space-y-12">
      <section className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="space-y-4 lg:col-span-7">
          <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-accent uppercase">
            <span
              className="jp-text rounded border border-stamp/35 bg-stamp/10 px-1.5 py-0.5 text-[11px] font-bold tracking-normal text-stamp"
              aria-hidden="true"
            >
              {APP_CONFIG.kanjiName}
            </span>
            <span>{messages.home.heroEyebrow}</span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-[2.6rem] lg:leading-[1.15]">
            {messages.home.heroTitle}
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-ink-secondary">
            {messages.home.heroSubtitle}
          </p>
        </div>

        <div className="lg:col-span-5">
          <ReadingAidPreview locale={locale} />
        </div>
      </section>

      <LocalProgressCard locale={locale} />

      <section id="roadmap" className="scroll-mt-24 space-y-8">
        <div className="space-y-2">
          <h2 className="text-2xl font-bold tracking-tight text-ink">
            {messages.home.roadmapTitle}
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary sm:text-base">
            {messages.home.roadmapSubtitle}
          </p>
        </div>

        <div className="space-y-10">
          <RoadmapGroup
            title={messages.home.groupFoundation}
            modules={foundationModules}
            locale={locale}
            icon={BookOpen}
          />
          <RoadmapGroup
            title={messages.home.groupJlpt}
            modules={jlptModules}
            locale={locale}
            icon={Layers}
          />
          <RoadmapGroup
            title={messages.home.groupExam}
            modules={examModules}
            locale={locale}
            icon={Clock}
          />
        </div>
      </section>
    </div>
  );
}
