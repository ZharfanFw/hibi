"use client";

import Link from "next/link";
import { Languages, LogIn, LogOut, Monitor, Moon, Sun } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import type { ThemePreference } from "@/lib/storage";
import { useAppPreferences } from "./AppPreferencesProvider";
import { SyncStatusBadge } from "./SyncStatusBadge";

const THEME_OPTIONS: ReadonlyArray<{
  value: ThemePreference;
  icon: typeof Sun;
}> = [
  { value: "light", icon: Sun },
  { value: "dark", icon: Moon },
  { value: "system", icon: Monitor },
];

interface PreferencesPanelProps {
  locale: Locale;
  switchedHref: string;
  firstControlRef?: React.RefObject<HTMLButtonElement | null>;
  onNavigate?: () => void;
  onRequestSignIn: () => void;
  onRequestSignOut: () => void;
  showProgressLink?: boolean;
}

export function PreferencesPanel({
  locale,
  switchedHref,
  firstControlRef,
  onNavigate,
  onRequestSignIn,
  onRequestSignOut,
  showProgressLink = true,
}: PreferencesPanelProps) {
  const messages = getMessages(locale);
  const {
    status,
    preferences,
    auth,
    sync,
    toggleFurigana,
    toggleRomaji,
    setTheme,
    retrySync,
  } = useAppPreferences();

  const targetLocale: Locale = locale === "id" ? "en" : "id";
  const controlsDisabled = status !== "ready";

  const themeLabels: Record<ThemePreference, string> = {
    light: messages.controls.themeLight,
    dark: messages.controls.themeDark,
    system: messages.controls.themeSystem,
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <p className="text-xs font-semibold text-ink-muted">
          {messages.controls.readingAidsLabel}
        </p>
        <p className="text-xs leading-relaxed text-ink-secondary">
          {messages.controls.readingAidsScopeNote}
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
          onClick={onNavigate}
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
          {showProgressLink ? (
            <Link
              href={`/${locale}/progress`}
              onClick={onNavigate}
              className="inline-flex min-h-11 items-center rounded-md px-2 text-xs font-semibold text-accent transition-colors hover:bg-accent-soft"
            >
              {messages.nav.progress}
            </Link>
          ) : null}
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
            <div className="flex items-center justify-between gap-2 rounded-lg bg-elevated/55 px-2.5 py-2">
              <span className="truncate text-xs font-medium text-ink">
                {auth.user.email ?? auth.user.id.slice(0, 8)}
              </span>
              <button
                type="button"
                onClick={onRequestSignOut}
                className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-md border border-border-strong bg-surface px-3 text-xs font-semibold text-ink transition-colors hover:bg-elevated"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{messages.controls.signOut}</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onRequestSignIn}
              className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg border border-border-strong bg-canvas px-3 text-xs font-semibold text-ink transition-colors hover:bg-elevated"
            >
              <LogIn className="h-3.5 w-3.5 text-ink-secondary" aria-hidden="true" />
              <span>{messages.controls.signIn}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
