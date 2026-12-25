"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import type { BreadcrumbContext } from "@/lib/navigation";
import {
  isEditableElement,
  readSidebarCollapsed,
  resolveEffectiveSidebarState,
  shouldToggleSidebarOnKeyDown,
  writeSidebarCollapsed,
  type WorkspaceFocusMode,
} from "@/lib/navigation";

export interface WorkspaceShellContextValue {
  /** Persisted desktop collapse preference (independent of Focus Mode). */
  persistedCollapsed: boolean;
  /** Effective sidebar visibility on desktop after Focus Mode rules apply. */
  sidebarVisible: boolean;
  /** Effective sidebar collapsed state on desktop after Focus Mode rules apply. */
  sidebarCollapsed: boolean;
  /** Active Focus Mode requested by a downstream view (e.g. exam or review). */
  focusMode: WorkspaceFocusMode;
  /** Whether a Focus Mode state is currently active. */
  isFocusMode: boolean;
  /** Optional local sidebar replacement mounted by a Unit view. */
  localSidebar: ReactNode | null;
  /** Optional human-readable label for the last breadcrumb segment (avoids raw slugs). */
  breadcrumbDetailLabel: string | null;
  /** Optional track/stage metadata for breadcrumb parent links (avoids loading CONTENT_BUNDLE in shell). */
  breadcrumbContext: BreadcrumbContext | null;
  /** Toggle sidebar collapse/expand; respects Focus Mode override without mutating persisted state during Focus Mode. */
  toggleSidebar: () => void;
  /** Explicitly show/expand the sidebar (exits temporary Focus Mode collapse/hide override). */
  expandSidebar: () => void;
  /** Mount or clear a local sidebar replacement (for Unit outline). */
  setLocalSidebar: (content: ReactNode | null) => void;
  /** Register or clear a human-readable detail breadcrumb label. */
  setBreadcrumbDetailLabel: (label: string | null) => void;
  /** Register or clear breadcrumb track/stage context. */
  setBreadcrumbContext: (context: BreadcrumbContext | null) => void;
  /** Request or clear Focus Mode ("auto-collapse" | "hidden" | "none"). */
  setFocusMode: (mode: WorkspaceFocusMode) => void;
  /** Controlled GlobalSearch open state and opener shared across sidebar and top strip. */
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  openSearch: () => void;
  /** Controlled Preferences & Account dialog open state shared across sidebar and top strip. */
  preferencesOpen: boolean;
  setPreferencesOpen: (open: boolean) => void;
  openPreferences: () => void;
  /** Shared element refs for restoring keyboard focus across Focus Mode transitions. */
  sidebarRef: RefObject<HTMLElement | null>;
  sidebarToggleRef: RefObject<HTMLButtonElement | null>;
  showNavigationButtonRef: RefObject<HTMLButtonElement | null>;
}

const WorkspaceShellContext = createContext<WorkspaceShellContextValue | null>(
  null,
);

export function WorkspaceShellProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [persistedCollapsed, setPersistedCollapsed] = useState(false);
  const [focusMode, setFocusModeState] = useState<WorkspaceFocusMode>("none");
  const [focusExpandedOverride, setFocusExpandedOverride] = useState(false);
  const [localSidebar, setLocalSidebarState] = useState<ReactNode | null>(null);
  const [breadcrumbDetailLabel, setBreadcrumbDetailLabelState] = useState<
    string | null
  >(null);
  const [breadcrumbContext, setBreadcrumbContextState] =
    useState<BreadcrumbContext | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const sidebarRef = useRef<HTMLElement | null>(null);
  const sidebarToggleRef = useRef<HTMLButtonElement | null>(null);
  const showNavigationButtonRef = useRef<HTMLButtonElement | null>(null);

  const focusLater = useCallback((ref: RefObject<HTMLElement | null>) => {
    requestAnimationFrame(() => {
      ref.current?.focus();
    });
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setPersistedCollapsed(readSidebarCollapsed(window.localStorage));
  }, []);

  const setFocusMode = useCallback((mode: WorkspaceFocusMode) => {
    setFocusModeState(mode);
    setFocusExpandedOverride(false);
  }, []);

  const setLocalSidebar = useCallback((content: ReactNode | null) => {
    setLocalSidebarState(content);
  }, []);

  const setBreadcrumbDetailLabel = useCallback((label: string | null) => {
    setBreadcrumbDetailLabelState(label);
  }, []);

  const setBreadcrumbContext = useCallback((context: BreadcrumbContext | null) => {
    setBreadcrumbContextState(context);
  }, []);

  const effective = useMemo(
    () =>
      resolveEffectiveSidebarState({
        focusMode,
        persistedCollapsed,
        focusExpandedOverride,
      }),
    [focusMode, persistedCollapsed, focusExpandedOverride],
  );

  const toggleSidebar = useCallback(() => {
    if (focusMode !== "none") {
      const activeEl =
        typeof document !== "undefined" ? document.activeElement : null;
      const shouldFocusSidebarToggle =
        activeEl !== null && activeEl === showNavigationButtonRef.current;
      const shouldFocusShowNavigation =
        focusMode === "hidden" &&
        effective.visible &&
        activeEl !== null &&
        Boolean(sidebarRef.current?.contains(activeEl));
      setFocusExpandedOverride((prev) => !prev);
      if (shouldFocusSidebarToggle) {
        focusLater(sidebarToggleRef);
      } else if (shouldFocusShowNavigation) {
        focusLater(showNavigationButtonRef);
      }
      return;
    }
    setPersistedCollapsed((prev) => {
      const next = !prev;
      if (typeof window !== "undefined") {
        writeSidebarCollapsed(window.localStorage, next);
      }
      return next;
    });
  }, [effective.visible, focusLater, focusMode]);

  const expandSidebar = useCallback(() => {
    if (focusMode !== "none") {
      const activeEl =
        typeof document !== "undefined" ? document.activeElement : null;
      const shouldFocusSidebarToggle =
        activeEl !== null && activeEl === showNavigationButtonRef.current;
      setFocusExpandedOverride(true);
      if (shouldFocusSidebarToggle) {
        focusLater(sidebarToggleRef);
      }
      return;
    }
    setPersistedCollapsed(false);
    if (typeof window !== "undefined") {
      writeSidebarCollapsed(window.localStorage, false);
    }
  }, [focusLater, focusMode]);

  const openSearch = useCallback(() => {
    setSearchOpen(true);
  }, []);

  const openPreferences = useCallback(() => {
    setPreferencesOpen(true);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (searchOpen || preferencesOpen) return;
      if (
        shouldToggleSidebarOnKeyDown({
          key: event.key,
          ctrlKey: event.ctrlKey,
          metaKey: event.metaKey,
          altKey: event.altKey,
          isEditable: isEditableElement(event.target),
        })
      ) {
        event.preventDefault();
        toggleSidebar();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [searchOpen, preferencesOpen, toggleSidebar]);

  const value = useMemo<WorkspaceShellContextValue>(
    () => ({
      persistedCollapsed,
      sidebarVisible: effective.visible,
      sidebarCollapsed: effective.collapsed,
      focusMode,
      isFocusMode: effective.isFocusMode,
      localSidebar,
      breadcrumbDetailLabel,
      breadcrumbContext,
      toggleSidebar,
      expandSidebar,
      setLocalSidebar,
      setBreadcrumbDetailLabel,
      setBreadcrumbContext,
      setFocusMode,
      searchOpen,
      setSearchOpen,
      openSearch,
      preferencesOpen,
      setPreferencesOpen,
      openPreferences,
      sidebarRef,
      sidebarToggleRef,
      showNavigationButtonRef,
    }),
    [
      effective.collapsed,
      effective.isFocusMode,
      effective.visible,
      expandSidebar,
      focusMode,
      localSidebar,
      breadcrumbDetailLabel,
      breadcrumbContext,
      openPreferences,
      openSearch,
      persistedCollapsed,
      preferencesOpen,
      searchOpen,
      setFocusMode,
      setLocalSidebar,
      setBreadcrumbDetailLabel,
      setBreadcrumbContext,
      toggleSidebar,
    ],
  );

  return (
    <WorkspaceShellContext.Provider value={value}>
      {children}
    </WorkspaceShellContext.Provider>
  );
}

export function useWorkspaceShell(): WorkspaceShellContextValue {
  const ctx = useContext(WorkspaceShellContext);
  if (!ctx) {
    throw new Error(
      "useWorkspaceShell must be used within WorkspaceShellProvider",
    );
  }
  return ctx;
}

export function useWorkspaceLocalSidebar(content: ReactNode | null) {
  const ctx = useContext(WorkspaceShellContext);
  const setLocalSidebar = ctx?.setLocalSidebar;

  useEffect(() => {
    if (!setLocalSidebar) return;
    setLocalSidebar(content);
    return () => {
      setLocalSidebar(null);
    };
  }, [setLocalSidebar, content]);
}

export function useWorkspaceBreadcrumbLabel(label: string | null) {
  const ctx = useContext(WorkspaceShellContext);
  const setBreadcrumbDetailLabel = ctx?.setBreadcrumbDetailLabel;

  useEffect(() => {
    if (!setBreadcrumbDetailLabel) return;
    setBreadcrumbDetailLabel(label);
    return () => {
      setBreadcrumbDetailLabel(null);
    };
  }, [setBreadcrumbDetailLabel, label]);
}

export function useWorkspaceBreadcrumbContext(
  context: BreadcrumbContext | null,
) {
  const ctx = useContext(WorkspaceShellContext);
  const setBreadcrumbContext = ctx?.setBreadcrumbContext;
  const activeTrack = context?.activeTrack;
  const unitTrack = context?.unitTrack;
  const unitStageOrder = context?.unitStageOrder;

  useEffect(() => {
    if (!setBreadcrumbContext) return;
    if (
      activeTrack === undefined &&
      unitTrack === undefined &&
      unitStageOrder === undefined
    ) {
      setBreadcrumbContext(null);
      return;
    }
    setBreadcrumbContext({ activeTrack, unitTrack, unitStageOrder });
    return () => {
      setBreadcrumbContext(null);
    };
  }, [setBreadcrumbContext, activeTrack, unitTrack, unitStageOrder]);
}

export function useWorkspaceFocusMode(mode: WorkspaceFocusMode) {
  const ctx = useContext(WorkspaceShellContext);
  const setFocusMode = ctx?.setFocusMode;

  useEffect(() => {
    if (!setFocusMode) return;
    setFocusMode(mode);
    return () => {
      setFocusMode("none");
    };
  }, [setFocusMode, mode]);
}
