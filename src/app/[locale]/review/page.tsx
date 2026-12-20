import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FlashcardReviewSession } from "@/components/FlashcardReviewSession";
import { APP_CONFIG } from "@/config/app";
import { isLocale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";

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
  const messages = getMessages(locale);
  return {
    title: `${messages.review.title} · ${APP_CONFIG.name}`,
    description: messages.review.subtitle,
    alternates: {
      languages: {
        id: "/id/review",
        en: "/en/review",
      },
    },
  };
}

export default async function ReviewPage({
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
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="text-xs font-semibold tracking-wider text-accent uppercase">
          {messages.review.eyebrow}
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-ink">
          {messages.review.title}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary sm:text-base">
          {messages.review.subtitle}
        </p>
      </header>

      <FlashcardReviewSession locale={locale} />
    </div>
  );
}
