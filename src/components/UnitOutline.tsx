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
import { getTrackRoute, getUnitTrack } from "@/lib/content/routes";
import type {
  FuriganaMode,
  LearningStage,
  LearningUnit,
} from "@/lib/content/schema";
import type { Locale } from "@/lib/i18n";
import { getMessages, type UiMessages } from "@/lib/messages";
import type { FuriganaOverrideMode } from "@/lib/scaffolding";
import type { UnitProgressEntry } from "@/lib/storage";
import type { UnitPhaseDescriptor, UnitPhaseId } from "@/lib/unit-phases";
import {
  calculateUnitProgress,
  type UnitProgressSummary,
} from "@/lib/unit-progress";
import { BilingualCopy } from "./BilingualCopy";
import { useWorkspaceShell } from "./WorkspaceShellContext";

export function getUnitPhaseLabel(
  phaseId: UnitPhaseId,
  t: UiMessages["unit"],
  short = false,
): string {
  switch (phaseId) {
    case "opener-vocab":
      return short ? t.phaseOpenerVocabShort : t.phaseOpenerVocab;
    case "grammar":
      return short ? t.phaseGrammarShort : t.phaseGrammar;
    case "context":
      return short ? t.phaseContextShort : t.phaseContext;
    case "mini-check":
      return short ? t.phaseMiniCheckShort : t.phaseMiniCheck;
  }
}

export interface UnitOutlineProps {
  locale: Locale;
  unit: LearningUnit;
  stage?: LearningStage;
  progress: UnitProgressSummary;
  phases: readonly UnitPhaseDescriptor[];
  activePhaseId: UnitPhaseId;
  onSelectPhase: (phaseId: UnitPhaseId) => void;
  showRomaji: boolean;
  showFurigana: boolean;
  defaultRomaji: boolean;
  defaultFurigana: boolean;
  hasScaffoldingOverride: boolean;
  onToggleRomaji: () => void;
  onToggleFurigana: () => void;
  onResetScaffolding: () => void;
  siblingUnits: readonly LearningUnit[];
  unitProgressMap: Readonly<Record<string, UnitProgressEntry>>;
  progressReady: boolean;
  onNavigate?: () => void;
  furiganaMode?: FuriganaMode;
  furiganaOverrideMode?: FuriganaOverrideMode;
  onSetFuriganaOverrideMode?: (mode: FuriganaOverrideMode) => void;
  scaffoldingLocked?: boolean;
}

function getBeyondN5Labels(locale: Locale) {
  if (locale === "en") {
    return {
      groupLabel: "Furigana mode (beyond-n5)",
      modeStageDefault: "Beyond N5",
      modeAll: "All",
      modeOff: "Off",
      hintBeyondN5:
        "Automatically hides N5 kanji furigana (except special readings).",
      lockedNote: "Locked by strict exam mode.",
      ruleBeyondN5: "new kanji only (beyond-n5)",
    };
  }
  return {
    groupLabel: "Mode furigana (beyond-n5)",
    modeStageDefault: "Kanji baru",
    modeAll: "Semua",
    modeOff: "Sembunyi",
    hintBeyondN5:
      "Otomatis menyembunyikan furigana kanji N5 (kecuali bacaan khusus).",
    lockedNote: "Terkunci oleh mode ujian ketat.",
    ruleBeyondN5: "kanji baru saja (beyond-n5)",
  };
}

export function formatScaffoldingRule(
  stage: LearningStage | undefined,
  defaultRomaji: boolean,
  defaultFurigana: boolean,
  t: UiMessages["unit"],
  locale?: Locale,
): string {
  const romajiText = defaultRomaji ? t.scaffoldingOn : t.scaffoldingOff;
  const furiganaText =
    stage?.defaultFuriganaMode === "beyond-n5"
      ? locale
        ? getBeyondN5Labels(locale).ruleBeyondN5
        : "beyond-n5"
      : defaultFurigana
        ? t.scaffoldingOn
        : t.scaffoldingOff;
  if (stage) {
    return t.scaffoldingStageDefault
      .replace("{stage}", String(stage.order))
      .replace("{romaji}", romajiText)
      .replace("{furigana}", furiganaText);
  }
  return t.scaffoldingFallbackDefault
    .replace("{romaji}", romajiText)
    .replace("{furigana}", furiganaText);
}

function UnitOutlineBody({
  locale,
  unit,
  stage,
  progress,
  phases,
  activePhaseId,
  onSelectPhase,
  showRomaji,
  showFurigana,
  defaultRomaji,
  defaultFurigana,
  hasScaffoldingOverride,
  onToggleRomaji,
  onToggleFurigana,
  onResetScaffolding,
  siblingUnits,
  unitProgressMap,
  progressReady,
  onNavigate,
  furiganaOverrideMode = "stage-default",
  onSetFuriganaOverrideMode,
  scaffoldingLocked = false,
}: UnitOutlineProps) {
  const messages = getMessages(locale);
  const t = messages.unit;
  const beyondN5Labels = getBeyondN5Labels(locale);
  const isBeyondN5Stage = stage?.defaultFuriganaMode === "beyond-n5";
  const scaffoldingRule = formatScaffoldingRule(
    stage,
    defaultRomaji,
    defaultFurigana,
    t,
    locale,
  );
  const backHref = getTrackRoute(getUnitTrack(unit), locale, stage?.order);
  const backLabel =
    unit.level === "N4"
      ? locale === "id"
        ? "Kurikulum JLPT N4"
        : "JLPT N4 Curriculum"
      : t.backToCurriculumShort;

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        <Link
          href={backHref}
          onClick={onNavigate}
          className="inline-flex min-h-11 w-full items-center gap-2 rounded-lg px-2 text-xs font-medium text-ink-secondary transition-colors hover:bg-elevated hover:text-ink lg:min-h-8"
        >
          <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{backLabel}</span>
        </Link>

        <div className="space-y-1.5 rounded-lg border border-border bg-canvas/70 px-2.5 py-2">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="font-semibold text-accent">
              {unit.level === "N4" && stage
                ? `N4 · Stage ${stage.order} · ${
                    unit.unitKind === "review"
                      ? t.reviewUnitBadge
                      : `${t.orderLabel} ${unit.order}`
                  }`
                : unit.unitKind === "review"
                  ? t.reviewUnitBadge
                  : `${t.orderLabel} ${String(unit.order).padStart(2, "0")}`}
            </span>
            {stage && unit.level !== "N4" ? (
              <span className="text-ink-muted">· Stage {stage.order}</span>
            ) : null}
          </div>
          <p className="text-xs font-semibold leading-snug text-ink">
            <BilingualCopy content={unit.title} locale={locale} />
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
          {phases.map((phase) => {
            const isActive = phase.id === activePhaseId;
            const label = getUnitPhaseLabel(phase.id, t);
            const statusText = phase.isCompleted
              ? t.phaseCompleteStatus
              : isActive
                ? t.phaseCurrentStatus
                : t.phaseIncompleteStatus;
            const metaText = phase.isAssessment
              ? phase.isCompleted
                ? t.phaseCompleteStatus
                : progress.miniCheckBestScore !== undefined
                  ? `${progress.miniCheckBestScore}%`
                  : ""
              : phase.totalCount > 0
                ? `${phase.completedCount}/${phase.totalCount}`
                : "";

            return (
              <li key={phase.id}>
                <button
                  type="button"
                  aria-current={isActive ? "step" : undefined}
                  aria-label={`${phase.step}. ${label} — ${statusText}`}
                  onClick={() => {
                    onSelectPhase(phase.id);
                    onNavigate?.();
                  }}
                  className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-xs font-medium transition-colors lg:min-h-9 ${
                    isActive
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
                          isActive
                            ? "border-accent/50 bg-surface text-accent"
                            : "border-border-strong bg-canvas text-ink-muted"
                        }`}
                        aria-hidden="true"
                      >
                        {phase.step}
                      </span>
                    )}
                    <span className="leading-snug break-words">{label}</span>
                  </span>
                  {progressReady && metaText ? (
                    <span className="tabular-nums shrink-0 text-[11px] text-ink-muted">
                      {metaText}
                    </span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="space-y-2 border-t border-border pt-3">
        <div className="space-y-1 px-1">
          <div className="flex flex-wrap items-center justify-between gap-1">
            <p className="text-xs font-semibold text-ink-muted">
              {t.scaffoldingTitle}
            </p>
            {hasScaffoldingOverride ? (
              <span className="text-[11px] font-medium text-accent">
                {t.scaffoldingOverridden}
              </span>
            ) : null}
          </div>
          <p className="text-[11px] leading-relaxed text-ink-secondary">
            {scaffoldingRule}
          </p>
        </div>

        {isBeyondN5Stage && onSetFuriganaOverrideMode ? (
          <div className="space-y-1.5">
            <button
              type="button"
              disabled={scaffoldingLocked}
              aria-pressed={showRomaji}
              onClick={onToggleRomaji}
              className={`inline-flex min-h-11 w-full items-center justify-center gap-1 rounded-lg border px-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 lg:min-h-9 ${
                showRomaji
                  ? "border-accent/45 bg-accent-soft text-accent"
                  : "border-border bg-canvas text-ink-secondary hover:bg-elevated hover:text-ink"
              }`}
            >
              <span>{t.scaffoldingRomajiLabel}:</span>
              <span>{showRomaji ? t.scaffoldingOn : t.scaffoldingOff}</span>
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
                    !scaffoldingLocked && furiganaOverrideMode === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      disabled={scaffoldingLocked}
                      aria-pressed={isActive}
                      onClick={() => onSetFuriganaOverrideMode(mode)}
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
                {scaffoldingLocked
                  ? beyondN5Labels.lockedNote
                  : beyondN5Labels.hintBeyondN5}
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              disabled={scaffoldingLocked}
              aria-pressed={showRomaji}
              onClick={onToggleRomaji}
              className={`inline-flex min-h-11 items-center justify-center gap-1 rounded-lg border px-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 lg:min-h-9 ${
                showRomaji
                  ? "border-accent/45 bg-accent-soft text-accent"
                  : "border-border bg-canvas text-ink-secondary hover:bg-elevated hover:text-ink"
              }`}
            >
              <span>{t.scaffoldingRomajiLabel}:</span>
              <span>{showRomaji ? t.scaffoldingOn : t.scaffoldingOff}</span>
            </button>

            <button
              type="button"
              disabled={scaffoldingLocked}
              aria-pressed={showFurigana}
              onClick={onToggleFurigana}
              className={`inline-flex min-h-11 items-center justify-center gap-1 rounded-lg border px-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 lg:min-h-9 ${
                showFurigana
                  ? "border-accent/45 bg-accent-soft text-accent"
                  : "border-border bg-canvas text-ink-secondary hover:bg-elevated hover:text-ink"
              }`}
            >
              <span>{t.scaffoldingFuriganaLabel}:</span>
              <span>{showFurigana ? t.scaffoldingOn : t.scaffoldingOff}</span>
            </button>
          </div>
        )}

        {hasScaffoldingOverride && !scaffoldingLocked ? (
          <button
            type="button"
            onClick={onResetScaffolding}
            className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-canvas px-2.5 text-xs font-medium text-ink-secondary transition-colors hover:bg-elevated hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:min-h-8"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t.scaffoldingReset}</span>
          </button>
        ) : null}
      </div>

      {siblingUnits.length > 0 ? (
        <div className="space-y-1 border-t border-border pt-3">
          <p className="px-2 text-xs font-semibold text-ink-muted">
            {t.siblingUnitsLabel}
            {stage ? ` · Stage ${stage.order}` : ""}
          </p>
          <ul className="space-y-0.5">
            {siblingUnits.map((sibling) => {
              const isCurrent = sibling.id === unit.id;
              const siblingSummary = progressReady
                ? calculateUnitProgress(sibling, unitProgressMap[sibling.id])
                : null;
              const isReview = sibling.unitKind === "review";

              return (
                <li key={sibling.id}>
                  <Link
                    href={`/${locale}/learn/${sibling.slug}`}
                    aria-current={isCurrent ? "page" : undefined}
                    onClick={onNavigate}
                    className={`flex min-h-11 items-start gap-2 rounded-lg px-2.5 py-2 text-xs transition-colors ${
                      isCurrent
                        ? "bg-accent-soft font-semibold text-accent"
                        : "text-ink-secondary hover:bg-elevated hover:text-ink"
                    }`}
                  >
                    {siblingSummary?.isCompleted ? (
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success"
                        aria-hidden="true"
                      />
                    ) : isReview ? (
                      <ClipboardCheck
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-stamp"
                        aria-hidden="true"
                      />
                    ) : (
                      <span
                        className="tabular-nums mt-0.5 w-4 shrink-0 text-[11px] font-medium text-ink-muted"
                        aria-hidden="true"
                      >
                        {String(sibling.order).padStart(2, "0")}
                      </span>
                    )}
                    <span className="min-w-0 leading-snug break-words">
                      {isReview ? `${t.reviewUnitBadge}: ` : null}
                      <BilingualCopy content={sibling.title} locale={locale} />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

export function UnitOutlineSidebar(props: UnitOutlineProps) {
  const { sidebarCollapsed } = useWorkspaceShell();
  const messages = getMessages(props.locale);
  const t = messages.unit;
  const backHref = getTrackRoute(
    getUnitTrack(props.unit),
    props.locale,
    props.stage?.order,
  );
  const backToHubLabel =
    props.unit.level === "N4"
      ? props.locale === "id"
        ? "Kembali ke kurikulum JLPT N4"
        : "Back to JLPT N4 curriculum"
      : t.backToHub;
  const beyondN5Labels = getBeyondN5Labels(props.locale);
  const isBeyondN5Stage = props.stage?.defaultFuriganaMode === "beyond-n5";
  const currentOverrideMode = props.furiganaOverrideMode ?? "stage-default";
  const scaffoldingRule = formatScaffoldingRule(
    props.stage,
    props.defaultRomaji,
    props.defaultFurigana,
    t,
    props.locale,
  );
  const furiganaStatusLabel =
    isBeyondN5Stage && props.onSetFuriganaOverrideMode
      ? currentOverrideMode === "all"
        ? beyondN5Labels.modeAll
        : currentOverrideMode === "off"
          ? beyondN5Labels.modeOff
          : beyondN5Labels.modeStageDefault
      : props.showFurigana
        ? t.scaffoldingOn
        : t.scaffoldingOff;
  const handleCollapsedFuriganaClick = () => {
    if (isBeyondN5Stage && props.onSetFuriganaOverrideMode) {
      const next: FuriganaOverrideMode =
        currentOverrideMode === "stage-default"
          ? "all"
          : currentOverrideMode === "all"
            ? "off"
            : "stage-default";
      props.onSetFuriganaOverrideMode(next);
      return;
    }
    props.onToggleFurigana();
  };

  if (sidebarCollapsed) {
    return (
      <nav
        aria-label={t.outlineNavLabel}
        className="flex flex-col items-center gap-2 py-1"
      >
        <Link
          href={backHref}
          aria-label={backToHubLabel}
          title={backToHubLabel}
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-ink-secondary transition-colors hover:bg-elevated hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </Link>

        <div className="h-px w-6 bg-border" aria-hidden="true" />

        <ol className="flex flex-col items-center gap-1.5">
          {props.phases.map((phase) => {
            const isActive = phase.id === props.activePhaseId;
            const label = getUnitPhaseLabel(phase.id, t);
            const statusText = phase.isCompleted
              ? t.phaseCompleteStatus
              : isActive
                ? t.phaseCurrentStatus
                : t.phaseIncompleteStatus;
            const tooltip = `${phase.step}. ${label} (${statusText})`;

            return (
              <li key={phase.id}>
                <button
                  type="button"
                  aria-current={isActive ? "step" : undefined}
                  aria-label={tooltip}
                  title={tooltip}
                  onClick={() => props.onSelectPhase(phase.id)}
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-lg border text-xs font-semibold transition-colors ${
                    isActive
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
          disabled={props.scaffoldingLocked}
          aria-pressed={props.showRomaji}
          aria-label={`${t.scaffoldingRomajiLabel}: ${
            props.showRomaji ? t.scaffoldingOn : t.scaffoldingOff
          } (${scaffoldingRule})`}
          title={`${t.scaffoldingRomajiLabel}: ${
            props.showRomaji ? t.scaffoldingOn : t.scaffoldingOff
          } · ${scaffoldingRule}`}
          onClick={props.onToggleRomaji}
          className={`inline-flex h-11 w-11 items-center justify-center rounded-lg border text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 ${
            props.showRomaji
              ? "border-accent/45 bg-accent-soft text-accent"
              : "border-border bg-canvas text-ink-secondary hover:bg-elevated hover:text-ink"
          }`}
        >
          Aa
        </button>

        <button
          type="button"
          disabled={props.scaffoldingLocked}
          aria-pressed={
            isBeyondN5Stage && props.onSetFuriganaOverrideMode
              ? undefined
              : props.showFurigana
          }
          aria-label={
            isBeyondN5Stage && props.onSetFuriganaOverrideMode
              ? `${t.scaffoldingFuriganaLabel}: ${furiganaStatusLabel} (${scaffoldingRule}) — ${
                  props.locale === "id"
                    ? "klik untuk ganti mode"
                    : "click to cycle mode"
                }`
              : `${t.scaffoldingFuriganaLabel}: ${furiganaStatusLabel} (${scaffoldingRule})`
          }
          title={`${t.scaffoldingFuriganaLabel}: ${furiganaStatusLabel} · ${scaffoldingRule}`}
          onClick={handleCollapsedFuriganaClick}
          className={`jp-text inline-flex h-11 w-11 items-center justify-center rounded-lg border text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 ${
            props.showFurigana
              ? "border-accent/45 bg-accent-soft text-accent"
              : "border-border bg-canvas text-ink-secondary hover:bg-elevated hover:text-ink"
          }`}
        >
          {isBeyondN5Stage &&
          props.onSetFuriganaOverrideMode &&
          currentOverrideMode === "all"
            ? "ふ+"
            : "ふ"}
        </button>
      </nav>
    );
  }

  return <UnitOutlineBody {...props} />;
}

interface UnitOutlineSheetProps extends UnitOutlineProps {
  open: boolean;
  onClose: () => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
}

export function UnitOutlineSheet({
  open,
  onClose,
  triggerRef,
  ...outlineProps
}: UnitOutlineSheetProps) {
  const messages = getMessages(outlineProps.locale);
  const t = messages.unit;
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
          <UnitOutlineBody {...outlineProps} onNavigate={onClose} />
        </div>
      </div>
    </div>
  );
}
