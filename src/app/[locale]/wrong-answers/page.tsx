import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WrongAnswerBankView } from "@/components/WrongAnswerBankView";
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
    title: `${messages.wrongBank.title} · ${APP_CONFIG.name}`,
    description: messages.wrongBank.subtitle,
    alternates: {
      languages: {
        id: "/id/wrong-answers",
        en: "/en/wrong-answers",
      },
    },
  };
}

export default async function WrongAnswersPage({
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
          {messages.wrongBank.eyebrow}
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-ink">
          {messages.wrongBank.title}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary sm:text-base">
          {messages.wrongBank.subtitle}
        </p>
      </header>

      <WrongAnswerBankView locale={locale} />
    </div>
  );
}
