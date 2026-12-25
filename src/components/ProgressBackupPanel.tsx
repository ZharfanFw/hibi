"use client";

import Link from "next/link";
import { useMemo, useRef, useState, type ChangeEvent } from "react";
import {
  AlertCircle,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Download,
  LogIn,
  LogOut,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import {
  backupToSnapshot,
  parseBackupJson,
  serializeBackup,
  summarizeBackup,
  type ImportMode,
  type ProgressBackup,
} from "@/lib/backup";
import type { Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { getDueCardIds } from "@/lib/srs";
import {
  findOrphanStudyItemIds,
  getStudyItemById,
  getStudyItemHref,
} from "@/lib/study-items";
import { useAppPreferences } from "./AppPreferencesProvider";
import { BilingualCopy } from "./BilingualCopy";
import { ExamAttemptHistory } from "./ExamAttemptHistory";
import { LandingLoginModal } from "./LandingLoginModal";
import { LogoutConfirmDialog } from "./LogoutConfirmDialog";
import { ProgressGamificationPanel } from "./ProgressGamificationPanel";
import { SyncStatusBadge } from "./SyncStatusBadge";

interface ProgressBackupPanelProps {
  locale: Locale;
}

const LIST_PAGE_SIZE = 12;

export function ProgressBackupPanel({ locale }: ProgressBackupPanelProps) {
  const messages = getMessages(locale);
  const {
    status,
    snapshot,
    auth,
    sync,
    retrySync,
    logout,
    setLearningStatus,
    toggleBookmark,
    importProgressSnapshot,
    retryLoad,
  } = useAppPreferences();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [visibleBookmarks, setVisibleBookmarks] = useState(LIST_PAGE_SIZE);
  const [visibleTracked, setVisibleTracked] = useState(LIST_PAGE_SIZE);

  const [pendingBackup, setPendingBackup] = useState<ProgressBackup | null>(
    null,
  );
  const [feedback, setFeedback] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  const dueCount = useMemo(
    () => getDueCardIds(snapshot.srsCards).length,
    [snapshot.srsCards],
  );

  const learningEntries = useMemo(
    () =>
      Object.entries(snapshot.learningStates).filter(
        ([, state]) => state === "learning" || state === "mastered",
      ),
    [snapshot.learningStates],
  );

  const validBookmarks = useMemo(
    () =>
      snapshot.bookmarks.filter(
        (id) => getStudyItemById(id) !== null && getStudyItemHref(id, locale) !== null,
      ),
    [locale, snapshot.bookmarks],
  );

  const validLearningEntries = useMemo(
    () =>
      learningEntries.filter(
        ([id]) => getStudyItemById(id) !== null && getStudyItemHref(id, locale) !== null,
      ),
    [learningEntries, locale],
  );

  const orphanIds = useMemo(() => {
    const bookmarkOrphans = findOrphanStudyItemIds(snapshot.bookmarks);
    const learningOrphans = findOrphanStudyItemIds(
      learningEntries.map(([id]) => id),
    );
    return Array.from(new Set([...bookmarkOrphans, ...learningOrphans]));
  }, [learningEntries, snapshot.bookmarks]);

  const masteredCount = learningEntries.filter(
    ([, state]) => state === "mastered",
  ).length;
  const learningCount = learningEntries.filter(
    ([, state]) => state === "learning",
  ).length;
  const wrongCount = Object.values(snapshot.wrongAnswers).filter(
    (entry) => !entry.resolved,
  ).length;

  const stats = [
    { label: messages.progress.statDueToday, value: dueCount, accent: true },
    { label: messages.progress.statLearning, value: learningCount },
    { label: messages.progress.statMastered, value: masteredCount },
    { label: messages.progress.statBookmarks, value: snapshot.bookmarks.length },
    { label: messages.progress.statWrongBank, value: wrongCount },
    {
      label: messages.progress.statExamAttempts,
      value: snapshot.examAttempts.length,
    },
  ];

  const handleExport = () => {
    const json = serializeBackup(snapshot);
    const blob = new Blob([json], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const datePart = new Date().toISOString().slice(0, 10);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `hibi-progress-${datePart}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setFeedback({ kind: "success", text: messages.progress.exportSuccess });
  };

  const handleFileSelected = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setPendingBackup(null);
    setFeedback(null);

    let text: string;
    try {
      text = await file.text();
    } catch {
      setFeedback({ kind: "error", text: messages.progress.importErrorRead });
      return;
    }

    const parsed = parseBackupJson(text);
    if (!parsed.ok) {
      const textMap = {
        corrupt_data: messages.progress.importErrorCorrupt,
        incompatible_version: messages.progress.importErrorVersion,
        invalid_schema: messages.progress.importErrorSchema,
        read_failed: messages.progress.importErrorRead,
        write_failed: messages.progress.importErrorRead,
      };
      setFeedback({ kind: "error", text: textMap[parsed.error.code] });
      return;
    }

    setPendingBackup(parsed.data);
  };

  const handleConfirmImport = (mode: ImportMode) => {
    if (!pendingBackup) return;
    const ok = importProgressSnapshot(backupToSnapshot(pendingBackup), mode);
    if (!ok) {
      setFeedback({ kind: "error", text: messages.learning.saveError });
      return;
    }
    setPendingBackup(null);
    setFeedback({
      kind: "success",
      text:
        mode === "merge"
          ? messages.progress.importSuccessMerge
          : messages.progress.importSuccessReplace,
    });
  };

  if (status === "loading") {
    return (
      <div
        className="space-y-6"
        aria-busy="true"
        aria-label={messages.progress.loadingLabel}
      >
        <div className="h-32 rounded-xl border border-border bg-surface p-5 sm:p-6" />
        <div className="h-56 rounded-xl border border-border bg-surface p-5 sm:p-6" />
        <div className="h-28 rounded-xl border border-border bg-surface p-5 sm:p-6" />
        <div className="h-44 rounded-xl border border-border bg-surface p-5 sm:p-6" />
      </div>
    );
  }

  if (status === "error") {
    return (
      <section
        role="alert"
        className="rounded-xl border border-danger/30 bg-danger-soft p-6"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-danger"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <h2 className="text-base font-bold text-danger">
                {messages.controls.preferencesErrorTitle}
              </h2>
              <p className="text-sm text-ink-secondary">
                {messages.controls.preferencesErrorInline}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={retryLoad}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-border-strong bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:bg-elevated"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {messages.progress.retry}
          </button>
        </div>
      </section>
    );
  }

  const pendingSummary = pendingBackup ? summarizeBackup(pendingBackup) : null;

  return (
    <div className="space-y-8">
      <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <dl className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className={`rounded-lg px-3.5 py-3 ${
                  stat.accent
                    ? "bg-accent-soft/60"
                    : "bg-elevated/45"
                }`}
              >
                <dt className="text-[11px] font-medium text-ink-muted">
                  {stat.label}
                </dt>
                <dd
                  className={`tabular-nums mt-1 text-2xl font-bold ${
                    stat.accent ? "text-accent" : "text-ink"
                  }`}
                >
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4">
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary">
            <Sparkles className="h-4 w-4 text-accent" aria-hidden="true" />
            <span className="tabular-nums font-semibold text-ink">
              {dueCount}
            </span>{" "}
            {messages.progress.dueTodayBadge}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/${locale}/wrong-answers`}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-strong bg-canvas px-4 text-sm font-semibold text-ink transition-colors hover:bg-elevated"
            >
              {messages.wrongBank.openBankLink}
              {wrongCount > 0 ? (
                <span className="tabular-nums rounded bg-danger-soft px-1.5 py-0.5 text-xs font-semibold text-danger">
                  {wrongCount}
                </span>
              ) : null}
            </Link>
            <Link
              href={`/${locale}/review`}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
            >
              {messages.progress.openReview}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <ProgressGamificationPanel locale={locale} />

      <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <h2 className="text-lg font-bold tracking-tight text-ink">
              {messages.controls.accountLabel} &amp; {messages.controls.syncStatusLabel}
            </h2>
            <p className="text-sm text-ink-secondary">
              {auth.status === "authenticated" && auth.user
                ? auth.user.email ?? auth.user.id
                : messages.controls.accountGuest}
            </p>
            <div className="pt-1">
              <SyncStatusBadge
                locale={locale}
                status={sync.status}
                lastSyncedAt={sync.lastSyncedAt}
                onRetry={() => {
                  void retrySync();
                }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {auth.status === "authenticated" && auth.user ? (
              <button
                type="button"
                onClick={() => setLogoutOpen(true)}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border-strong bg-canvas px-4 text-sm font-semibold text-ink transition-colors hover:bg-elevated"
              >
                <LogOut className="h-4 w-4 text-ink-secondary" aria-hidden="true" />
                <span>{messages.controls.signOut}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setLoginOpen(true)}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border-strong bg-canvas px-4 text-sm font-semibold text-ink transition-colors hover:bg-elevated"
              >
                <LogIn className="h-4 w-4 text-ink-secondary" aria-hidden="true" />
                <span>{messages.controls.signIn}</span>
              </button>
            )}
          </div>
        </div>
      </section>

      <LandingLoginModal
        open={loginOpen}
        locale={locale}
        onClose={() => setLoginOpen(false)}
      />

      <LogoutConfirmDialog
        open={logoutOpen}
        locale={locale}
        onCancel={() => setLogoutOpen(false)}
        onConfirm={async (clearLocalData) => {
          await logout({ clearLocalData });
          setLogoutOpen(false);
        }}
      />

      <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
        <div className="space-y-1">
          <h2 className="text-lg font-bold tracking-tight text-ink">
            {messages.progress.backupTitle}
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary">
            {messages.progress.backupSubtitle}
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            {messages.progress.exportButton}
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border-strong bg-canvas px-4 text-sm font-semibold text-ink transition-colors hover:bg-elevated"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            {messages.progress.importButton}
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileSelected}
            className="sr-only"
            aria-label={messages.progress.importButton}
          />
        </div>

        <p className="mt-2.5 text-xs text-ink-muted">
          {messages.progress.importHelp}
        </p>

        {feedback ? (
          <div
            role={feedback.kind === "error" ? "alert" : "status"}
            className={`mt-4 flex items-start gap-2 rounded-lg border px-4 py-3 text-sm ${
              feedback.kind === "error"
                ? "border-danger/35 bg-danger-soft text-danger"
                : "border-success/35 bg-success-soft text-success"
            }`}
          >
            {feedback.kind === "error" ? (
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
            ) : (
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
            )}
            <span>{feedback.text}</span>
          </div>
        ) : null}

        {pendingBackup && pendingSummary ? (
          <div className="mt-5 rounded-lg border border-warning/35 bg-warning-soft/50 p-4 sm:p-5">
            <h3 className="text-sm font-bold text-ink">
              {messages.progress.confirmTitle}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
              {messages.progress.confirmBody}
            </p>

            <dl className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-3">
              <div className="rounded-lg bg-surface px-3 py-2">
                <dt className="text-ink-muted">
                  {messages.progress.confirmExportedAt}
                </dt>
                <dd className="tabular-nums mt-0.5 font-semibold text-ink">
                  {new Date(pendingSummary.exportedAt).toLocaleString(
                    locale === "en" ? "en-US" : "id-ID",
                  )}
                </dd>
              </div>
              <div className="rounded-lg bg-surface px-3 py-2">
                <dt className="text-ink-muted">
                  {messages.progress.confirmLearning}
                </dt>
                <dd className="tabular-nums mt-0.5 font-semibold text-ink">
                  {pendingSummary.learningCount}
                </dd>
              </div>
              <div className="rounded-lg bg-surface px-3 py-2">
                <dt className="text-ink-muted">
                  {messages.progress.confirmSrs}
                </dt>
                <dd className="tabular-nums mt-0.5 font-semibold text-ink">
                  {pendingSummary.srsCount}
                </dd>
              </div>
              <div className="rounded-lg bg-surface px-3 py-2">
                <dt className="text-ink-muted">
                  {messages.progress.confirmWrong}
                </dt>
                <dd className="tabular-nums mt-0.5 font-semibold text-ink">
                  {pendingSummary.wrongCount}
                </dd>
              </div>
              <div className="rounded-lg bg-surface px-3 py-2">
                <dt className="text-ink-muted">
                  {messages.progress.confirmExams}
                </dt>
                <dd className="tabular-nums mt-0.5 font-semibold text-ink">
                  {pendingSummary.examCount}
                </dd>
              </div>
              <div className="rounded-lg bg-surface px-3 py-2">
                <dt className="text-ink-muted">
                  {messages.progress.confirmBookmarks}
                </dt>
                <dd className="tabular-nums mt-0.5 font-semibold text-ink">
                  {pendingSummary.bookmarkCount}
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleConfirmImport("merge")}
                className="inline-flex min-h-11 items-center rounded-lg bg-accent px-4 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
              >
                {messages.progress.confirmMerge}
              </button>
              <button
                type="button"
                onClick={() => handleConfirmImport("replace")}
                className="inline-flex min-h-11 items-center rounded-lg bg-danger px-4 text-xs font-semibold text-danger-ink transition-opacity hover:opacity-90"
              >
                {messages.progress.confirmReplace}
              </button>
              <button
                type="button"
                onClick={() => setPendingBackup(null)}
                className="inline-flex min-h-11 items-center rounded-lg border border-border-strong bg-surface px-4 text-xs font-semibold text-ink transition-colors hover:bg-elevated"
              >
                {messages.progress.confirmCancel}
              </button>
            </div>
          </div>
        ) : null}
      </section>

      {orphanIds.length > 0 ? (
        <div
          role="note"
          className="flex items-start gap-2.5 rounded-lg border border-warning/35 bg-warning-soft/50 px-4 py-3 text-xs text-ink"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-warning"
            aria-hidden="true"
          />
          <div className="space-y-0.5">
            <p className="font-semibold text-warning">
              {messages.progress.orphanNoticeTitle} ({orphanIds.length})
            </p>
            <p className="leading-relaxed text-ink-secondary">
              {messages.progress.orphanNoticeBody}
            </p>
          </div>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-base font-bold text-ink">
              <Bookmark className="h-4 w-4 text-warning" aria-hidden="true" />
              {messages.progress.bookmarksTitle}
            </h2>
            {validBookmarks.length > 0 ? (
              <span className="tabular-nums text-xs text-ink-muted">
                {messages.progress.showingCountPrefix}{" "}
                {Math.min(visibleBookmarks, validBookmarks.length)}/
                {validBookmarks.length}
              </span>
            ) : null}
          </div>

          {validBookmarks.length === 0 ? (
            <p className="mt-3 rounded-lg bg-elevated/45 px-4 py-4 text-sm text-ink-secondary">
              {messages.progress.bookmarksEmpty}
            </p>
          ) : (
            <>
              <ul className="mt-4 divide-y divide-border/70">
                {validBookmarks.slice(0, visibleBookmarks).map((id) => {
                  const item = getStudyItemById(id)!;
                  const href = getStudyItemHref(id, locale)!;

                  return (
                    <li
                      key={id}
                      className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                    >
                      <Link
                        href={href}
                        className="flex min-w-0 flex-1 items-baseline gap-2.5 hover:text-accent"
                      >
                        <span className="jp-text text-lg font-medium text-ink">
                          {item.front}
                        </span>
                        <span className="truncate text-xs text-ink-secondary">
                          <BilingualCopy content={item.meaning} locale={locale} />
                        </span>
                      </Link>

                      <button
                        type="button"
                        onClick={() => toggleBookmark(id)}
                        aria-label={messages.progress.removeBookmark}
                        title={messages.progress.removeBookmark}
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-border bg-surface text-ink-muted transition-colors hover:border-danger/40 hover:text-danger"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </li>
                  );
                })}
              </ul>
              {validBookmarks.length > visibleBookmarks ? (
                <div className="mt-4 flex justify-center">
                  <button
                    type="button"
                    onClick={() =>
                      setVisibleBookmarks((prev) => prev + LIST_PAGE_SIZE)
                    }
                    className="inline-flex min-h-11 items-center rounded-lg border border-border-strong bg-canvas px-4 text-xs font-semibold text-ink hover:bg-elevated lg:min-h-10"
                  >
                    {messages.progress.showMore} (
                    {validBookmarks.length - visibleBookmarks})
                  </button>
                </div>
              ) : null}
            </>
          )}
        </section>

        <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-ink">
              {messages.progress.trackedTitle}
            </h2>
            {validLearningEntries.length > 0 ? (
              <span className="tabular-nums text-xs text-ink-muted">
                {messages.progress.showingCountPrefix}{" "}
                {Math.min(visibleTracked, validLearningEntries.length)}/
                {validLearningEntries.length}
              </span>
            ) : null}
          </div>

          {validLearningEntries.length === 0 ? (
            <p className="mt-3 rounded-lg bg-elevated/45 px-4 py-4 text-sm text-ink-secondary">
              {messages.progress.trackedEmpty}
            </p>
          ) : (
            <>
              <ul className="mt-4 divide-y divide-border/70">
                {validLearningEntries.slice(0, visibleTracked).map(([id, state]) => {
                  const item = getStudyItemById(id)!;
                  const href = getStudyItemHref(id, locale)!;
                  const isMastered = state === "mastered";

                  return (
                    <li
                      key={id}
                      className="flex flex-wrap items-center justify-between gap-2.5 py-2.5 first:pt-0 last:pb-0"
                    >
                      <Link
                        href={href}
                        className="flex min-h-11 min-w-0 flex-1 items-center gap-2.5 hover:text-accent lg:min-h-9"
                      >
                        <span className="jp-text text-lg font-medium text-ink">
                          {item.front}
                        </span>
                        <span className="truncate text-xs text-ink-secondary">
                          <BilingualCopy content={item.meaning} locale={locale} />
                        </span>
                      </Link>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setLearningStatus(
                              id,
                              isMastered ? "learning" : "mastered",
                            )
                          }
                          title={
                            isMastered
                              ? messages.progress.toggleToLearning
                              : messages.progress.toggleToMastered
                          }
                          className={`inline-flex min-h-11 items-center rounded-full border px-3 py-0.5 text-[11px] font-semibold transition-colors lg:min-h-9 ${
                            isMastered
                              ? "border-success/35 bg-success-soft text-success hover:border-accent hover:text-accent"
                              : "border-accent/35 bg-accent-soft text-accent hover:border-success hover:text-success"
                          }`}
                        >
                          {isMastered
                            ? messages.learning.statusMastered
                            : messages.learning.statusLearning}
                        </button>
                        <button
                          type="button"
                          onClick={() => setLearningStatus(id, "new")}
                          aria-label={`${messages.progress.resetItemStatus}: ${item.front}`}
                          title={messages.progress.resetItemStatus}
                          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-border bg-surface text-ink-muted transition-colors hover:border-danger/40 hover:text-danger lg:min-h-9 lg:min-w-9"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
              {validLearningEntries.length > visibleTracked ? (
                <div className="mt-4 flex justify-center">
                  <button
                    type="button"
                    onClick={() =>
                      setVisibleTracked((prev) => prev + LIST_PAGE_SIZE)
                    }
                    className="inline-flex min-h-11 items-center rounded-lg border border-border-strong bg-canvas px-4 text-xs font-semibold text-ink hover:bg-elevated lg:min-h-10"
                  >
                    {messages.progress.showMore} (
                    {validLearningEntries.length - visibleTracked})
                  </button>
                </div>
              ) : null}
            </>
          )}
        </section>
      </div>

      <ExamAttemptHistory locale={locale} />
    </div>
  );
}
