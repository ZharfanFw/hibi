"use client";

import {
  AlertCircle,
  Cloud,
  CloudOff,
  HardDrive,
  Loader2,
  RotateCcw,
} from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import type { SyncStatus } from "@/lib/supabase/sync-engine";

interface SyncStatusBadgeProps {
  locale: Locale;
  status: SyncStatus;
  lastSyncedAt?: string | null;
  onRetry?: () => void;
  showRetry?: boolean;
  compact?: boolean;
}

export function SyncStatusBadge({
  locale,
  status,
  lastSyncedAt,
  onRetry,
  showRetry = true,
  compact = false,
}: SyncStatusBadgeProps) {
  const c = getMessages(locale).controls;

  const meta: Record<
    SyncStatus,
    { label: string; icon: typeof HardDrive; colorClass: string; spin?: boolean }
  > = {
    "local-only": {
      label: c.syncLocalOnly,
      icon: HardDrive,
      colorClass: "text-success",
    },
    syncing: {
      label: c.syncSyncing,
      icon: Loader2,
      colorClass: "text-accent",
      spin: true,
    },
    synced: {
      label: c.syncSynced,
      icon: Cloud,
      colorClass: "text-success",
    },
    pending: {
      label: c.syncPending,
      icon: CloudOff,
      colorClass: "text-warning",
    },
    error: {
      label: c.syncError,
      icon: AlertCircle,
      colorClass: "text-danger",
    },
  };

  const current = meta[status];
  const Icon = current.icon;
  const canRetry = showRetry && onRetry && (status === "pending" || status === "error");

  const formattedTime =
    !compact && lastSyncedAt
      ? new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
          hour: "2-digit",
          minute: "2-digit",
        }).format(new Date(lastSyncedAt))
      : null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary">
        <Icon
          className={`h-3.5 w-3.5 shrink-0 ${current.colorClass} ${
            current.spin ? "animate-spin" : ""
          }`}
          aria-hidden="true"
        />
        <span>{current.label}</span>
      </span>
      {formattedTime ? (
        <span className="text-[11px] text-ink-muted">
          {c.syncLastAtPrefix} {formattedTime}
        </span>
      ) : null}
      {canRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex min-h-11 items-center gap-1 rounded-md border border-border-strong bg-canvas px-2.5 text-[11px] font-semibold text-ink transition-colors hover:bg-elevated"
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" />
          <span>{c.syncRetry}</span>
        </button>
      ) : null}
    </div>
  );
}
