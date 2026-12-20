"use client";

import { useEffect, useId, useRef, useState } from "react";
import { LogOut, X } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";

interface LogoutConfirmDialogProps {
  open: boolean;
  locale: Locale;
  onCancel: () => void;
  onConfirm: (clearLocalData: boolean) => Promise<void> | void;
}

export function LogoutConfirmDialog({
  open,
  locale,
  onCancel,
  onConfirm,
}: LogoutConfirmDialogProps) {
  const c = getMessages(locale).controls;
  const titleId = useId();
  const descId = useId();
  const checkboxId = useId();
  const cancelRef = useRef<HTMLButtonElement | null>(null);
  const [clearLocal, setClearLocal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) {
      setClearLocal(false);
      setSubmitting(false);
      return;
    }
    requestAnimationFrame(() => cancelRef.current?.focus());
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCancel();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  async function handleConfirm() {
    setSubmitting(true);
    try {
      await onConfirm(clearLocal);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-xs"
      onClick={(event) => {
        if (event.target === event.currentTarget && !submitting) {
          onCancel();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="w-full max-w-md rounded-2xl border border-border-strong bg-surface p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id={titleId} className="text-lg font-bold tracking-tight text-ink">
            {c.signOutTitle}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            aria-label={c.signOutCancel}
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-ink-secondary transition-colors hover:bg-elevated hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p id={descId} className="mt-2 text-sm leading-relaxed text-ink-secondary">
          {c.signOutBody}
        </p>

        <label
          htmlFor={checkboxId}
          className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-canvas p-3.5 text-sm text-ink"
        >
          <input
            id={checkboxId}
            type="checkbox"
            checked={clearLocal}
            onChange={(e) => setClearLocal(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-danger"
          />
          <span className="leading-snug">{c.signOutClearLocalLabel}</span>
        </label>

        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-end">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border bg-canvas px-4 text-sm font-semibold text-ink transition-colors hover:bg-elevated"
          >
            {c.signOutCancel}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={submitting}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-danger px-4 text-sm font-semibold text-danger-ink transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>{c.signOutConfirm}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
