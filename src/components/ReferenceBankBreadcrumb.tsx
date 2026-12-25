import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";

export type ReferenceBankSection =
  | "kana"
  | "kanji"
  | "vocab"
  | "bunpou"
  | "dokkai"
  | "choukai";

interface ReferenceBankBreadcrumbProps {
  locale: Locale;
  section: ReferenceBankSection;
  currentLabel?: string;
}

export function ReferenceBankBreadcrumb({
  locale,
  section,
  currentLabel,
}: ReferenceBankBreadcrumbProps) {
  const messages = getMessages(locale);
  const n = messages.nav;

  const sectionLabels: Record<ReferenceBankSection, string> = {
    kana: n.kana,
    kanji: n.kanji,
    vocab: n.vocab,
    bunpou: n.bunpou,
    dokkai: n.dokkai,
    choukai: n.choukai,
  };

  const sectionLabel = sectionLabels[section];
  const sectionHref = `/${locale}/${section}`;
  const isDetail = Boolean(currentLabel);

  return (
    <nav aria-label={n.breadcrumbLabel} className="min-w-0 lg:hidden">
      <ol className="flex flex-wrap items-center gap-1 text-xs font-medium text-ink-muted sm:text-sm">
        <li className="shrink-0">{n.groupReference}</li>
        <li aria-hidden="true" className="shrink-0 text-ink-muted">
          <ChevronRight className="h-3.5 w-3.5" />
        </li>
        <li className="min-w-0">
          {isDetail ? (
            <Link
              href={sectionHref}
              className="inline-flex min-h-11 items-center rounded-md px-1.5 text-ink-secondary transition-colors hover:bg-elevated hover:text-ink"
            >
              {sectionLabel}
            </Link>
          ) : (
            <span aria-current="page" className="px-1 font-semibold text-ink">
              {sectionLabel}
            </span>
          )}
        </li>
        {isDetail ? (
          <>
            <li aria-hidden="true" className="shrink-0 text-ink-muted">
              <ChevronRight className="h-3.5 w-3.5" />
            </li>
            <li className="min-w-0 truncate">
              <span aria-current="page" className="px-1 font-semibold text-ink">
                {currentLabel}
              </span>
            </li>
          </>
        ) : null}
      </ol>
    </nav>
  );
}
