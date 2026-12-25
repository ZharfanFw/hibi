"use client";

import {
  createElement,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { LearningStage, LearningUnit } from "@/lib/content/schema";
import { resolveBilingual, type Locale } from "@/lib/i18n";
import type { FuriganaOverrideMode } from "@/lib/scaffolding";
import { buildUnitPhaseUrl, type UnitPhaseId } from "@/lib/unit-phases";
import {
  createUnitSessionController,
  deriveUnitSessionSnapshot,
  type UnitSessionActions,
} from "@/lib/unit-session";
import { useAppPreferences } from "./AppPreferencesProvider";
import { UnitOutlineSidebar } from "./UnitOutline";
import {
  useWorkspaceBreadcrumbContext,
  useWorkspaceBreadcrumbLabel,
  useWorkspaceLocalSidebar,
} from "./WorkspaceShellContext";

export interface UseUnitSessionOptions {
  locale: Locale;
  unit: LearningUnit;
  stage?: LearningStage;
  units: readonly LearningUnit[];
  strictExam?: boolean;
}

function pushPhaseUrl(nextPhaseId: UnitPhaseId, replace = false): void {
  if (typeof window === "undefined") return;
  const nextSuffix = buildUnitPhaseUrl(
    window.location.search,
    window.location.hash,
    nextPhaseId,
  );
  const currentSuffix = `${window.location.search}${window.location.hash}`;
  if (nextSuffix === currentSuffix) return;
  if (replace) {
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${nextSuffix}`,
    );
  } else {
    window.history.pushState(
      null,
      "",
      `${window.location.pathname}${nextSuffix}`,
    );
  }
}

export function useUnitSession({
  locale,
  unit,
  stage,
  units,
  strictExam = false,
}: UseUnitSessionOptions) {
  const {
    status,
    snapshot,
    completeUnitItems,
    submitUnitMiniCheck,
    retryLoad,
  } = useAppPreferences();

  const phaseTopRef = useRef<HTMLDivElement | null>(null);
  const [controller] = useState(() =>
    createUnitSessionController({
      locale,
      unit,
      stage,
      units,
      strictExam,
      completeUnitItems,
      submitUnitMiniCheck,
    }),
  );

  const internal = useSyncExternalStore(
    controller.subscribe,
    controller.getInternalState,
    controller.getInternalState,
  );

  useEffect(() => {
    controller.setPersistence({ completeUnitItems, submitUnitMiniCheck });
  }, [controller, completeUnitItems, submitUnitMiniCheck]);

  useEffect(() => {
    const requestedPhase =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("phase")
        : null;
    const init = controller.syncHost({
      status,
      unitProgressMap: snapshot.unitProgress,
      requestedPhase,
    });
    if (init.shouldReplaceUrl && init.resolvedPhaseId) {
      pushPhaseUrl(init.resolvedPhaseId, true);
    }
  }, [controller, status, snapshot.unitProgress]);

  useEffect(() => {
    const handlePopState = () => {
      const requestedPhase = new URLSearchParams(window.location.search).get(
        "phase",
      );
      controller.syncPhaseFromUrl(requestedPhase);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [controller]);

  const scrollToPhaseTop = useCallback(() => {
    if (typeof window === "undefined") return;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    phaseTopRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
  }, []);

  const navigateToPhase = useCallback(
    (nextPhaseId: UnitPhaseId) => {
      controller.selectPhase(nextPhaseId);
      pushPhaseUrl(nextPhaseId, false);
      scrollToPhaseTop();
    },
    [controller, scrollToPhaseTop],
  );

  const handleToggleRomaji = useCallback(() => {
    controller.toggleRomaji();
  }, [controller]);

  const handleToggleFurigana = useCallback(() => {
    controller.toggleFurigana();
  }, [controller]);

  const handleCycleFurigana = useCallback(() => {
    controller.cycleFuriganaMode();
  }, [controller]);

  const handleSetFuriganaOverrideMode = useCallback(
    (mode: FuriganaOverrideMode) => {
      controller.setFuriganaOverrideMode(mode);
    },
    [controller],
  );

  const handleResetScaffolding = useCallback(() => {
    controller.resetScaffolding();
  }, [controller]);

  const handleCompletePhase = useCallback(() => {
    const outcome = controller.completePhase();
    if (outcome.ok && outcome.advancedToPhaseId) {
      pushPhaseUrl(outcome.advancedToPhaseId, false);
      scrollToPhaseTop();
    }
  }, [controller, scrollToPhaseTop]);

  const handleSelectAnswer = useCallback(
    (questionId: string, optionId: string) => {
      controller.selectAnswer(questionId, optionId);
    },
    [controller],
  );

  const handleSubmitMiniCheck = useCallback(() => {
    controller.submitMiniCheck();
  }, [controller]);

  const handleRetryMiniCheck = useCallback(() => {
    controller.retryMiniCheck();
  }, [controller]);

  const actions = useMemo<UnitSessionActions>(
    () => ({
      onSelectPhase: navigateToPhase,
      onToggleRomaji: handleToggleRomaji,
      onToggleFurigana: handleToggleFurigana,
      onCycleFurigana: handleCycleFurigana,
      onSetFuriganaOverrideMode: handleSetFuriganaOverrideMode,
      onResetScaffolding: handleResetScaffolding,
    }),
    [
      navigateToPhase,
      handleToggleRomaji,
      handleToggleFurigana,
      handleCycleFurigana,
      handleSetFuriganaOverrideMode,
      handleResetScaffolding,
    ],
  );

  const session = useMemo(
    () =>
      deriveUnitSessionSnapshot(
        { locale, unit, stage, units, strictExam },
        { status, unitProgressMap: snapshot.unitProgress },
        internal,
        actions,
      ),
    [locale, unit, stage, units, strictExam, status, snapshot.unitProgress, internal, actions],
  );

  const localSidebarNode = useMemo(
    () => createElement(UnitOutlineSidebar, { model: session.outlineModel }),
    [session.outlineModel],
  );
  useWorkspaceLocalSidebar(localSidebarNode);

  const unitBreadcrumbLabel = useMemo(
    () => resolveBilingual(unit.title, locale).text,
    [locale, unit.title],
  );
  useWorkspaceBreadcrumbLabel(unitBreadcrumbLabel);

  const unitBreadcrumbContext = useMemo(
    () => ({
      unitTrack: session.unitTrack,
      ...(stage?.order !== undefined ? { unitStageOrder: stage.order } : {}),
    }),
    [session.unitTrack, stage?.order],
  );
  useWorkspaceBreadcrumbContext(unitBreadcrumbContext);

  return {
    session,
    phaseTopRef,
    retryLoad,
    navigateToPhase,
    handleCompletePhase,
    handleSelectAnswer,
    handleSubmitMiniCheck,
    handleRetryMiniCheck,
  };
}
