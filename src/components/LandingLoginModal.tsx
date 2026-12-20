"use client";

import { useEffect, useId, useRef } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, CloudOff, X } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { useAppPreferences } from "./AppPreferencesProvider";

interface LandingLoginModalProps {
  open: boolean;
  locale: Locale;
  onClose: () => void;
}

export function LandingLoginModal({
  open,
  locale,
  onClose,
}: LandingLoginModalProps) {
  const router = useRouter();
  const titleId = useId();
  const descId = useId();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const messages = getMessages(locale);
  const t = messages.landing;
  const { markOnboardingStarted } = useAppPreferences();

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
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
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      requestAnimationFrame(() => {
        previousFocusRef.current?.focus();
      });
    };
  }, [open, onClose]);

  if (!open) return null;

  function handleContinueAsGuest() {
    markOnboardingStarted(`/${locale}/learn`);
    onClose();
    router.push(`/${locale}/learn`);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-xs"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="w-full max-w-md rounded-2xl border border-border-strong bg-surface p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent">
              <CloudOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {t.loginModalBadge}
            </span>
            <h2
              id={titleId}
              className="text-xl font-bold tracking-tight text-ink"
            >
              {t.loginModalTitle}
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={t.loginModalClose}
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-ink-secondary transition-colors hover:bg-elevated hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p
          id={descId}
          className="mt-3 text-sm leading-relaxed text-ink-secondary"
        >
          {t.loginModalBody}
        </p>

        <ul className="mt-4 space-y-2.5 rounded-xl border border-border bg-canvas p-4 text-sm text-ink-secondary">
          <li className="flex items-start gap-2.5">
            <CloudOff
              className="mt-0.5 h-4 w-4 shrink-0 text-warning"
              aria-hidden="true"
            />
            <span>{t.loginModalPoint1}</span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-success"
              aria-hidden="true"
            />
            <span>{t.loginModalPoint2}</span>
          </li>
        </ul>

        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border bg-canvas px-4 text-sm font-semibold text-ink transition-colors hover:bg-elevated"
          >
            {t.loginModalClose}
          </button>
          <button
            type="button"
            onClick={handleContinueAsGuest}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
          >
            <span>{t.ctaGuest}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
