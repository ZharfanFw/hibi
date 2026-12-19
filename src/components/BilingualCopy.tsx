import { resolveBilingual, type BilingualText, type Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";

interface BilingualCopyProps {
  content: BilingualText;
  locale: Locale;
  className?: string;
}

export function BilingualCopy({
  content,
  locale,
  className,
}: BilingualCopyProps) {
  const { text, isFallback } = resolveBilingual(content, locale);
  const messages = getMessages(locale);

  return (
    <span className={className}>
      {text}
      {isFallback ? (
        <span
          className="ml-1.5 inline-flex items-center rounded border border-border-strong bg-elevated px-1.5 py-0.5 align-middle text-[11px] font-medium leading-none text-ink-secondary"
          title={messages.fallback.ariaLabel}
        >
          <span aria-hidden="true">{messages.fallback.badge}</span>
          <span className="sr-only">{messages.fallback.ariaLabel}</span>
        </span>
      ) : null}
    </span>
  );
}
