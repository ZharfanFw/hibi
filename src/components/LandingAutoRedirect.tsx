"use client";

import { Suspense, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { Locale } from "@/lib/i18n";
import { shouldAutoRouteToLearn } from "@/lib/landing";
import { useAppPreferences } from "./AppPreferencesProvider";

function LandingAutoRedirectInner({ locale }: { locale: Locale }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { status, snapshot } = useAppPreferences();
  const redirectedRef = useRef(false);

  const introParam = searchParams.get("intro");

  useEffect(() => {
    if (redirectedRef.current) return;
    const shouldRedirect = shouldAutoRouteToLearn({
      introParam,
      status,
      snapshot,
    });
    if (!shouldRedirect) return;
    redirectedRef.current = true;
    router.replace(`/${locale}/learn`);
  }, [introParam, locale, router, snapshot, status]);

  return null;
}

export function LandingAutoRedirect({ locale }: { locale: Locale }) {
  return (
    <Suspense fallback={null}>
      <LandingAutoRedirectInner locale={locale} />
    </Suspense>
  );
}
