"use client";

import Link from "next/link";
import type { TokenSegment } from "@/lib/content/schema";
import { resolveContentHref } from "@/lib/content/routes";
import type { Locale } from "@/lib/i18n";
import { useAppPreferences } from "./AppPreferencesProvider";

interface AnnotatedTextProps {
  segments: readonly TokenSegment[];
  locale: Locale;
  textClassName?: string;
  romajiClassName?: string;
}

function formatRomaji(segments: readonly TokenSegment[]): string {
  const joined = segments
    .map((segment) => segment.romaji?.trim() ?? "")
    .filter((part) => part.length > 0)
    .join(" ")
    .replace(/\s+([,.\u3001\u3002!?])/g, "$1");
  if (!joined) return "";
  return joined.charAt(0).toUpperCase() + joined.slice(1);
}

function splitTrailingPunctuation(surface: string): {
  core: string;
  trailing: string;
} {
  const match = /^([\s\S]*?)([。、！？.,!?]+)$/.exec(surface);
  if (!match || !match[1]) {
    return { core: surface, trailing: "" };
  }
  return { core: match[1], trailing: match[2] };
}

export function AnnotatedText({
  segments,
  locale,
  textClassName = "jp-text text-xl font-medium tracking-wide text-ink sm:text-2xl",
  romajiClassName = "mt-1.5 text-sm text-ink-secondary",
}: AnnotatedTextProps) {
  const { preferences } = useAppPreferences();
  const romajiLine = formatRomaji(segments);

  return (
    <div>
      <p className={textClassName}>
        {segments.map((segment, index) => {
          const { core, trailing } = splitTrailingPunctuation(segment.surface);
          const inner =
            segment.reading && segment.reading !== core ? (
              <ruby>
                {core}
                {preferences.showFurigana ? <rt>{segment.reading}</rt> : null}
              </ruby>
            ) : (
              core
            );

          const href = segment.refId
            ? resolveContentHref(segment.refId, locale)
            : null;

          if (href) {
            return (
              <span key={`${segment.surface}-${index}`}>
                <Link
                  href={href}
                  className="rounded px-0.5 text-ink underline decoration-accent/50 decoration-dotted underline-offset-4 transition-colors hover:bg-accent-soft hover:text-accent hover:decoration-solid"
                >
                  {inner}
                </Link>
                {trailing}
              </span>
            );
          }

          return (
            <span key={`${segment.surface}-${index}`}>
              {inner}
              {trailing}
            </span>
          );
        })}
      </p>

      {preferences.showRomaji && romajiLine ? (
        <p className={romajiClassName}>{romajiLine}</p>
      ) : null}
    </div>
  );
}
