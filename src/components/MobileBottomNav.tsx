"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { X } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import {
  formatBadgeCount,
  getMobileBottomNavSlots,
  getMoreDrawerSections,
  isMoreDrawerRouteActive,
  isNavItemActive,
  resolveNavBadgeCount,
  type BadgeLoadStatus,
  type NavBadgeCounts,
} from "@/lib/navigation";
import { useAppPreferences } from "./AppPreferencesProvider";
import { getMobileSlotIcon, getNavIcon } from "./NavIcons";
import { PreferencesPanel } from "./PreferencesPanel";

interface MobileBottomNavProps {
  locale: Locale;
  pathname: string;
  switchedHref: string;
  badgeCounts: NavBadgeCounts;
  badgeStatus: BadgeLoadStatus;
  hidden?: boolean;
  onRequestSignIn: () => void;
  onRequestSignOut: () => void;
}

export function MobileBottomNav({
  locale,
  pathname,
  switchedHref,
  badgeCounts,
  badgeStatus,
  hidden = false,
  onRequestSignIn,
  onRequestSignOut,
}: MobileBottomNavProps) {
  const messages = getMessages(locale);
  const { activeTrack } = useAppPreferences();
  const drawerId = useId();
  const titleId = useId();
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const [moreOpen, setMoreOpen] = useState(false);

  const closeDrawer = useCallback((restoreFocus = false) => {
    setMoreOpen(false);
    if (restoreFocus) {
      requestAnimationFrame(() => {
        triggerRef.current?.focus();
      });
    }
  }, []);

  useEffect(() => {
    setMoreOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!moreOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeDrawer(true);
        return;
      }
      if (event.key === "Tab" && drawerRef.current) {
        const focusables = drawerRef.current.querySelectorAll<HTMLElement>(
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
    };
  }, [moreOpen, closeDrawer]);

  if (hidden) {
    return null;
  }

  const slots = getMobileBottomNavSlots(locale, messages, activeTrack);
  const sections = getMoreDrawerSections(locale, messages, activeTrack);
  const moreRouteActive = isMoreDrawerRouteActive(pathname, locale);

  return (
    <>
      <nav
        aria-label={messages.nav.mobileLabel}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-canvas/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm lg:hidden"
      >
        <div className="mx-auto grid w-full max-w-2xl grid-cols-5">
          {slots.map((slot) => {
            const Icon = getMobileSlotIcon(slot.id);
            if (slot.id === "more") {
              const isActive = moreOpen || moreRouteActive;
              return (
                <button
                  key={slot.id}
                  ref={triggerRef}
                  type="button"
                  onClick={() => setMoreOpen((prev) => !prev)}
                  aria-haspopup="dialog"
                  aria-expanded={moreOpen}
                  aria-controls={moreOpen ? drawerId : undefined}
                  className={`relative flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 px-0.5 py-1.5 text-[10px] font-semibold tracking-tight transition-colors sm:text-[11px] ${
                    isActive
                      ? "text-accent"
                      : "text-ink-secondary hover:text-ink"
                  }`}
                >
                  {isActive ? (
                    <span
                      className="absolute top-0 h-0.5 w-8 rounded-full bg-accent"
                      aria-hidden="true"
                    />
                  ) : null}
                  <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span className="max-w-full truncate">{slot.label}</span>
                </button>
              );
            }

            const isActive = isNavItemActive(slot.id, pathname, locale);
            const badgeCount =
              slot.id === "review"
                ? resolveNavBadgeCount("review", badgeCounts, badgeStatus)
                : null;
            const accessibleName =
              badgeCount !== null
                ? `${slot.label}, ${badgeCount} ${messages.nav.badgeDueSuffix}`
                : undefined;

            return (
              <Link
                key={slot.id}
                href={slot.href ?? `/${locale}/learn`}
                aria-current={isActive ? "page" : undefined}
                aria-label={accessibleName}
                className={`relative flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 px-0.5 py-1.5 text-[10px] font-semibold tracking-tight transition-colors sm:text-[11px] ${
                  isActive
                    ? "text-accent"
                    : "text-ink-secondary hover:text-ink"
                }`}
              >
                {isActive ? (
                  <span
                    className="absolute top-0 h-0.5 w-8 rounded-full bg-accent"
                    aria-hidden="true"
                  />
                ) : null}
                <span className="relative inline-flex items-center justify-center">
                  <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                  {badgeCount !== null ? (
                    <span
                      className="tabular-nums absolute -top-1.5 -right-2.5 inline-flex min-w-4 items-center justify-center rounded-full border border-canvas bg-accent px-1 py-0.5 text-[9px] font-bold leading-none text-accent-ink"
                      aria-hidden="true"
                    >
                      {formatBadgeCount(badgeCount)}
                    </span>
                  ) : null}
                </span>
                <span className="max-w-full truncate">{slot.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {moreOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/45 backdrop-blur-xs lg:hidden"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              closeDrawer(true);
            }
          }}
        >
          <div
            ref={drawerRef}
            id={drawerId}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="flex max-h-[86dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl border-t border-x border-border-strong bg-surface pb-[env(safe-area-inset-bottom)] shadow-2xl"
          >
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border px-4 py-3">
              <h2 id={titleId} className="text-base font-bold tracking-tight text-ink">
                {messages.nav.moreDrawerTitle}
              </h2>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => closeDrawer(true)}
                aria-label={messages.nav.moreDrawerClose}
                className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-ink-secondary transition-colors hover:bg-elevated hover:text-ink"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4">
              {sections.map((section) => (
                <div key={section.id} className="space-y-1.5">
                  <p className="px-1 text-xs font-semibold text-ink-muted">
                    {section.label}
                  </p>
                  <ul className="space-y-1">
                    {section.items.map((item) => {
                      const Icon = getNavIcon(item.id);
                      const isActive = isNavItemActive(item.id, pathname, locale);
                      const badgeCount = resolveNavBadgeCount(
                        item.id,
                        badgeCounts,
                        badgeStatus,
                      );
                      const badgeAriaLabel =
                        badgeCount !== null
                          ? `${item.label}, ${badgeCount} ${
                              item.id === "wrong-answers"
                                ? messages.nav.badgeWrongSuffix
                                : messages.nav.badgeDueSuffix
                            }`
                          : undefined;
                      return (
                        <li key={item.id}>
                          <Link
                            href={item.href}
                            aria-current={isActive ? "page" : undefined}
                            aria-label={badgeAriaLabel}
                            onClick={() => closeDrawer(false)}
                            className={`flex min-h-11 items-center justify-between gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${
                              isActive
                                ? "bg-accent-soft font-semibold text-accent"
                                : "text-ink hover:bg-elevated"
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-2.5">
                              <Icon
                                className="h-4 w-4 shrink-0"
                                aria-hidden="true"
                              />
                              <span className="truncate">{item.label}</span>
                            </span>
                            {badgeCount !== null ? (
                              <span
                                aria-hidden="true"
                                className={`tabular-nums inline-flex min-w-5 shrink-0 items-center justify-center rounded-md px-1.5 py-0.5 text-[11px] font-semibold leading-none ${
                                  item.id === "wrong-answers"
                                    ? "bg-danger-soft text-danger"
                                    : "bg-accent-soft text-accent"
                                }`}
                              >
                                {formatBadgeCount(badgeCount)}
                              </span>
                            ) : null}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}

              <div className="border-t border-border pt-4">
                <p className="mb-3 px-1 text-xs font-semibold text-ink-muted">
                  {messages.controls.preferencesAndAccount}
                </p>
                <div className="rounded-xl bg-canvas/60 p-3.5">
                  <PreferencesPanel
                    locale={locale}
                    switchedHref={switchedHref}
                    showProgressLink={false}
                    onNavigate={() => closeDrawer(false)}
                    onRequestSignIn={() => {
                      closeDrawer(false);
                      onRequestSignIn();
                    }}
                    onRequestSignOut={() => {
                      closeDrawer(false);
                      onRequestSignOut();
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
