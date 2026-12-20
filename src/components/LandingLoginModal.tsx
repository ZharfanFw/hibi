"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Cloud,
  CloudOff,
  Loader2,
  Mail,
  X,
} from "lucide-react";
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
  const pathname = usePathname() || `/${locale}/learn`;
  const titleId = useId();
  const descId = useId();
  const emailInputId = useId();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const messages = getMessages(locale);
  const t = messages.landing;
  const c = messages.controls;
  const { auth, markOnboardingStarted } = useAppPreferences();

  const [email, setEmail] = useState("");
  const [otpState, setOtpState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [otpError, setOtpError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setOtpState("idle");
      setOtpError(null);
      return;
    }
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

  const nextPath =
    pathname === `/${locale}` || pathname === `/${locale}/`
      ? `/${locale}/learn`
      : pathname;

  function handleContinueAsGuest() {
    markOnboardingStarted(`/${locale}/learn`);
    onClose();
    router.push(`/${locale}/learn`);
  }

  function handleGoogleSignIn() {
    const encodedNext = encodeURIComponent(nextPath);
    window.location.href = `/api/auth/google?next=${encodedNext}`;
  }

  async function handleOtpSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes("@")) {
      setOtpState("error");
      setOtpError(c.signInInvalidEmail);
      return;
    }

    setOtpState("sending");
    setOtpError(null);
    try {
      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed, next: nextPath }),
      });
      if (!res.ok) {
        setOtpState("error");
        setOtpError(c.signInEmailError);
        return;
      }
      setOtpState("sent");
    } catch {
      setOtpState("error");
      setOtpError(c.signInEmailError);
    }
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
            {auth.configured ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success-soft px-2.5 py-0.5 text-xs font-semibold text-success">
                <Cloud className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {c.signInCloudBadge}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent">
                <CloudOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {t.loginModalBadge}
              </span>
            )}
            <h2
              id={titleId}
              className="text-xl font-bold tracking-tight text-ink"
            >
              {auth.configured ? c.signInCloudTitle : t.loginModalTitle}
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
          {auth.configured ? c.signInCloudBody : t.loginModalBody}
        </p>

        {auth.configured ? (
          <div className="mt-5 space-y-4">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-border-strong bg-canvas px-4 text-sm font-semibold text-ink transition-colors hover:bg-elevated"
            >
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              <span>{c.signInWithGoogle}</span>
            </button>

            <div className="relative flex items-center gap-3">
              <div className="h-px flex-1 bg-border" />
              <span className="text-xs font-medium text-ink-muted">
                {c.signInOrDivider}
              </span>
              <div className="h-px flex-1 bg-border" />
            </div>

            {otpState === "sent" ? (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-xl border border-success/30 bg-success-soft/70 p-3.5 text-sm text-ink"
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-success"
                  aria-hidden="true"
                />
                <span>{c.signInEmailSent}</span>
              </div>
            ) : (
              <form onSubmit={handleOtpSubmit} className="space-y-3" noValidate>
                <div className="space-y-1.5">
                  <label
                    htmlFor={emailInputId}
                    className="block text-xs font-semibold text-ink-secondary"
                  >
                    {c.signInEmailLabel}
                  </label>
                  <input
                    id={emailInputId}
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (otpState === "error") {
                        setOtpState("idle");
                        setOtpError(null);
                      }
                    }}
                    placeholder={c.signInEmailPlaceholder}
                    className="min-h-11 w-full rounded-lg border border-border-strong bg-canvas px-3 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
                  />
                </div>
                {otpState === "error" && otpError ? (
                  <p role="alert" className="text-xs font-medium text-danger">
                    {otpError}
                  </p>
                ) : null}
                <button
                  type="submit"
                  disabled={otpState === "sending"}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover disabled:opacity-60"
                >
                  {otpState === "sending" ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>{c.signInEmailSending}</span>
                    </>
                  ) : (
                    <>
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      <span>{c.signInEmailSubmit}</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        ) : (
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
        )}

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
