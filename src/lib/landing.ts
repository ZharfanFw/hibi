import type { Locale } from "./i18n";
import { isNewLearner } from "./learn-dashboard";
import type { ProgressSnapshot } from "./storage";

export function isLandingPathname(pathname: string, locale: Locale): boolean {
  const normalized = pathname.replace(/\/+$/, "");
  return normalized === `/${locale}`;
}

export function hasReturningVisitorState(
  snapshot: ProgressSnapshot,
  hasSession = false,
): boolean {
  if (hasSession) return true;
  if (Boolean(snapshot.onboarding?.startedAt)) return true;
  if (snapshot.bookmarks.length > 0) return true;
  return !isNewLearner(snapshot);
}

export function shouldAutoRouteToLearn({
  introParam,
  status,
  snapshot,
  hasSession = false,
}: {
  introParam: string | null | undefined;
  status: "loading" | "ready" | "error";
  snapshot: ProgressSnapshot;
  hasSession?: boolean;
}): boolean {
  if (introParam === "1") return false;
  if (status !== "ready") return false;
  return hasReturningVisitorState(snapshot, hasSession);
}

export function markOnboardingStarted(
  snapshot: ProgressSnapshot,
  now: Date = new Date(),
  lastRoute?: string,
): ProgressSnapshot {
  const startedAt = snapshot.onboarding.startedAt ?? now.toISOString();
  const nextLastRoute = lastRoute ?? snapshot.onboarding.lastRoute;

  if (
    startedAt === snapshot.onboarding.startedAt &&
    nextLastRoute === snapshot.onboarding.lastRoute
  ) {
    return snapshot;
  }

  return {
    ...snapshot,
    onboarding: {
      ...snapshot.onboarding,
      startedAt,
      ...(nextLastRoute ? { lastRoute: nextLastRoute } : {}),
    },
  };
}
