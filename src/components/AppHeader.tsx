"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Languages, Monitor, Moon, RotateCcw, Sun } from "lucide-react";
import { APP_CONFIG } from "@/config/app";
import { switchLocalePath, type Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import type { ThemePreference } from "@/lib/storage";
import { useAppPreferences } from "./AppPreferencesProvider";
import { GlobalSearch } from "./GlobalSearch";

interface AppHeaderProps {
  locale: Locale;
}

const THEME_ICON: Record<ThemePreference, typeof Sun> = {
  light: Sun,
  dark: Moon,
  system: Monitor,
};

export function AppHeader({ locale }: AppHeaderProps) {
  const pathname = usePathname() || `/${locale}`;
  const messages = getMessages(locale);
  const {
    status,
    preferences,
    toggleFurigana,
    toggleRomaji,
    cycleTheme,
    syncLocale,
    retryLoad,
    resetLocalData,
  } = useAppPreferences();
  const [urlSuffix, setUrlSuffix] = useState("");

  useEffect(() => {
    document.documentElement.lang = locale;
    syncLocale(locale);
  }, [locale, syncLocale]);

  useEffect(() => {
    const syncSuffix = () => {
      setUrlSuffix(`${window.location.search}${window.location.hash}`);
    };
    syncSuffix();
    window.addEventListener("hashchange", syncSuffix);
    window.addEventListener("popstate", syncSuffix);
    return () => {
      window.removeEventListener("hashchange", syncSuffix);
      window.removeEventListener("popstate", syncSuffix);
    };
  }, [pathname]);

  const targetLocale: Locale = locale === "id" ? "en" : "id";
  const switchedHref = `${switchLocalePath(pathname, targetLocale)}${urlSuffix}`;
  const controlsDisabled = status !== "ready";

  const themeLabels: Record<ThemePreference, string> = {
    light: messages.controls.themeLight,
    dark: messages.controls.themeDark,
    system: messages.controls.themeSystem,
  };
  const themeLabel = themeLabels[preferences.theme];
  const ThemeIcon = THEME_ICON[preferences.theme];

  const navItems: readonly { href: string; label: string; matches: readonly string[] }[] = [
    { href: `/${locale}/kana`, label: messages.nav.kana, matches: [`/${locale}/kana`] },
    {
      href: `/${locale}/n5`,
      label: messages.nav.n5,
      matches: [
        `/${locale}/n5`,
        `/${locale}/kanji`,
        `/${locale}/vocab`,
        `/${locale}/bunpou`,
        `/${locale}/dokkai`,
        `/${locale}/choukai`,
      ],
    },
    {
      href: `/${locale}/exams`,
      label: messages.nav.exams,
      matches: [`/${locale}/exams`],
    },
    {
      href: `/${locale}/progress`,
      label: messages.nav.progress,
      matches: [
        `/${locale}/progress`,
        `/${locale}/review`,
        `/${locale}/wrong-answers`,
      ],
    },
    { href: `/${locale}#roadmap`, label: messages.nav.roadmap, matches: [] },
    { href: `/${locale}/licenses`, label: messages.nav.licenses, matches: [`/${locale}/licenses`] },
  ];

  const renderNavLinks = () =>
    navItems.map((item) => {
      const isActive = item.matches.some(
        (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
      );
      return (
        <Link
          key={item.href}
          href={item.href}
          aria-current={isActive ? "page" : undefined}
          className={`inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-medium transition-colors ${
            isActive
              ? "bg-accent-soft text-accent"
              : "text-ink-secondary hover:bg-elevated hover:text-ink"
          }`}
        >
          {item.label}
        </Link>
      );
    });

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border bg-canvas/95 backdrop-blur-sm">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-4">
            <Link
              href={`/${locale}`}
              className="inline-flex min-h-11 items-center gap-2.5 rounded-lg pr-2 text-ink transition-colors hover:text-accent"
            >
              <span
                className="jp-text inline-flex h-8 w-8 items-center justify-center rounded border border-stamp/40 bg-stamp/10 text-xs font-bold leading-none tracking-tight text-stamp"
                aria-hidden="true"
              >
                {APP_CONFIG.kanjiName}
              </span>
              <span className="text-lg font-bold tracking-tight">
                {APP_CONFIG.name}
              </span>
            </Link>

            <nav
              aria-label={messages.nav.primaryLabel}
              className="hidden items-center gap-1 md:flex"
            >
              {renderNavLinks()}
            </nav>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label={messages.controls.groupLabel}
          >
            <GlobalSearch locale={locale} />

            <button
              type="button"
              onClick={toggleFurigana}
              aria-pressed={preferences.showFurigana}
              aria-label={
                preferences.showFurigana
                  ? messages.controls.furiganaOn
                  : messages.controls.furiganaOff
              }
              disabled={controlsDisabled}
              className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors active:scale-[0.98] disabled:opacity-60 ${
                preferences.showFurigana
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-border bg-surface text-ink-secondary hover:bg-elevated hover:text-ink"
              }`}
            >
              <span className="jp-text text-sm leading-none" aria-hidden="true">
                ふ
              </span>
              <span className="hidden sm:inline">
                {messages.controls.furigana}
              </span>
            </button>

            <button
              type="button"
              onClick={toggleRomaji}
              aria-pressed={preferences.showRomaji}
              aria-label={
                preferences.showRomaji
                  ? messages.controls.romajiOn
                  : messages.controls.romajiOff
              }
              disabled={controlsDisabled}
              className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors active:scale-[0.98] disabled:opacity-60 ${
                preferences.showRomaji
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-border bg-surface text-ink-secondary hover:bg-elevated hover:text-ink"
              }`}
            >
              <span className="font-semibold leading-none" aria-hidden="true">
                Aa
              </span>
              <span className="hidden sm:inline">
                {messages.controls.romaji}
              </span>
            </button>

            <button
              type="button"
              onClick={cycleTheme}
              aria-label={`${messages.controls.theme}: ${themeLabel}`}
              title={`${messages.controls.theme}: ${themeLabel}`}
              disabled={controlsDisabled}
              className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 text-xs font-semibold text-ink-secondary transition-colors hover:bg-elevated hover:text-ink active:scale-[0.98] disabled:opacity-60"
            >
              <ThemeIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{themeLabel}</span>
            </button>

            <Link
              href={switchedHref}
              scroll={false}
              aria-label={messages.controls.switchLanguage}
              title={messages.controls.switchLanguage}
              className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 text-xs font-semibold uppercase text-ink transition-colors hover:bg-elevated active:scale-[0.98]"
            >
              <Languages className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{targetLocale.toUpperCase()}</span>
            </Link>
          </div>
        </div>

        <nav
          aria-label={messages.nav.mobileLabel}
          className="flex items-center gap-1 border-t border-border px-4 py-1 md:hidden"
        >
          {renderNavLinks()}
        </nav>
      </header>

      {status === "error" ? (
        <div
          role="alert"
          className="border-b border-danger/30 bg-danger-soft px-4 py-3 sm:px-6"
        >
          <div className="mx-auto flex w-full max-w-5xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-0.5 text-sm">
              <p className="font-semibold text-danger">
                {messages.controls.preferencesErrorTitle}
              </p>
              <p className="text-ink-secondary">
                {messages.controls.preferencesErrorBody}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={retryLoad}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3.5 text-xs font-semibold text-ink transition-colors hover:bg-elevated"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                {messages.controls.retry}
              </button>
              <button
                type="button"
                onClick={resetLocalData}
                className="inline-flex min-h-11 items-center rounded-lg bg-danger px-3.5 text-xs font-semibold text-danger-ink transition-opacity hover:opacity-90"
              >
                {messages.controls.resetLocalData}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
