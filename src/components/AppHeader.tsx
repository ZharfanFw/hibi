"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  BookOpen,
  ClipboardCheck,
  Home,
  Languages,
  Layers,
  LogIn,
  LogOut,
  Monitor,
  Moon,
  RotateCcw,
  SlidersHorizontal,
  Sun,
  X,
} from "lucide-react";
import { APP_CONFIG } from "@/config/app";
import { switchLocalePath, type Locale } from "@/lib/i18n";
import { isLandingPathname } from "@/lib/landing";
import { getMessages } from "@/lib/messages";
import type { ThemePreference } from "@/lib/storage";
import { useAppPreferences } from "./AppPreferencesProvider";
import { GlobalSearch } from "./GlobalSearch";
import { LandingLoginModal } from "./LandingLoginModal";
import { LogoutConfirmDialog } from "./LogoutConfirmDialog";
import { SyncStatusBadge } from "./SyncStatusBadge";

interface AppHeaderProps {
  locale: Locale;
}

interface NavDestination {
  id: "home" | "learn" | "review" | "exams";
  href: string;
  label: string;
  icon: typeof Home;
  isActive: (pathname: string, locale: Locale) => boolean;
}

const THEME_OPTIONS: ReadonlyArray<{
  value: ThemePreference;
  icon: typeof Sun;
}> = [
  { value: "light", icon: Sun },
  { value: "dark", icon: Moon },
  { value: "system", icon: Monitor },
];

function StorageErrorBanner({
  locale,
  onRetry,
  onReset,
}: {
  locale: Locale;
  onRetry: () => void;
  onReset: () => void;
}) {
  const messages = getMessages(locale);

  return (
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
            onClick={onRetry}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3.5 text-xs font-semibold text-ink transition-colors hover:bg-elevated"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            {messages.controls.retry}
          </button>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-11 items-center rounded-lg bg-danger px-3.5 text-xs font-semibold text-danger-ink transition-opacity hover:opacity-90"
          >
            {messages.controls.resetLocalData}
          </button>
        </div>
      </div>
    </div>
  );
}

export function AppHeader({ locale }: AppHeaderProps) {
  const pathname = usePathname() || `/${locale}`;
  const messages = getMessages(locale);
  const popoverId = useId();
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const firstControlRef = useRef<HTMLButtonElement | null>(null);

  const {
    status,
    preferences,
    auth,
    sync,
    toggleFurigana,
    toggleRomaji,
    cycleTheme,
    setTheme,
    syncLocale,
    retrySync,
    logout,
    retryLoad,
    resetLocalData,
  } = useAppPreferences();

  const [urlSuffix, setUrlSuffix] = useState("");
  const [utilitiesOpen, setUtilitiesOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const isLanding = isLandingPathname(pathname, locale);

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

  const closeUtilities = useCallback((restoreFocus = false) => {
    setUtilitiesOpen(false);
    if (restoreFocus) {
      requestAnimationFrame(() => {
        triggerRef.current?.focus();
      });
    }
  }, []);

  useEffect(() => {
    if (!utilitiesOpen) return;
    requestAnimationFrame(() => {
      firstControlRef.current?.focus();
    });

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (
        popoverRef.current?.contains(target) ||
        triggerRef.current?.contains(target)
      ) {
        return;
      }
      closeUtilities(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeUtilities(true);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [utilitiesOpen, closeUtilities]);

  const targetLocale: Locale = locale === "id" ? "en" : "id";
  const switchedHref = `${switchLocalePath(pathname, targetLocale)}${urlSuffix}`;
  const controlsDisabled = status !== "ready";

  const themeLabels: Record<ThemePreference, string> = {
    light: messages.controls.themeLight,
    dark: messages.controls.themeDark,
    system: messages.controls.themeSystem,
  };

  if (isLanding) {
    const ActiveThemeIcon =
      preferences.theme === "dark"
        ? Moon
        : preferences.theme === "light"
          ? Sun
          : Monitor;

    return (
      <>
        <header className="sticky top-0 z-40 border-b border-border bg-canvas/95 backdrop-blur-sm">
          <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
            <Link
              href={`/${locale}`}
              className="inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-lg pr-2 text-ink transition-colors hover:text-accent"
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

            <div className="flex shrink-0 items-center gap-1.5">
              <Link
                href={switchedHref}
                scroll={false}
                aria-label={messages.controls.switchLanguage}
                className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-lg border border-border bg-surface px-2.5 text-xs font-semibold text-ink-secondary transition-colors hover:bg-elevated hover:text-ink"
              >
                <Languages className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="uppercase">{targetLocale}</span>
              </Link>

              <button
                type="button"
                onClick={cycleTheme}
                disabled={controlsDisabled}
                aria-label={`${messages.controls.theme}: ${themeLabels[preferences.theme]}`}
                title={`${messages.controls.theme}: ${themeLabels[preferences.theme]}`}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-border bg-surface text-ink-secondary transition-colors hover:bg-elevated hover:text-ink disabled:opacity-60"
              >
                <ActiveThemeIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => setLoginOpen(true)}
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3.5 text-xs font-semibold text-ink transition-colors hover:bg-elevated sm:px-4"
              >
                <LogIn className="h-4 w-4 shrink-0 text-ink-secondary" aria-hidden="true" />
                <span>{messages.landing.signIn}</span>
              </button>
            </div>
          </div>
        </header>

        <LandingLoginModal
          open={loginOpen}
          locale={locale}
          onClose={() => setLoginOpen(false)}
        />

        {status === "error" ? (
          <StorageErrorBanner
            locale={locale}
            onRetry={retryLoad}
            onReset={resetLocalData}
          />
        ) : null}
      </>
    );
  }

  const navItems: readonly NavDestination[] = [
    {
      id: "home",
      href: `/${locale}/learn`,
      label: messages.nav.home,
      icon: Home,
      isActive: (path, loc) => path === `/${loc}/learn`,
    },
    {
      id: "learn",
      href: `/${locale}/n5`,
      label: messages.nav.learn,
      icon: BookOpen,
      isActive: (path, loc) =>
        path.startsWith(`/${loc}/learn/`) ||
        [
          `/${loc}/n5`,
          `/${loc}/kana`,
          `/${loc}/kanji`,
          `/${loc}/vocab`,
          `/${loc}/bunpou`,
          `/${loc}/dokkai`,
          `/${loc}/choukai`,
        ].some((prefix) => path === prefix || path.startsWith(`${prefix}/`)),
    },
    {
      id: "review",
      href: `/${locale}/review`,
      label: messages.nav.review,
      icon: Layers,
      isActive: (path, loc) =>
        [`/${loc}/review`, `/${loc}/wrong-answers`].some(
          (prefix) => path === prefix || path.startsWith(`${prefix}/`),
        ),
    },
    {
      id: "exams",
      href: `/${locale}/exams`,
      label: messages.nav.exams,
      icon: ClipboardCheck,
      isActive: (path, loc) =>
        path === `/${loc}/exams` || path.startsWith(`/${loc}/exams/`),
    },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border bg-canvas/95 backdrop-blur-sm">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-4 lg:gap-6">
            <Link
              href={`/${locale}/learn`}
              className="inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-lg pr-2 text-ink transition-colors hover:text-accent"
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
              {navItems.map((item) => {
                const isActive = item.isActive(pathname, locale);
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`inline-flex min-h-11 items-center rounded-lg px-3.5 text-sm font-medium whitespace-nowrap transition-colors ${
                      isActive
                        ? "bg-accent-soft text-accent"
                        : "text-ink-secondary hover:bg-elevated hover:text-ink"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div
            className="relative flex shrink-0 items-center gap-1.5"
            role="group"
            aria-label={messages.controls.groupLabel}
          >
            <GlobalSearch locale={locale} />

            <button
              ref={triggerRef}
              type="button"
              onClick={() => setUtilitiesOpen((prev) => !prev)}
              aria-haspopup="dialog"
              aria-expanded={utilitiesOpen}
              aria-controls={utilitiesOpen ? popoverId : undefined}
              aria-label={messages.controls.utilitiesTitle}
              title={messages.controls.utilitiesLabel}
              className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors active:scale-[0.98] ${
                utilitiesOpen
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-border bg-surface text-ink-secondary hover:bg-elevated hover:text-ink"
              }`}
            >
              <SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">
                {messages.controls.utilitiesLabel}
              </span>
            </button>

            {utilitiesOpen ? (
              <div
                ref={popoverRef}
                id={popoverId}
                role="dialog"
                aria-modal="false"
                aria-label={messages.controls.utilitiesTitle}
                className="absolute top-full right-0 z-50 mt-2 w-[min(calc(100vw-2rem),19rem)] space-y-4 rounded-2xl border border-border-strong bg-surface p-4 shadow-xl"
              >
                <div className="flex items-center justify-between gap-2 border-b border-border pb-2.5">
                  <p className="text-sm font-semibold text-ink">
                    {messages.controls.utilitiesTitle}
                  </p>
                  <button
                    type="button"
                    onClick={() => closeUtilities(true)}
                    aria-label={messages.controls.closePopover}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-ink-secondary transition-colors hover:bg-elevated hover:text-ink"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-ink-muted">
                    {messages.controls.readingAidsLabel}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      ref={firstControlRef}
                      type="button"
                      onClick={toggleFurigana}
                      aria-pressed={preferences.showFurigana}
                      aria-label={
                        preferences.showFurigana
                          ? messages.controls.furiganaOn
                          : messages.controls.furiganaOff
                      }
                      disabled={controlsDisabled}
                      className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors disabled:opacity-60 ${
                        preferences.showFurigana
                          ? "border-accent bg-accent-soft text-accent"
                          : "border-border bg-canvas text-ink-secondary hover:bg-elevated hover:text-ink"
                      }`}
                    >
                      <span className="jp-text text-sm leading-none" aria-hidden="true">
                        ふ
                      </span>
                      <span>{messages.controls.furigana}</span>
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
                      className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors disabled:opacity-60 ${
                        preferences.showRomaji
                          ? "border-accent bg-accent-soft text-accent"
                          : "border-border bg-canvas text-ink-secondary hover:bg-elevated hover:text-ink"
                      }`}
                    >
                      <span className="font-semibold leading-none" aria-hidden="true">
                        Aa
                      </span>
                      <span>{messages.controls.romaji}</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-ink-muted">
                    {messages.controls.theme}
                  </p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {THEME_OPTIONS.map(({ value, icon: Icon }) => {
                      const active = preferences.theme === value;
                      return (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setTheme(value)}
                          aria-pressed={active}
                          disabled={controlsDisabled}
                          className={`inline-flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-lg border px-2 text-[11px] font-semibold transition-colors disabled:opacity-60 ${
                            active
                              ? "border-accent bg-accent-soft text-accent"
                              : "border-border bg-canvas text-ink-secondary hover:bg-elevated hover:text-ink"
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{themeLabels[value]}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-ink-muted">
                    {messages.controls.languageLabel}
                  </p>
                  <Link
                    href={switchedHref}
                    scroll={false}
                    onClick={() => closeUtilities(false)}
                    aria-label={messages.controls.switchLanguage}
                    className="inline-flex min-h-11 w-full items-center justify-between rounded-lg border border-border bg-canvas px-3 text-sm font-medium text-ink transition-colors hover:bg-elevated"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Languages className="h-4 w-4 text-ink-secondary" aria-hidden="true" />
                      {messages.controls.switchLanguage}
                    </span>
                    <span className="rounded bg-elevated px-1.5 py-0.5 text-xs font-semibold uppercase text-ink-secondary">
                      {targetLocale.toUpperCase()}
                    </span>
                  </Link>
                </div>

                <div className="space-y-2.5 border-t border-border pt-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-ink-muted">
                      {messages.controls.syncStatusLabel}
                    </p>
                    <Link
                      href={`/${locale}/progress`}
                      onClick={() => closeUtilities(false)}
                      className="inline-flex min-h-8 items-center rounded-md px-2 text-xs font-semibold text-accent transition-colors hover:bg-accent-soft"
                    >
                      {messages.controls.manageDataLink}
                    </Link>
                  </div>
                  <SyncStatusBadge
                    locale={locale}
                    status={sync.status}
                    lastSyncedAt={sync.lastSyncedAt}
                    onRetry={() => {
                      void retrySync();
                    }}
                    compact
                  />
                  <div className="pt-1">
                    {auth.status === "authenticated" && auth.user ? (
                      <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-canvas px-2.5 py-2">
                        <span className="truncate text-xs font-medium text-ink">
                          {auth.user.email ?? auth.user.id.slice(0, 8)}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            closeUtilities(false);
                            setLogoutOpen(true);
                          }}
                          className="inline-flex min-h-8 shrink-0 items-center gap-1 rounded-md border border-border-strong bg-surface px-2.5 text-xs font-semibold text-ink transition-colors hover:bg-elevated"
                        >
                          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{messages.controls.signOut}</span>
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          closeUtilities(false);
                          setLoginOpen(true);
                        }}
                        className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg border border-border-strong bg-canvas px-3 text-xs font-semibold text-ink transition-colors hover:bg-elevated"
                      >
                        <LogIn className="h-3.5 w-3.5 text-ink-secondary" aria-hidden="true" />
                        <span>{messages.controls.signIn}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </header>

      <nav
        aria-label={messages.nav.mobileLabel}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-canvas/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm md:hidden"
      >
        <div className="mx-auto grid w-full max-w-5xl grid-cols-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.isActive(pathname, locale);
            return (
              <Link
                key={item.id}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`relative flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 px-1 py-1.5 text-[11px] font-semibold transition-colors ${
                  isActive
                    ? "text-accent"
                    : "text-ink-secondary hover:text-ink"
                }`}
              >
                {isActive ? (
                  <span
                    className="absolute top-0 h-0.5 w-10 rounded-full bg-accent"
                    aria-hidden="true"
                  />
                ) : null}
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {status === "error" ? (
        <StorageErrorBanner
          locale={locale}
          onRetry={retryLoad}
          onReset={resetLocalData}
        />
      ) : null}

      <LandingLoginModal
        open={loginOpen}
        locale={locale}
        onClose={() => setLoginOpen(false)}
      />

      <LogoutConfirmDialog
        open={logoutOpen}
        locale={locale}
        onCancel={() => setLogoutOpen(false)}
        onConfirm={async (clearLocalData) => {
          await logout({ clearLocalData });
          setLogoutOpen(false);
        }}
      />
    </>
  );
}
