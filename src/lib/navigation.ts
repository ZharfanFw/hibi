import type { ExamStage } from "./exam-engine";
import { getTrackRoute } from "./content/routes";
import type { Locale } from "./i18n";
import type { UiMessages } from "./messages";
import type { ActiveTrack, WrongAnswerEntry } from "./storage";

export const SIDEBAR_COLLAPSED_STORAGE_KEY = "hibi.ui.sidebarCollapsed.v1";

export type NavGroupId = "study" | "practice" | "reference";

export type NavItemId =
  | "home"
  | "curriculum"
  | "kana"
  | "review"
  | "wrong-answers"
  | "exams"
  | "kanji"
  | "vocab"
  | "bunpou"
  | "dokkai"
  | "choukai"
  | "progress";

export type MobileSlotId = "home" | "curriculum" | "review" | "exams" | "more";

export type WorkspaceFocusMode = "none" | "auto-collapse" | "hidden";

export type BadgeLoadStatus = "loading" | "ready" | "error";

export interface NavBadgeCounts {
  dueCount: number;
  wrongCount: number;
}

export type MoreDrawerSectionId = "study" | "practice" | "reference" | "utilities";

export interface NavItemConfig {
  id: NavItemId;
  href: string;
  label: string;
  shortLabel?: string;
  tooltip: string;
}

export type UtilityItemConfig =
  | {
      kind: "link";
      id: "progress";
      href: string;
      label: string;
      tooltip: string;
    }
  | {
      kind: "action";
      id: "search" | "preferences";
      label: string;
      ariaLabel: string;
      tooltip: string;
      shortcut?: string;
    };

export interface NavGroupConfig {
  id: NavGroupId;
  label: string;
  items: readonly NavItemConfig[];
}

export interface MobileBottomSlotConfig {
  id: MobileSlotId;
  label: string;
  href?: string;
}

export interface MoreDrawerSectionConfig {
  id: MoreDrawerSectionId;
  label: string;
  items: readonly NavItemConfig[];
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface BreadcrumbContext {
  activeTrack?: ActiveTrack;
  unitTrack?: ActiveTrack;
  unitStageOrder?: number;
}

export interface FocusModeExitLink {
  href: string;
  label: string;
  shortLabel: string;
}

export interface KeyValueStorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

function normalizePathname(pathname: string): string {
  const clean = pathname.split("?")[0]?.split("#")[0] ?? "/";
  const trimmed = clean.replace(/\/+$/, "");
  return trimmed || "/";
}

function matchesPrefix(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

function buildItemMap(
  locale: Locale,
  messages: UiMessages,
  activeTrack: ActiveTrack = "jlpt-n5",
): Record<NavItemId, NavItemConfig> {
  const n = messages.nav;
  const curriculumHref = getTrackRoute(activeTrack, locale);
  const curriculumLabel =
    activeTrack === "jlpt-n4" ? n.curriculumN4 : n.curriculum;
  return {
    home: {
      id: "home",
      href: `/${locale}/learn`,
      label: n.home,
      shortLabel: n.home,
      tooltip: n.home,
    },
    curriculum: {
      id: "curriculum",
      href: curriculumHref,
      label: curriculumLabel,
      shortLabel: n.curriculumShort,
      tooltip: curriculumLabel,
    },
    kana: {
      id: "kana",
      href: `/${locale}/kana`,
      label: n.kana,
      tooltip: n.kana,
    },
    review: {
      id: "review",
      href: `/${locale}/review`,
      label: n.review,
      shortLabel: n.reviewShort,
      tooltip: n.review,
    },
    "wrong-answers": {
      id: "wrong-answers",
      href: `/${locale}/wrong-answers`,
      label: n.wrongAnswers,
      tooltip: n.wrongAnswers,
    },
    exams: {
      id: "exams",
      href: `/${locale}/exams`,
      label: n.exams,
      shortLabel: n.examsShort,
      tooltip: n.exams,
    },
    kanji: {
      id: "kanji",
      href: `/${locale}/kanji`,
      label: n.kanji,
      tooltip: n.kanji,
    },
    vocab: {
      id: "vocab",
      href: `/${locale}/vocab`,
      label: n.vocab,
      tooltip: n.vocab,
    },
    bunpou: {
      id: "bunpou",
      href: `/${locale}/bunpou`,
      label: n.bunpou,
      tooltip: n.bunpou,
    },
    dokkai: {
      id: "dokkai",
      href: `/${locale}/dokkai`,
      label: n.dokkai,
      tooltip: n.dokkai,
    },
    choukai: {
      id: "choukai",
      href: `/${locale}/choukai`,
      label: n.choukai,
      tooltip: n.choukai,
    },
    progress: {
      id: "progress",
      href: `/${locale}/progress`,
      label: n.progress,
      tooltip: n.progress,
    },
  };
}

export function getSidebarNavGroups(
  locale: Locale,
  messages: UiMessages,
  activeTrack?: ActiveTrack,
): readonly NavGroupConfig[] {
  const items = buildItemMap(locale, messages, activeTrack);
  return [
    {
      id: "study",
      label: messages.nav.groupStudy,
      items: [items.home, items.curriculum, items.kana],
    },
    {
      id: "practice",
      label: messages.nav.groupPractice,
      items: [items.review, items["wrong-answers"], items.exams],
    },
    {
      id: "reference",
      label: messages.nav.groupReference,
      items: [
        items.kanji,
        items.vocab,
        items.bunpou,
        items.dokkai,
        items.choukai,
      ],
    },
  ];
}

export function getUtilityNavItems(
  locale: Locale,
  messages: UiMessages,
): readonly UtilityItemConfig[] {
  const items = buildItemMap(locale, messages);
  return [
    {
      kind: "link",
      id: "progress",
      href: items.progress.href,
      label: items.progress.label,
      tooltip: items.progress.tooltip,
    },
    {
      kind: "action",
      id: "search",
      label: messages.search.triggerLabel,
      ariaLabel: messages.search.triggerAriaLabel,
      tooltip: `${messages.search.triggerLabel} (Ctrl+K)`,
      shortcut: "⌘K",
    },
    {
      kind: "action",
      id: "preferences",
      label: messages.controls.preferencesAndAccount,
      ariaLabel: messages.controls.preferencesAndAccount,
      tooltip: messages.controls.preferencesAndAccount,
    },
  ];
}

export function getMobileBottomNavSlots(
  locale: Locale,
  messages: UiMessages,
  activeTrack?: ActiveTrack,
): readonly MobileBottomSlotConfig[] {
  const items = buildItemMap(locale, messages, activeTrack);
  return [
    {
      id: "home",
      label: items.home.shortLabel ?? items.home.label,
      href: items.home.href,
    },
    {
      id: "curriculum",
      label: items.curriculum.shortLabel ?? items.curriculum.label,
      href: items.curriculum.href,
    },
    {
      id: "review",
      label: items.review.shortLabel ?? items.review.label,
      href: items.review.href,
    },
    {
      id: "exams",
      label: items.exams.shortLabel ?? items.exams.label,
      href: items.exams.href,
    },
    {
      id: "more",
      label: messages.nav.more,
    },
  ];
}

export function getMoreDrawerSections(
  locale: Locale,
  messages: UiMessages,
  activeTrack?: ActiveTrack,
): readonly MoreDrawerSectionConfig[] {
  const items = buildItemMap(locale, messages, activeTrack);
  return [
    {
      id: "study",
      label: messages.nav.groupStudy,
      items: [items.kana],
    },
    {
      id: "practice",
      label: messages.nav.groupPractice,
      items: [items["wrong-answers"]],
    },
    {
      id: "reference",
      label: messages.nav.groupReference,
      items: [
        items.kanji,
        items.vocab,
        items.bunpou,
        items.dokkai,
        items.choukai,
      ],
    },
    {
      id: "utilities",
      label: messages.nav.groupUtilities,
      items: [items.progress],
    },
  ];
}

export function isNavItemActive(
  itemId: NavItemId,
  pathname: string,
  locale: Locale,
): boolean {
  const path = normalizePathname(pathname);
  switch (itemId) {
    case "home":
      return path === `/${locale}/learn`;
    case "curriculum":
      return (
        matchesPrefix(path, `/${locale}/n5`) ||
        matchesPrefix(path, `/${locale}/n4`) ||
        path.startsWith(`/${locale}/learn/`)
      );
    case "kana":
      return matchesPrefix(path, `/${locale}/kana`);
    case "review":
      return matchesPrefix(path, `/${locale}/review`);
    case "wrong-answers":
      return matchesPrefix(path, `/${locale}/wrong-answers`);
    case "exams":
      return matchesPrefix(path, `/${locale}/exams`);
    case "kanji":
      return matchesPrefix(path, `/${locale}/kanji`);
    case "vocab":
      return matchesPrefix(path, `/${locale}/vocab`);
    case "bunpou":
      return matchesPrefix(path, `/${locale}/bunpou`);
    case "dokkai":
      return matchesPrefix(path, `/${locale}/dokkai`);
    case "choukai":
      return matchesPrefix(path, `/${locale}/choukai`);
    case "progress":
      return matchesPrefix(path, `/${locale}/progress`);
  }
}

const MORE_DRAWER_ACTIVE_IDS: readonly NavItemId[] = [
  "kana",
  "wrong-answers",
  "kanji",
  "vocab",
  "bunpou",
  "dokkai",
  "choukai",
  "progress",
];

export function isMoreDrawerRouteActive(
  pathname: string,
  locale: Locale,
): boolean {
  const path = normalizePathname(pathname);
  return MORE_DRAWER_ACTIVE_IDS.some((id) => isNavItemActive(id, path, locale));
}

export function formatBadgeCount(count: number): string {
  return count > 99 ? "99+" : String(count);
}

export function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  return target.isContentEditable;
}

export function resolveNavBadgeCount(
  itemId: NavItemId,
  counts: NavBadgeCounts,
  status: BadgeLoadStatus,
): number | null {
  if (status !== "ready") return null;
  if (itemId === "review") {
    return counts.dueCount > 0 ? counts.dueCount : null;
  }
  if (itemId === "wrong-answers") {
    return counts.wrongCount > 0 ? counts.wrongCount : null;
  }
  return null;
}

export function countUnresolvedWrongAnswers(
  wrongAnswers: Readonly<Record<string, WrongAnswerEntry>>,
): number {
  let count = 0;
  for (const entry of Object.values(wrongAnswers)) {
    if (!entry.resolved) count += 1;
  }
  return count;
}

export function getWorkspaceBreadcrumbs(
  pathname: string,
  locale: Locale,
  messages: UiMessages,
  detailLabelOverride?: string | null,
  context?: BreadcrumbContext,
): readonly BreadcrumbItem[] {
  const path = normalizePathname(pathname);
  const prefix = `/${locale}/`;
  if (!path.startsWith(prefix)) {
    return [{ label: messages.nav.home, href: `/${locale}/learn` }];
  }

  const segments = path.slice(prefix.length).split("/").filter(Boolean);
  const [section, detail] = segments;
  const n = messages.nav;
  const decodedDetail = detail ? decodeURIComponent(detail) : undefined;
  const detailLabel = detailLabelOverride?.trim() || decodedDetail;

  switch (section) {
    case "learn":
      if (detailLabel && detail) {
        const track: ActiveTrack =
          context?.unitTrack ?? context?.activeTrack ?? "jlpt-n5";
        return [
          {
            label: track === "jlpt-n4" ? n.curriculumN4 : n.curriculum,
            href: getTrackRoute(track, locale, context?.unitStageOrder),
          },
          { label: detailLabel, href: `/${locale}/learn/${detail}` },
        ];
      }
      return [{ label: n.home, href: `/${locale}/learn` }];
    case "n5":
      return [
        { label: n.home, href: `/${locale}/learn` },
        { label: n.curriculum, href: `/${locale}/n5` },
      ];
    case "n4":
      return [
        { label: n.home, href: `/${locale}/learn` },
        { label: n.curriculumN4, href: `/${locale}/n4` },
      ];
    case "review":
      return [
        { label: n.groupPractice },
        { label: n.review, href: `/${locale}/review` },
      ];
    case "wrong-answers":
      return [
        { label: n.groupPractice },
        { label: n.wrongAnswers, href: `/${locale}/wrong-answers` },
      ];
    case "exams": {
      const crumbs: BreadcrumbItem[] = [
        { label: n.groupPractice },
        { label: n.exams, href: `/${locale}/exams` },
      ];
      if (detailLabel && detail) {
        crumbs.push({ label: detailLabel, href: `/${locale}/exams/${detail}` });
      }
      return crumbs;
    }
    case "kana":
    case "kanji":
    case "vocab":
    case "bunpou":
    case "dokkai":
    case "choukai": {
      const labels: Record<string, string> = {
        kana: n.kana,
        kanji: n.kanji,
        vocab: n.vocab,
        bunpou: n.bunpou,
        dokkai: n.dokkai,
        choukai: n.choukai,
      };
      const crumbs: BreadcrumbItem[] = [
        { label: n.groupReference },
        { label: labels[section], href: `/${locale}/${section}` },
      ];
      if (detailLabel && detail) {
        crumbs.push({
          label: detailLabel,
          href: `/${locale}/${section}/${detail}`,
        });
      }
      return crumbs;
    }
    case "progress":
      return [{ label: n.progress, href: `/${locale}/progress` }];
    case "licenses":
      return [{ label: n.licenses, href: `/${locale}/licenses` }];
    default:
      return [{ label: n.home, href: `/${locale}/learn` }];
  }
}

export function readSidebarCollapsed(
  storage: KeyValueStorageLike | null | undefined,
): boolean {
  if (!storage) return false;
  try {
    return storage.getItem(SIDEBAR_COLLAPSED_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function writeSidebarCollapsed(
  storage: KeyValueStorageLike | null | undefined,
  collapsed: boolean,
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(SIDEBAR_COLLAPSED_STORAGE_KEY, collapsed ? "1" : "0");
    return true;
  } catch {
    return false;
  }
}

export function shouldToggleSidebarOnKeyDown(event: {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  isEditable: boolean;
}): boolean {
  if (event.isEditable) return false;
  if (event.altKey) return false;

  if (event.key === "[" && !event.ctrlKey && !event.metaKey) {
    return true;
  }

  if (event.key === "\\" && event.ctrlKey && !event.metaKey) {
    return true;
  }

  return false;
}

export function resolveEffectiveSidebarState({
  focusMode,
  persistedCollapsed,
  focusExpandedOverride,
}: {
  focusMode: WorkspaceFocusMode;
  persistedCollapsed: boolean;
  focusExpandedOverride: boolean;
}): {
  visible: boolean;
  collapsed: boolean;
  isFocusMode: boolean;
} {
  if (focusMode === "hidden") {
    return {
      visible: focusExpandedOverride,
      collapsed: !focusExpandedOverride,
      isFocusMode: true,
    };
  }
  if (focusMode === "auto-collapse") {
    return {
      visible: true,
      collapsed: !focusExpandedOverride,
      isFocusMode: true,
    };
  }
  return {
    visible: true,
    collapsed: persistedCollapsed,
    isFocusMode: false,
  };
}

export function resolveExamFocusMode(
  stage: ExamStage,
  hydrated: boolean,
): WorkspaceFocusMode {
  if (!hydrated) return "none";
  if (stage === "in-section" || stage === "section-review") {
    return "hidden";
  }
  return "none";
}

export function resolveReviewFocusMode(
  status: BadgeLoadStatus,
  hasActiveCard: boolean,
): WorkspaceFocusMode {
  if (status === "ready" && hasActiveCard) {
    return "auto-collapse";
  }
  return "none";
}

export function getFocusModeExitLink(
  pathname: string,
  locale: Locale,
  messages: UiMessages,
  focusMode: WorkspaceFocusMode,
): FocusModeExitLink | null {
  if (focusMode === "none") return null;
  const path = normalizePathname(pathname);
  if (focusMode === "hidden" && path.startsWith(`/${locale}/exams/`)) {
    return {
      href: `/${locale}/exams`,
      label: messages.nav.focusExitToExams,
      shortLabel: messages.nav.examsShort,
    };
  }
  return {
    href: `/${locale}/learn`,
    label: messages.nav.focusExitToHome,
    shortLabel: messages.nav.home,
  };
}
