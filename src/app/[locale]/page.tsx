import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BookOpen, ClipboardCheck, Clock, Layers } from "lucide-react";
import { LandingAutoRedirect } from "@/components/LandingAutoRedirect";
import { LandingCtas } from "@/components/LandingCtas";
import { LandingSandbox } from "@/components/LandingSandbox";
import { APP_CONFIG } from "@/config/app";
import { CONTENT_BUNDLE } from "@/data/bundle";
import { CHOUKAI_SLOTS_N5 } from "@/data/choukai-n5";
import { isLocale, resolveBilingual } from "@/lib/i18n";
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
  const t = messages.landing;

  const kanaCount = CONTENT_BUNDLE.kana.length;
  const unitCount = CONTENT_BUNDLE.units.length;
  const kanjiCount = CONTENT_BUNDLE.kanji.length;
  const vocabCount = CONTENT_BUNDLE.vocab.length;
  const grammarCount = CONTENT_BUNDLE.grammar.length;
  const dokkaiCount = CONTENT_BUNDLE.dokkai.length;
  const choukaiSlotCount = CHOUKAI_SLOTS_N5.length;
  const examPackageCount = CONTENT_BUNDLE.examPackages.length;
  const examQuestionCount = CONTENT_BUNDLE.examPackages.reduce(
    (sum, pkg) =>
      sum + pkg.sections.reduce((secSum, sec) => secSum + sec.questions.length, 0),
    0,
  );

  const plannedItems = [
    t.curriculumPlannedN4,
    t.curriculumPlannedN3,
    t.curriculumPlannedSsw,
  ];

  return (
    <div className="space-y-16 sm:space-y-20">
      <LandingAutoRedirect locale={locale} />

      <section className="space-y-6 pt-2 sm:pt-6">
        <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-accent uppercase">
          <span
            className="jp-text rounded border border-stamp/35 bg-stamp/10 px-1.5 py-0.5 text-[11px] font-bold tracking-normal text-stamp"
            aria-hidden="true"
          >
            {APP_CONFIG.kanjiName}
          </span>
          <span>{messages.home.heroEyebrow}</span>
        </div>

        <div className="max-w-3xl space-y-4">
          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-5xl sm:leading-[1.12]">
            {messages.home.heroTitle}
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-ink-secondary sm:text-lg">
            {messages.home.heroSubtitle}
          </p>
        </div>

        <LandingCtas locale={locale} />
      </section>

      <LandingSandbox locale={locale} />

      <section id="curriculum" className="scroll-mt-24 space-y-8">
        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-wider text-accent uppercase">
            {t.curriculumEyebrow}
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {t.curriculumTitle}
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary sm:text-base">
            {t.curriculumSubtitle}
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <article className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-accent/25 bg-accent-soft text-accent">
                <BookOpen className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="inline-flex items-center rounded-full border border-success/30 bg-success-soft px-2.5 py-0.5 text-xs font-semibold text-success">
                {messages.home.statusAvailable}
              </span>
            </div>
            <h3 className="text-base font-semibold tracking-tight text-ink">
              {t.curriculumKanaTitle}
            </h3>
            <p className="text-sm leading-relaxed text-ink-secondary">
              <span className="tabular-nums font-semibold text-ink">
                {kanaCount}
              </span>{" "}
              {t.curriculumKanaScope}
            </p>
          </article>

          <article className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-accent/25 bg-accent-soft text-accent">
                <Layers className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="inline-flex items-center rounded-full border border-success/30 bg-success-soft px-2.5 py-0.5 text-xs font-semibold text-success">
                {messages.home.statusAvailable}
              </span>
            </div>
            <h3 className="text-base font-semibold tracking-tight text-ink">
              {t.curriculumN5Title}
            </h3>
            <p className="text-sm leading-relaxed text-ink-secondary">
              <span className="tabular-nums font-semibold text-ink">
                {unitCount}
              </span>{" "}
              {t.curriculumN5Scope}{" "}
              <span className="tabular-nums font-semibold text-ink">
                {kanjiCount}
              </span>{" "}
              kanji,{" "}
              <span className="tabular-nums font-semibold text-ink">
                {vocabCount}
              </span>{" "}
              {t.curriculumVocabWord},{" "}
              <span className="tabular-nums font-semibold text-ink">
                {grammarCount}
              </span>{" "}
              bunpou,{" "}
              <span className="tabular-nums font-semibold text-ink">
                {dokkaiCount}
              </span>{" "}
              dokkai.
            </p>
            <p className="text-xs text-ink-muted">
              + <span className="tabular-nums">{choukaiSlotCount}</span>{" "}
              {t.curriculumChoukaiNote}
            </p>
          </article>

          <article className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-accent/25 bg-accent-soft text-accent">
                <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="inline-flex items-center rounded-full border border-success/30 bg-success-soft px-2.5 py-0.5 text-xs font-semibold text-success">
                {messages.home.statusAvailable}
              </span>
            </div>
            <h3 className="text-base font-semibold tracking-tight text-ink">
              {t.curriculumExamsTitle}
            </h3>
            <p className="text-sm leading-relaxed text-ink-secondary">
              <span className="tabular-nums font-semibold text-ink">
                {examPackageCount}
              </span>{" "}
              {t.curriculumExamsScope}{" "}
              <span className="tabular-nums font-semibold text-ink">
                {examQuestionCount}
              </span>{" "}
              {t.curriculumOriginalItemsWord}
            </p>
          </article>
        </div>

        <div className="flex flex-col gap-3 rounded-2xl border border-dashed border-border-strong bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            <Clock className="h-4 w-4 text-ink-muted" aria-hidden="true" />
            <span>{t.curriculumPlannedTitle}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {plannedItems.map((label) => (
              <span
                key={label}
                className="inline-flex items-center gap-1.5 rounded-full border border-border-strong bg-canvas px-3 py-1 text-xs font-medium text-ink-secondary"
              >
                <span>{label}</span>
                <span className="text-ink-muted">· {t.curriculumSoonBadge}</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl space-y-2">
            <h2 className="text-2xl font-bold tracking-tight text-ink">
              {t.bottomCtaTitle}
            </h2>
            <p className="text-sm leading-relaxed text-ink-secondary sm:text-base">
              {t.bottomCtaBody}
            </p>
          </div>
          <LandingCtas locale={locale} showNote={false} />
        </div>
      </section>
    </div>
  );
}
