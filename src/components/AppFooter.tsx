import Link from "next/link";
import { APP_CONFIG } from "@/config/app";
import type { Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";

interface AppFooterProps {
  locale: Locale;
}

export function AppFooter({ locale }: AppFooterProps) {
  const messages = getMessages(locale);

  return (
    <footer className="mt-16 border-t border-border bg-surface">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-8 text-sm text-ink-secondary sm:flex-row sm:items-start sm:justify-between sm:px-6">
        <div className="max-w-xl space-y-2">
          <p className="font-semibold text-ink">
            {APP_CONFIG.name}{" "}
            <span className="jp-text font-normal text-ink-muted">
              {APP_CONFIG.kanjiName}
            </span>
          </p>
          <p className="leading-relaxed">{messages.footer.disclaimer}</p>
          <p className="text-xs text-ink-muted">
            {messages.footer.localFirstNote}
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
          <Link
            href={`/${locale}/licenses`}
            className="inline-flex min-h-11 items-center rounded-lg border border-border bg-canvas px-4 text-sm font-medium text-ink transition-colors hover:border-border-strong hover:bg-elevated"
          >
            {messages.footer.licenseLink}
          </Link>
        </div>
      </div>
    </footer>
  );
}
