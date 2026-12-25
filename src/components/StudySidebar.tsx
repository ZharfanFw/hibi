"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { APP_CONFIG } from "@/config/app";
import type { Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import {
  formatBadgeCount,
  getSidebarNavGroups,
  getUtilityNavItems,
  isNavItemActive,
  resolveNavBadgeCount,
  type BadgeLoadStatus,
  type NavBadgeCounts,
} from "@/lib/navigation";
import { useAppPreferences } from "./AppPreferencesProvider";
import { getNavIcon } from "./NavIcons";
import { useWorkspaceShell } from "./WorkspaceShellContext";

interface StudySidebarProps {
  locale: Locale;
  pathname: string;
  badgeCounts: NavBadgeCounts;
  badgeStatus: BadgeLoadStatus;
}

interface FloatingTooltipState {
  text: string;
  top: number;
  left: number;
}

export function StudySidebar({
  locale,
  pathname,
  badgeCounts,
  badgeStatus,
}: StudySidebarProps) {
  const messages = getMessages(locale);
  const { activeTrack } = useAppPreferences();
  const {
    sidebarVisible,
    sidebarCollapsed,
    localSidebar,
    toggleSidebar,
    openSearch,
    openPreferences,
    sidebarRef,
    sidebarToggleRef,
  } = useWorkspaceShell();

  const [tooltip, setTooltip] = useState<FloatingTooltipState | null>(null);

  const showTooltip = useCallback(
    (target: HTMLElement, text: string) => {
      if (!sidebarCollapsed) return;
      const rect = target.getBoundingClientRect();
      setTooltip({
        text,
        top: rect.top + rect.height / 2,
        left: rect.right + 10,
      });
    },
    [sidebarCollapsed],
  );

  const hideTooltip = useCallback(() => {
    setTooltip(null);
  }, []);

  useEffect(() => {
    if (!sidebarCollapsed) {
      setTooltip(null);
      return;
    }
    const handleScroll = () => setTooltip(null);
    window.addEventListener("scroll", handleScroll, true);
    return () => window.removeEventListener("scroll", handleScroll, true);
  }, [sidebarCollapsed, pathname]);

  if (!sidebarVisible) {
    return null;
  }

  const groups = getSidebarNavGroups(locale, messages, activeTrack);
  const utilities = getUtilityNavItems(locale, messages);
  const collapseLabel = sidebarCollapsed
    ? messages.nav.sidebarExpand
    : messages.nav.sidebarCollapse;
  const collapseTooltip = `${collapseLabel} · ${messages.nav.sidebarShortcutHint}`;

  return (
    <>
      <aside
        ref={sidebarRef}
        aria-label={messages.nav.sidebarLabel}
        className={`sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-border bg-surface transition-[width] duration-200 ease-out motion-reduce:transition-none lg:flex ${
          sidebarCollapsed ? "w-[68px]" : "w-60"
        }`}
      >
        <div
          className={`flex h-14 shrink-0 items-center border-b border-border ${
            sidebarCollapsed ? "justify-center px-2" : "justify-between px-3"
          }`}
        >
          {!sidebarCollapsed ? (
            <Link
              href={`/${locale}/learn`}
              className="inline-flex min-h-10 min-w-0 items-center gap-2.5 rounded-lg pr-1 text-ink transition-colors hover:text-accent"
            >
              <span
                className="jp-text inline-flex h-8 w-8 shrink-0 items-center justify-center rounded border border-stamp/40 bg-stamp/10 text-xs font-bold leading-none tracking-tight text-stamp"
                aria-hidden="true"
              >
                {APP_CONFIG.kanjiName}
              </span>
              <span className="truncate text-base font-bold tracking-tight">
                {APP_CONFIG.name}
              </span>
            </Link>
          ) : null}

          <button
            ref={sidebarToggleRef}
            type="button"
            onClick={toggleSidebar}
            onMouseEnter={(e) => showTooltip(e.currentTarget, collapseTooltip)}
            onMouseLeave={hideTooltip}
            onFocus={(e) => showTooltip(e.currentTarget, collapseTooltip)}
            onBlur={hideTooltip}
            aria-label={collapseLabel}
            aria-expanded={!sidebarCollapsed}
            title={collapseTooltip}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink-secondary transition-colors hover:bg-elevated hover:text-ink"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {localSidebar ? (
          <div
            onScroll={hideTooltip}
            className="flex-1 overflow-y-auto px-2.5 py-2.5 [scrollbar-width:thin]"
          >
            {localSidebar}
          </div>
        ) : (
          <nav
            aria-label={messages.nav.primaryLabel}
            onScroll={hideTooltip}
            className={`flex-1 overflow-y-auto px-2 py-2.5 ${
              sidebarCollapsed
                ? "space-y-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                : "space-y-3 [scrollbar-width:thin]"
            }`}
          >
            {groups.map((group) => (
              <div key={group.id} className="space-y-0.5">
                {!sidebarCollapsed ? (
                  <p className="px-2.5 pb-0.5 text-[11px] font-semibold text-ink-muted">
                    {group.label}
                  </p>
                ) : (
                  <div
                    className="mx-auto my-1 h-px w-6 bg-border"
                    aria-hidden="true"
                  />
                )}
                <ul className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = getNavIcon(item.id);
                    const isActive = isNavItemActive(item.id, pathname, locale);
                    const badgeCount = resolveNavBadgeCount(
                      item.id,
                      badgeCounts,
                      badgeStatus,
                    );
                    const badgeTone =
                      item.id === "wrong-answers"
                        ? "bg-danger-soft text-danger"
                        : "bg-accent-soft text-accent";
                    const badgeDescription =
                      badgeCount !== null
                        ? `, ${badgeCount} ${
                            item.id === "wrong-answers"
                              ? messages.nav.badgeWrongSuffix
                              : messages.nav.badgeDueSuffix
                          }`
                        : "";
                    const accessibleName = `${item.label}${badgeDescription}`;
                    const tooltipText =
                      badgeCount !== null
                        ? `${item.tooltip} (${badgeCount})`
                        : item.tooltip;

                    return (
                      <li key={item.id}>
                        <Link
                          href={item.href}
                          aria-current={isActive ? "page" : undefined}
                          aria-label={
                            sidebarCollapsed || badgeCount !== null
                              ? accessibleName
                              : undefined
                          }
                          title={sidebarCollapsed ? tooltipText : undefined}
                          onMouseEnter={(e) =>
                            showTooltip(e.currentTarget, tooltipText)
                          }
                          onMouseLeave={hideTooltip}
                          onFocus={(e) =>
                            showTooltip(e.currentTarget, tooltipText)
                          }
                          onBlur={hideTooltip}
                          className={`relative flex min-h-9 items-center rounded-lg text-sm font-medium transition-colors ${
                            sidebarCollapsed
                              ? "justify-center px-2"
                              : "justify-between gap-2 px-2.5"
                          } ${
                            isActive
                              ? "bg-accent-soft font-semibold text-accent"
                              : "text-ink-secondary hover:bg-elevated hover:text-ink"
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2.5">
                            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                            {!sidebarCollapsed ? (
                              <span className="truncate">{item.label}</span>
                            ) : null}
                          </span>

                          {badgeCount !== null ? (
                            <span
                              className={`tabular-nums inline-flex shrink-0 items-center justify-center rounded-md px-1.5 py-0.5 text-[11px] font-semibold leading-none ${badgeTone} ${
                                sidebarCollapsed
                                  ? "absolute top-0.5 right-0.5 min-w-4 border border-surface text-[10px]"
                                  : "min-w-5"
                              }`}
                              aria-hidden="true"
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
          </nav>
        )}

        <div className="shrink-0 space-y-0.5 border-t border-border px-2 py-2">
          {utilities.map((item) => {
            if (item.kind === "link") {
              const Icon = getNavIcon(item.id);
              const isActive = isNavItemActive(item.id, pathname, locale);
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  aria-label={sidebarCollapsed ? item.label : undefined}
                  title={sidebarCollapsed ? item.tooltip : undefined}
                  onMouseEnter={(e) =>
                    showTooltip(e.currentTarget, item.tooltip)
                  }
                  onMouseLeave={hideTooltip}
                  onFocus={(e) => showTooltip(e.currentTarget, item.tooltip)}
                  onBlur={hideTooltip}
                  className={`flex min-h-9 items-center rounded-lg text-sm font-medium transition-colors ${
                    sidebarCollapsed ? "justify-center px-2" : "gap-2.5 px-2.5"
                  } ${
                    isActive
                      ? "bg-accent-soft font-semibold text-accent"
                      : "text-ink-secondary hover:bg-elevated hover:text-ink"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {!sidebarCollapsed ? (
                    <span className="truncate">{item.label}</span>
                  ) : null}
                </Link>
              );
            }

            const Icon = item.id === "search" ? Search : SlidersHorizontal;
            const handleAction =
              item.id === "search" ? openSearch : openPreferences;
            return (
              <button
                key={item.id}
                type="button"
                onClick={handleAction}
                aria-label={item.ariaLabel}
                title={sidebarCollapsed ? item.tooltip : undefined}
                onMouseEnter={(e) => showTooltip(e.currentTarget, item.tooltip)}
                onMouseLeave={hideTooltip}
                onFocus={(e) => showTooltip(e.currentTarget, item.tooltip)}
                onBlur={hideTooltip}
                className={`flex min-h-9 w-full items-center rounded-lg text-sm font-medium text-ink-secondary transition-colors hover:bg-elevated hover:text-ink ${
                  sidebarCollapsed
                    ? "justify-center px-2"
                    : "justify-between gap-2 px-2.5"
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {!sidebarCollapsed ? (
                    <span className="truncate">{item.label}</span>
                  ) : null}
                </span>
                {!sidebarCollapsed && item.shortcut ? (
                  <kbd className="rounded border border-border bg-elevated px-1.5 py-0.5 font-sans text-[10px] font-medium text-ink-muted">
                    {item.shortcut}
                  </kbd>
                ) : null}
              </button>
            );
          })}
        </div>
      </aside>

      {sidebarCollapsed && tooltip ? (
        <div
          role="tooltip"
          style={{ top: tooltip.top, left: tooltip.left }}
          className="pointer-events-none fixed z-50 -translate-y-1/2 rounded-lg border border-border-strong bg-surface px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-ink shadow-md"
        >
          {tooltip.text}
        </div>
      ) : null}
    </>
  );
}
