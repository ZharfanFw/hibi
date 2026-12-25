"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Fragment,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ArrowLeft,
  ChevronRight,
  Languages,
  LogIn,
  Monitor,
  Moon,
  PanelLeftOpen,
  RotateCcw,
  SlidersHorizontal,
  Sun,
  X,
} from "lucide-react";
import { APP_CONFIG } from "@/config/app";
import { switchLocalePath, type Locale } from "@/lib/i18n";
import { isLandingPathname } from "@/lib/landing";
import { getMessages } from "@/lib/messages";
import {
  countUnresolvedWrongAnswers,
  getFocusModeExitLink,
  getWorkspaceBreadcrumbs,
} from "@/lib/navigation";
import { getDueCardIds } from "@/lib/srs";
import type { ThemePreference } from "@/lib/storage";
import { useAppPreferences } from "./AppPreferencesProvider";
import { GlobalSearch } from "./GlobalSearch";
import { LandingLoginModal } from "./LandingLoginModal";
import { LogoutConfirmDialog } from "./LogoutConfirmDialog";
import { MobileBottomNav } from "./MobileBottomNav";
import { PreferencesPanel } from "./PreferencesPanel";
import { StudySidebar } from "./StudySidebar";
import {
  WorkspaceShellProvider,
  useWorkspaceShell,
} from "./WorkspaceShellContext";

interface WorkspaceShellProps {
  locale: Locale;
  footer: ReactNode;
  children: ReactNode;
}

function StorageErrorBanner({
  locale,
  wide,
  onRetry,
  onReset,
}: {
  locale: Locale;
  wide: boolean;
  onRetry: () => void;
  onReset: () => void;
}) {
  const messages = getMessages(locale);

  return (
    <div
      role="alert"
      className="border-b border-danger/30 bg-danger-soft px-4 py-3 sm:px-6 lg:px-8"
    >
      <div
        className={`mx-auto flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between ${
          wide ? "max-w-6xl" : "max-w-5xl"
        }`}
      >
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

function PreferencesDialog({
  open,
  locale,
  switchedHref,
  onClose,
  onRequestSignIn,
  onRequestSignOut,
}: {
  open: boolean;
  locale: Locale;
  switchedHref: string;
  onClose: (restoreFocus?: boolean) => void;
  onRequestSignIn: () => void;
  onRequestSignOut: () => void;
}) {
  const messages = getMessages(locale);
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const firstControlRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const restoreFocusOnCloseRef = useRef(true);

  useEffect(() => {
    if (!open) return;
    restoreFocusOnCloseRef.current = true;
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    requestAnimationFrame(() => {
      firstControlRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        restoreFocusOnCloseRef.current = true;
        onClose(true);
        return;
      }
      if (event.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      if (restoreFocusOnCloseRef.current) {
        requestAnimationFrame(() => {
          previousFocusRef.current?.focus();
        });
      }
    };
  }, [open, onClose]);

  if (!open) return null;

  const dismissWithFocus = () => {
    restoreFocusOnCloseRef.current = true;
    onClose(true);
  };

  const dismissWithoutFocus = () => {
    restoreFocusOnCloseRef.current = false;
    onClose(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-xs"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          dismissWithFocus();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-sm rounded-2xl border border-border-strong bg-surface p-5 shadow-2xl"
      >
        <div className="mb-4 flex items-center justify-between gap-2 border-b border-border pb-3">
          <h2 id={titleId} className="text-base font-bold tracking-tight text-ink">
            {messages.controls.utilitiesTitle}
          </h2>
          <button
            type="button"
            onClick={dismissWithFocus}
            aria-label={messages.controls.closePopover}
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-ink-secondary transition-colors hover:bg-elevated hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <PreferencesPanel
          locale={locale}
          switchedHref={switchedHref}
          firstControlRef={firstControlRef}
          onNavigate={dismissWithoutFocus}
          onRequestSignIn={() => {
            dismissWithoutFocus();
            onRequestSignIn();
          }}
          onRequestSignOut={() => {
            dismissWithoutFocus();
            onRequestSignOut();
          }}
        />
      </div>
    </div>
  );
}

function WorkspaceShellInner({
  locale,
  pathname,
  switchedHref,
  footer,
  children,
}: WorkspaceShellProps & { pathname: string; switchedHref: string }) {
  const messages = getMessages(locale);
  const {
    status,
    snapshot,
    activeTrack,
    logout,
    retryLoad,
    resetLocalData,
  } = useAppPreferences();
  const {
    sidebarVisible,
    sidebarCollapsed,
    focusMode,
    isFocusMode,
    breadcrumbDetailLabel,
    breadcrumbContext,
    expandSidebar,
    searchOpen,
    setSearchOpen,
    preferencesOpen,
    setPreferencesOpen,
    openPreferences,
    showNavigationButtonRef,
  } = useWorkspaceShell();

  const [loginOpen, setLoginOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  const badgeCounts = useMemo(() => {
    if (status !== "ready") {
      return { dueCount: 0, wrongCount: 0 };
    }
    return {
      dueCount: getDueCardIds(snapshot.srsCards).length,
      wrongCount: countUnresolvedWrongAnswers(snapshot.wrongAnswers),
    };
  }, [status, snapshot.srsCards, snapshot.wrongAnswers]);

  const breadcrumbs = useMemo(
    () =>
      getWorkspaceBreadcrumbs(
        pathname,
        locale,
        messages,
        breadcrumbDetailLabel,
        {
          activeTrack,
          ...(breadcrumbContext?.unitTrack
            ? { unitTrack: breadcrumbContext.unitTrack }
            : {}),
          ...(breadcrumbContext?.unitStageOrder !== undefined
            ? { unitStageOrder: breadcrumbContext.unitStageOrder }
            : {}),
        },
      ),
    [pathname, locale, messages, breadcrumbDetailLabel, activeTrack, breadcrumbContext],
  );

  const closePreferences = useCallback(() => {
    setPreferencesOpen(false);
  }, [setPreferencesOpen]);

  const showFocusExitButton = isFocusMode && (!sidebarVisible || sidebarCollapsed);

  const focusExitLink = useMemo(
    () => getFocusModeExitLink(pathname, locale, messages, focusMode),
    [pathname, locale, messages, focusMode],
  );

  return (
    <div className="flex min-h-dvh bg-canvas text-ink">
      <StudySidebar
        locale={locale}
        pathname={pathname}
        badgeCounts={badgeCounts}
        badgeStatus={status}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-border bg-canvas/95 backdrop-blur-sm">
          <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden">
              {focusExitLink ? (
                <Link
                  href={focusExitLink.href}
                  className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-2.5 text-xs font-semibold whitespace-nowrap text-ink transition-colors hover:bg-elevated lg:min-h-9"
                >
                  <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="sm:hidden">{focusExitLink.shortLabel}</span>
                  <span className="hidden sm:inline">{focusExitLink.label}</span>
                </Link>
              ) : (
                <Link
                  href={`/${locale}/learn`}
                  className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg pr-1 text-ink transition-colors hover:text-accent lg:hidden"
                >
                  <span
                    className="jp-text inline-flex h-8 w-8 shrink-0 items-center justify-center rounded border border-stamp/40 bg-stamp/10 text-xs font-bold leading-none tracking-tight text-stamp"
                    aria-hidden="true"
                  >
                    {APP_CONFIG.kanjiName}
                  </span>
                  <span className="text-base font-bold tracking-tight">
                    {APP_CONFIG.name}
                  </span>
                </Link>
              )}

              {showFocusExitButton ? (
                <button
                  ref={showNavigationButtonRef}
                  type="button"
                  onClick={expandSidebar}
                  className="hidden min-h-9 shrink-0 items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-2.5 text-xs font-semibold whitespace-nowrap text-ink transition-colors hover:bg-elevated lg:inline-flex"
                >
                  <PanelLeftOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{messages.nav.focusModeExit}</span>
                </button>
              ) : null}

              <nav
                aria-label={messages.nav.breadcrumbLabel}
                className="hidden min-w-0 flex-1 items-center overflow-hidden lg:flex"
              >
                <ol className="flex min-w-0 items-center gap-1 text-sm">
                  {breadcrumbs.map((crumb, idx) => {
                    const isLast = idx === breadcrumbs.length - 1;
                    return (
                      <Fragment key={`${crumb.label}-${idx}`}>
                        {idx > 0 ? (
                          <li aria-hidden="true" className="shrink-0 text-ink-muted">
                            <ChevronRight className="h-3.5 w-3.5" />
                          </li>
                        ) : null}
                        <li className="min-w-0 truncate">
                          {crumb.href && !isLast ? (
                            <Link
                              href={crumb.href}
                              className="rounded px-1 py-0.5 text-ink-secondary transition-colors hover:bg-elevated hover:text-ink"
                            >
                              {crumb.label}
                            </Link>
                          ) : (
                            <span
                              aria-current={isLast ? "page" : undefined}
                              className={
                                isLast
                                  ? "px-1 font-semibold text-ink"
                                  : "px-1 text-ink-muted"
                              }
                            >
                              {crumb.label}
                            </span>
                          )}
                        </li>
                      </Fragment>
                    );
                  })}
                </ol>
              </nav>
            </div>

            <div
              className="flex shrink-0 items-center gap-1.5"
              role="group"
              aria-label={messages.controls.groupLabel}
            >
              {focusMode !== "hidden" ? (
                <GlobalSearch
                  locale={locale}
                  open={searchOpen}
                  onOpenChange={setSearchOpen}
                  triggerVariant="compact"
                />
              ) : null}

              <button
                type="button"
                onClick={openPreferences}
                aria-haspopup="dialog"
                aria-expanded={preferencesOpen}
                aria-label={messages.controls.utilitiesTitle}
                title={messages.controls.preferencesAndAccount}
                className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 text-xs font-medium text-ink-secondary transition-colors hover:bg-elevated hover:text-ink active:scale-[0.98]"
              >
                <SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">
                  {messages.controls.utilitiesLabel}
                </span>
              </button>
            </div>
          </div>
        </header>

        {status === "error" ? (
          <StorageErrorBanner
            locale={locale}
            wide
            onRetry={retryLoad}
            onReset={resetLocalData}
          />
        ) : null}

        <main
          id="main-content"
          className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8"
        >
          {children}
        </main>

        {footer}
      </div>

      <MobileBottomNav
        locale={locale}
        pathname={pathname}
        switchedHref={switchedHref}
        badgeCounts={badgeCounts}
        badgeStatus={status}
        hidden={focusMode === "hidden" && !sidebarVisible}
        onRequestSignIn={() => setLoginOpen(true)}
        onRequestSignOut={() => setLogoutOpen(true)}
      />

      <PreferencesDialog
        open={preferencesOpen}
        locale={locale}
        switchedHref={switchedHref}
        onClose={closePreferences}
        onRequestSignIn={() => setLoginOpen(true)}
        onRequestSignOut={() => setLogoutOpen(true)}
      />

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
    </div>
  );
}

function LandingShell({
  locale,
  switchedHref,
  footer,
  children,
}: WorkspaceShellProps & { switchedHref: string }) {
  const messages = getMessages(locale);
  const {
    status,
    preferences,
    cycleTheme,
    retryLoad,
    resetLocalData,
  } = useAppPreferences();

  const [loginOpen, setLoginOpen] = useState(false);

  const targetLocale: Locale = locale === "id" ? "en" : "id";
  const controlsDisabled = status !== "ready";

  const themeLabels: Record<ThemePreference, string> = {
    light: messages.controls.themeLight,
    dark: messages.controls.themeDark,
    system: messages.controls.themeSystem,
  };

  const ActiveThemeIcon =
    preferences.theme === "dark"
      ? Moon
      : preferences.theme === "light"
        ? Sun
        : Monitor;

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink">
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
              <LogIn
                className="h-4 w-4 shrink-0 text-ink-secondary"
                aria-hidden="true"
              />
              <span>{messages.landing.signIn}</span>
            </button>
          </div>
        </div>
      </header>

      {status === "error" ? (
        <StorageErrorBanner
          locale={locale}
          wide={false}
          onRetry={retryLoad}
          onReset={resetLocalData}
        />
      ) : null}

      <main
        id="main-content"
        className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-12"
      >
        {children}
      </main>

      {footer}

      <LandingLoginModal
        open={loginOpen}
        locale={locale}
        onClose={() => setLoginOpen(false)}
      />
    </div>
  );
}

export function WorkspaceShell({
  locale,
  footer,
  children,
}: WorkspaceShellProps) {
  const pathname = usePathname() || `/${locale}`;
  const { syncLocale } = useAppPreferences();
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
  const isLanding = isLandingPathname(pathname, locale);

  if (isLanding) {
    return (
      <LandingShell locale={locale} switchedHref={switchedHref} footer={footer}>
        {children}
      </LandingShell>
    );
  }

  return (
    <WorkspaceShellProvider>
      <WorkspaceShellInner
        locale={locale}
        pathname={pathname}
        switchedHref={switchedHref}
        footer={footer}
      >
        {children}
      </WorkspaceShellInner>
    </WorkspaceShellProvider>
  );
}
