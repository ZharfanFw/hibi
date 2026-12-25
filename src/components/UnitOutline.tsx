"use client";

import Link from "next/link";
import { useEffect, useId, useRef, type RefObject } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  RotateCcw,
  X,
} from "lucide-react";
import { getMessages } from "@/lib/messages";
import type { UnitOutlineModel } from "@/lib/unit-session";
import { BilingualCopy } from "./BilingualCopy";
import { useWorkspaceShell } from "./WorkspaceShellContext";

export interface UnitOutlineSidebarProps {
  model: UnitOutlineModel;
}

export interface UnitOutlineSheetProps {
  open: boolean;
  onClose: () => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
  model: UnitOutlineModel;
}

function UnitOutlineBody({
  model,
  onNavigate,
}: {
  model: UnitOutlineModel;
  onNavigate?: () => void;
}) {
  const t = getMessages(model.locale).unit;
  const beyondN5Labels = t.beyondN5;
  const { scaffolding, progress, progressReady } = model;

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        <Link
          href={model.backLink.href}
          onClick={onNavigate}
          className="inline-flex min-h-11 w-full items-center gap-2 rounded-lg px-2 text-xs font-medium text-ink-secondary transition-colors hover:bg-elevated hover:text-ink lg:min-h-8"
        >
          <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{model.backLink.shortLabel}</span>
        </Link>

        <div className="space-y-1.5 rounded-lg border border-border bg-canvas/70 px-2.5 py-2">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="font-semibold text-accent">
              {model.unitEyebrow}
            </span>
            {model.stageOrder !== undefined && model.level !== "N4" ? (
              <span className="text-ink-muted">· Stage {model.stageOrder}</span>
            ) : null}
          </div>
          <p className="text-xs font-semibold leading-snug text-ink">
            <BilingualCopy content={model.unitTitle} locale={model.locale} />
          </p>
          {progressReady ? (
            <div className="space-y-1 pt-0.5">
              <div className="flex items-center justify-between text-[11px] text-ink-secondary tabular-nums">
                <span>
                  {progress.completedItems}/{progress.totalItems}
                </span>
                <span>{progress.completionPercent}%</span>
              </div>
              <div
                role="progressbar"
                aria-valuenow={progress.completionPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={t.progressLabel}
                className="h-1.5 overflow-hidden rounded-full bg-elevated"
              >
                <div
                  className={`h-full rounded-full transition-[width] duration-200 ease-out ${
                    progress.isCompleted ? "bg-success" : "bg-accent"
                  }`}
                  style={{ width: `${progress.completionPercent}%` }}
                />
              </div>
            </div>
          ) : (
            <div className="h-2 w-full rounded-full bg-elevated" aria-hidden="true" />
          )}
        </div>
      </div>

      <nav aria-label={t.outlineNavLabel} className="space-y-1.5">
        <p className="px-2 text-xs font-semibold text-ink-muted">
          {t.outlineTitle}
        </p>
        <ol className="space-y-0.5">
          {model.phases.map((phase) => (
            <li key={phase.id}>
              <button
                type="button"
                aria-current={phase.isActive ? "step" : undefined}
                aria-label={`${phase.step}. ${phase.label} — ${phase.statusText}`}
                onClick={() => {
                  model.onSelectPhase(phase.id);
                  onNavigate?.();
                }}
                className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-xs font-medium transition-colors lg:min-h-9 ${
                  phase.isActive
                    ? "bg-accent-soft font-semibold text-accent"
                    : "text-ink-secondary hover:bg-elevated hover:text-ink"
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  {phase.isCompleted ? (
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-success"
                      aria-hidden="true"
                    />
                  ) : (
                    <span
                      className={`tabular-nums inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold leading-none ${
                        phase.isActive
                          ? "border-accent/50 bg-surface text-accent"
                          : "border-border-strong bg-canvas text-ink-muted"
                      }`}
                      aria-hidden="true"
                    >
                      {phase.step}
                    </span>
                  )}
                  <span className="leading-snug break-words">{phase.label}</span>
                </span>
                {progressReady && phase.metaText ? (
                  <span className="tabular-nums shrink-0 text-[11px] text-ink-muted">
                    {phase.metaText}
                  </span>
                ) : null}
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <div className="space-y-2 border-t border-border pt-3">
        <div className="space-y-1 px-1">
          <div className="flex flex-wrap items-center justify-between gap-1">
            <p className="text-xs font-semibold text-ink-muted">
              {t.scaffoldingTitle}
            </p>
            {scaffolding.hasOverride ? (
              <span className="text-[11px] font-medium text-accent">
                {t.scaffoldingOverridden}
              </span>
            ) : null}
          </div>
          <p className="text-[11px] leading-relaxed text-ink-secondary">
            {scaffolding.ruleText}
          </p>
        </div>

        {scaffolding.isBeyondN5Stage ? (
          <div className="space-y-1.5">
            <button
              type="button"
              disabled={scaffolding.locked}
              aria-pressed={scaffolding.showRomaji}
              onClick={scaffolding.onToggleRomaji}
              className={`inline-flex min-h-11 w-full items-center justify-center gap-1 rounded-lg border px-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 lg:min-h-9 ${
                scaffolding.showRomaji
                  ? "border-accent/45 bg-accent-soft text-accent"
                  : "border-border bg-canvas text-ink-secondary hover:bg-elevated hover:text-ink"
              }`}
            >
              <span>{t.scaffoldingRomajiLabel}:</span>
              <span>{scaffolding.showRomaji ? t.scaffoldingOn : t.scaffoldingOff}</span>
            </button>

            <div className="space-y-1">
              <div
                role="group"
                aria-label={beyondN5Labels.groupLabel}
                className="grid grid-cols-3 gap-1"
              >
                {(
                  [
                    ["stage-default", beyondN5Labels.modeStageDefault],
                    ["all", beyondN5Labels.modeAll],
                    ["off", beyondN5Labels.modeOff],
                  ] as const
                ).map(([mode, label]) => {
                  const isActive =
                    !scaffolding.locked && scaffolding.furiganaOverrideMode === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      disabled={scaffolding.locked}
                      aria-pressed={isActive}
                      onClick={() => scaffolding.onSetFuriganaOverrideMode(mode)}
                      className={`inline-flex min-h-11 items-center justify-center rounded-lg border px-1.5 text-center text-[11px] font-semibold leading-tight transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 lg:min-h-9 ${
                        isActive
                          ? "border-accent/45 bg-accent-soft text-accent"
                          : "border-border bg-canvas text-ink-secondary hover:bg-elevated hover:text-ink"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
              <p className="px-1 text-[11px] leading-snug text-ink-muted">
                {scaffolding.locked
                  ? beyondN5Labels.lockedNote
                  : beyondN5Labels.hintBeyondN5}
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              disabled={scaffolding.locked}
              aria-pressed={scaffolding.showRomaji}
              onClick={scaffolding.onToggleRomaji}
              className={`inline-flex min-h-11 items-center justify-center gap-1 rounded-lg border px-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 lg:min-h-9 ${
                scaffolding.showRomaji
                  ? "border-accent/45 bg-accent-soft text-accent"
                  : "border-border bg-canvas text-ink-secondary hover:bg-elevated hover:text-ink"
              }`}
            >
              <span>{t.scaffoldingRomajiLabel}:</span>
              <span>{scaffolding.showRomaji ? t.scaffoldingOn : t.scaffoldingOff}</span>
            </button>

            <button
              type="button"
              disabled={scaffolding.locked}
              aria-pressed={scaffolding.showFurigana}
              onClick={scaffolding.onToggleFurigana}
              className={`inline-flex min-h-11 items-center justify-center gap-1 rounded-lg border px-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 lg:min-h-9 ${
                scaffolding.showFurigana
                  ? "border-accent/45 bg-accent-soft text-accent"
                  : "border-border bg-canvas text-ink-secondary hover:bg-elevated hover:text-ink"
              }`}
            >
              <span>{t.scaffoldingFuriganaLabel}:</span>
              <span>
                {scaffolding.showFurigana ? t.scaffoldingOn : t.scaffoldingOff}
              </span>
            </button>
          </div>
        )}

        {scaffolding.hasOverride && !scaffolding.locked ? (
          <button
            type="button"
            onClick={scaffolding.onReset}
            className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-canvas px-2.5 text-xs font-medium text-ink-secondary transition-colors hover:bg-elevated hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:min-h-8"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t.scaffoldingReset}</span>
          </button>
        ) : null}
      </div>

      {model.siblingUnits.length > 0 ? (
        <div className="space-y-1 border-t border-border pt-3">
          <p className="px-2 text-xs font-semibold text-ink-muted">
            {t.siblingUnitsLabel}
            {model.stageOrder !== undefined ? ` · Stage ${model.stageOrder}` : ""}
          </p>
          <ul className="space-y-0.5">
            {model.siblingUnits.map((sibling) => (
              <li key={sibling.id}>
                <Link
                  href={sibling.href}
                  aria-current={sibling.isCurrent ? "page" : undefined}
                  onClick={onNavigate}
                  className={`flex min-h-11 items-start gap-2 rounded-lg px-2.5 py-2 text-xs transition-colors ${
                    sibling.isCurrent
                      ? "bg-accent-soft font-semibold text-accent"
                      : "text-ink-secondary hover:bg-elevated hover:text-ink"
                  }`}
                >
                  {sibling.isCompleted ? (
                    <CheckCircle2
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success"
                      aria-hidden="true"
                    />
                  ) : sibling.isReview ? (
                    <ClipboardCheck
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-stamp"
                      aria-hidden="true"
                    />
                  ) : (
                    <span
                      className="tabular-nums mt-0.5 w-4 shrink-0 text-[11px] font-medium text-ink-muted"
                      aria-hidden="true"
                    >
                      {sibling.orderLabel}
                    </span>
                  )}
                  <span className="min-w-0 leading-snug break-words">
                    {sibling.isReview ? `${t.reviewUnitBadge}: ` : null}
                    <BilingualCopy content={sibling.title} locale={model.locale} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

export function UnitOutlineSidebar({ model }: UnitOutlineSidebarProps) {
  const { sidebarCollapsed } = useWorkspaceShell();
  const t = getMessages(model.locale).unit;
  const { scaffolding } = model;

  if (sidebarCollapsed) {
    return (
      <nav
        aria-label={t.outlineNavLabel}
        className="flex flex-col items-center gap-2 py-1"
      >
        <Link
          href={model.backLink.href}
          aria-label={model.backLink.fullLabel}
          title={model.backLink.fullLabel}
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-ink-secondary transition-colors hover:bg-elevated hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </Link>

        <div className="h-px w-6 bg-border" aria-hidden="true" />

        <ol className="flex flex-col items-center gap-1.5">
          {model.phases.map((phase) => {
            const tooltip = `${phase.step}. ${phase.label} (${phase.statusText})`;
            return (
              <li key={phase.id}>
                <button
                  type="button"
                  aria-current={phase.isActive ? "step" : undefined}
                  aria-label={tooltip}
                  title={tooltip}
                  onClick={() => model.onSelectPhase(phase.id)}
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-lg border text-xs font-semibold transition-colors ${
                    phase.isActive
                      ? "border-accent bg-accent-soft text-accent"
                      : phase.isCompleted
                        ? "border-success/40 bg-success-soft text-success"
                        : "border-border bg-canvas text-ink-secondary hover:bg-elevated hover:text-ink"
                  }`}
                >
                  {phase.isCompleted ? (
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <span className="tabular-nums">{phase.step}</span>
                  )}
                </button>
              </li>
            );
          })}
        </ol>

        <div className="h-px w-6 bg-border" aria-hidden="true" />

        <button
          type="button"
          disabled={scaffolding.locked}
          aria-pressed={scaffolding.showRomaji}
          aria-label={`${t.scaffoldingRomajiLabel}: ${
            scaffolding.showRomaji ? t.scaffoldingOn : t.scaffoldingOff
          } (${scaffolding.ruleText})`}
          title={`${t.scaffoldingRomajiLabel}: ${
            scaffolding.showRomaji ? t.scaffoldingOn : t.scaffoldingOff
          } · ${scaffolding.ruleText}`}
          onClick={scaffolding.onToggleRomaji}
          className={`inline-flex h-11 w-11 items-center justify-center rounded-lg border text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 ${
            scaffolding.showRomaji
              ? "border-accent/45 bg-accent-soft text-accent"
              : "border-border bg-canvas text-ink-secondary hover:bg-elevated hover:text-ink"
          }`}
        >
          Aa
        </button>

        <button
          type="button"
          disabled={scaffolding.locked}
          aria-pressed={
            scaffolding.isBeyondN5Stage ? undefined : scaffolding.showFurigana
          }
          aria-label={scaffolding.collapsedFuriganaAriaLabel}
          title={scaffolding.collapsedFuriganaTitle}
          onClick={
            scaffolding.isBeyondN5Stage
              ? scaffolding.onCycleFurigana
              : scaffolding.onToggleFurigana
          }
          className={`jp-text inline-flex h-11 w-11 items-center justify-center rounded-lg border text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 ${
            scaffolding.showFurigana
              ? "border-accent/45 bg-accent-soft text-accent"
              : "border-border bg-canvas text-ink-secondary hover:bg-elevated hover:text-ink"
          }`}
        >
          {scaffolding.collapsedFuriganaGlyph}
        </button>
      </nav>
    );
  }

  return <UnitOutlineBody model={model} />;
}

export function UnitOutlineSheet({
  open,
  onClose,
  triggerRef,
  model,
}: UnitOutlineSheetProps) {
  const t = getMessages(model.locale).unit;
  const titleId = useId();
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        requestAnimationFrame(() => {
          triggerRef.current?.focus();
        });
        return;
      }
      if (event.key === "Tab" && sheetRef.current) {
        const focusables = sheetRef.current.querySelectorAll<HTMLElement>(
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
  }, [open, onClose, triggerRef]);

  if (!open) return null;

  const dismissWithFocus = () => {
    onClose();
    requestAnimationFrame(() => {
      triggerRef.current?.focus();
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end bg-ink/45 backdrop-blur-xs lg:hidden"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          dismissWithFocus();
        }
      }}
    >
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="flex max-h-[85dvh] w-full flex-col rounded-t-2xl border-t border-border-strong bg-surface pb-[env(safe-area-inset-bottom)] shadow-2xl"
      >
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border px-4 py-3">
          <h2 id={titleId} className="text-base font-bold tracking-tight text-ink">
            {t.outlineButtonLabel}
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={dismissWithFocus}
            aria-label={t.closeOutline}
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-ink-secondary transition-colors hover:bg-elevated hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-4">
          <UnitOutlineBody model={model} onNavigate={onClose} />
        </div>
      </div>
    </div>
  );
}
