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
    <footer className="mt-16 border-t border-border bg-surface pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-0">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 py-8 text-sm text-ink-secondary sm:flex-row sm:items-start sm:justify-between sm:px-6">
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

        <nav
          aria-label="Footer"
          className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-end"
        >
          <Link
            href={`/${locale}/progress`}
            className="inline-flex min-h-11 items-center rounded-lg border border-border bg-canvas px-4 text-sm font-medium text-ink transition-colors hover:border-border-strong hover:bg-elevated"
          >
            {messages.footer.progressLink}
          </Link>
          <Link
            href={`/${locale}/licenses`}
            className="inline-flex min-h-11 items-center rounded-lg border border-border bg-canvas px-4 text-sm font-medium text-ink transition-colors hover:border-border-strong hover:bg-elevated"
          >
            {messages.footer.licenseLink}
          </Link>
          <Link
            href={`/${locale}?intro=1`}
            className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-ink-muted transition-colors hover:bg-elevated hover:text-ink"
          >
            {messages.footer.introLink}
          </Link>
        </nav>
      </div>
    </footer>
  );
}
