export type Locale = "id" | "en";

export interface BilingualText {
  id: string;
  en?: string;
}

export interface ResolvedText {
  text: string;
  isFallback: boolean;
}

export const SUPPORTED_LOCALES: readonly Locale[] = ["id", "en"];

export function isLocale(value: string): value is Locale {
  return value === "id" || value === "en";
}

export function resolveBilingual(
  content: BilingualText,
  locale: Locale,
): ResolvedText {
  if (locale === "en") {
    const english = content.en?.trim();
    if (english) {
      return { text: english, isFallback: false };
    }
    return { text: content.id, isFallback: true };
  }

  return { text: content.id, isFallback: false };
}

export function switchLocalePath(pathname: string, targetLocale: Locale): string {
  if (!pathname || pathname === "/") {
    return `/${targetLocale}`;
  }

  const normalized = pathname.startsWith("/") ? pathname : `/${pathname}`;
  const match = /^\/(id|en)(\/.*)?$/.exec(normalized);

  if (match) {
    return `/${targetLocale}${match[2] ?? ""}`;
  }

  return `/${targetLocale}${normalized}`;
}
