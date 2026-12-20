"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, LogIn } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { useAppPreferences } from "./AppPreferencesProvider";
import { LandingLoginModal } from "./LandingLoginModal";

interface LandingCtasProps {
  locale: Locale;
  showNote?: boolean;
}

export function LandingCtas({ locale, showNote = true }: LandingCtasProps) {
  const router = useRouter();
  const messages = getMessages(locale);
  const t = messages.landing;
  const { markOnboardingStarted } = useAppPreferences();
  const [loginOpen, setLoginOpen] = useState(false);

  function handleStartGuest() {
    markOnboardingStarted(`/${locale}/learn`);
    router.push(`/${locale}/learn`);
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <button
          type="button"
          onClick={handleStartGuest}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-accent px-6 text-sm font-semibold text-accent-ink shadow-xs transition-colors hover:bg-accent-hover active:scale-[0.99]"
        >
          <span>{t.ctaGuest}</span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => setLoginOpen(true)}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border-strong bg-surface px-5 text-sm font-semibold text-ink transition-colors hover:bg-elevated active:scale-[0.99]"
        >
          <LogIn className="h-4 w-4 shrink-0 text-ink-secondary" aria-hidden="true" />
          <span>{t.ctaSignIn}</span>
        </button>
      </div>

      {showNote ? (
        <p className="text-xs leading-relaxed text-ink-muted">{t.heroNote}</p>
      ) : null}

      <LandingLoginModal
        open={loginOpen}
        locale={locale}
        onClose={() => setLoginOpen(false)}
      />
    </div>
  );
}
