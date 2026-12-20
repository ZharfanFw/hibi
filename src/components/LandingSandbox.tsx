"use client";

import Link from "next/link";
import { useEffect, useReducer, useState } from "react";
import {
  CheckCircle2,
  Eye,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import type { Locale } from "@/lib/i18n";
import {
  GLYPH_HALF,
  GLYPH_VIEWBOX_SIZE,
  parseKanjiVgSvg,
  type ParsedKanjiVg,
} from "@/lib/kanjivg";
import { getMessages } from "@/lib/messages";
import {
  createStrokePlaybackState,
  getStrokeDurationMs,
  getStrokeHoldMs,
  strokePlaybackReducer,
} from "@/lib/stroke-order";

interface SampleSegment {
  surface: string;
  reading?: string;
  romaji: string;
}

const SANDBOX_SENTENCE: readonly SampleSegment[] = [
  { surface: "毎日", reading: "まいにち", romaji: "mainichi" },
  { surface: "、", romaji: "," },
  { surface: "日本語", reading: "にほんご", romaji: "nihongo" },
  { surface: "を", romaji: "o" },
  { surface: "勉強", reading: "べんきょう", romaji: "benkyō" },
  { surface: "します。", romaji: "shimasu." },
];

const SANDBOX_ROMAJI = SANDBOX_SENTENCE.map((seg) => seg.romaji)
  .join(" ")
  .replace(/\s+([,.])/g, "$1")
  .replace(/^./, (c) => c.toUpperCase());

const SANDBOX_KANA_SVG_PATH = "/kanjivg/03042.svg"; // あ

const SAMPLE_CARD = {
  kanji: "食べる",
  reading: "たべる",
  romaji: "taberu",
  meaning: {
    id: "makan",
    en: "to eat",
  },
  exampleJp: "毎朝、パンを食べます。",
  exampleReading: "まいあさ、パンをたべます。",
} as const;

type DemoLoadStatus = "loading" | "ready" | "empty" | "error";
type RatingTone = "danger" | "warning" | "success" | "accent";

function FuriganaRomajiDemo({ locale }: { locale: Locale }) {
  const t = getMessages(locale).landing;
  const [showFurigana, setShowFurigana] = useState(true);
  const [showRomaji, setShowRomaji] = useState(true);

  return (
    <article className="flex h-full flex-col justify-between rounded-2xl border border-border bg-surface p-5 sm:p-6">
      <div className="space-y-4">
        <div className="space-y-1">
          <h3 className="text-base font-semibold tracking-tight text-ink">
            {t.demo1Title}
          </h3>
          <p className="text-sm leading-relaxed text-ink-secondary">
            {t.demo1Desc}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowFurigana((prev) => !prev)}
            aria-pressed={showFurigana}
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
              showFurigana
                ? "border-accent bg-accent-soft text-accent"
                : "border-border bg-canvas text-ink-secondary hover:bg-elevated hover:text-ink"
            }`}
          >
            <span className="jp-text text-sm leading-none" aria-hidden="true">
              ふ
            </span>
            <span>{t.demo1FuriganaLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowRomaji((prev) => !prev)}
            aria-pressed={showRomaji}
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
              showRomaji
                ? "border-accent bg-accent-soft text-accent"
                : "border-border bg-canvas text-ink-secondary hover:bg-elevated hover:text-ink"
            }`}
          >
            <span className="font-semibold leading-none" aria-hidden="true">
              Aa
            </span>
            <span>{t.demo1RomajiLabel}</span>
          </button>
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-border bg-canvas p-4">
        <p className="jp-text text-xl font-medium tracking-wide text-ink sm:text-2xl">
          {SANDBOX_SENTENCE.map((segment, index) =>
            segment.reading ? (
              <ruby key={`${segment.surface}-${index}`}>
                {segment.surface}
                {showFurigana ? <rt>{segment.reading}</rt> : null}
              </ruby>
            ) : (
              <span key={`${segment.surface}-${index}`}>{segment.surface}</span>
            ),
          )}
        </p>

        {showRomaji ? (
          <p className="mt-2 text-xs text-ink-secondary">{SANDBOX_ROMAJI}</p>
        ) : null}

        <p className="mt-3 border-t border-border pt-2.5 text-sm font-medium text-ink">
          {t.demo1Meaning}
        </p>
      </div>
    </article>
  );
}

function StrokeOrderDemo({ locale }: { locale: Locale }) {
  const messages = getMessages(locale);
  const t = messages.landing;
  const [loadStatus, setLoadStatus] = useState<DemoLoadStatus>("loading");
  const [parsed, setParsed] = useState<ParsedKanjiVg | null>(null);
  const [retryToken, setRetryToken] = useState(0);
  const [drawKey, setDrawKey] = useState(0);

  const [state, dispatch] = useReducer(strokePlaybackReducer, 0, (total) =>
    createStrokePlaybackState(total, false),
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      dispatch({ type: "setReducedMotion", reducedMotion: media.matches });
    };
    syncMotion();
    media.addEventListener("change", syncMotion);
    return () => media.removeEventListener("change", syncMotion);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    async function loadSvg() {
      setLoadStatus("loading");
      try {
        const response = await fetch(SANDBOX_KANA_SVG_PATH, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const rawSvg = await response.text();
        const result = parseKanjiVgSvg(rawSvg);
        if (!result.ok) {
          throw new Error(result.error);
        }
        if (cancelled) return;
        if (result.data.strokes.length === 0) {
          setParsed(null);
          setLoadStatus("empty");
          return;
        }
        setParsed(result.data);
        dispatch({
          type: "setTotalStrokes",
          totalStrokes: result.data.strokes.length,
        });
        setLoadStatus("ready");
      } catch (err) {
        if (cancelled || (err instanceof DOMException && err.name === "AbortError")) {
          return;
        }
        setParsed(null);
        setLoadStatus("error");
      }
    }

    loadSvg();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [retryToken]);

  useEffect(() => {
    if (loadStatus !== "ready" || state.status !== "playing" || !parsed) return;
    const current = parsed.strokes[state.activeStroke - 1];
    const pathEstimate = current ? current.d.length : 120;
    const durationMs = getStrokeDurationMs(
      pathEstimate,
      state.speed,
      state.reducedMotion,
    );
    const holdMs = getStrokeHoldMs(state.speed, state.reducedMotion);
    const timeoutId = window.setTimeout(() => {
      dispatch({ type: "tick" });
      setDrawKey((prev) => prev + 1);
    }, durationMs + holdMs);
    return () => window.clearTimeout(timeoutId);
  }, [
    loadStatus,
    parsed,
    state.activeStroke,
    state.reducedMotion,
    state.speed,
    state.status,
  ]);

  const isPlaying = state.status === "playing";
  const isCompleted = state.status === "completed";
  const isIdle = state.status === "idle";
  const progressText = isIdle
    ? `0 / ${state.totalStrokes}`
    : `${state.activeStroke} / ${state.totalStrokes}`;

  function handlePlayToggle() {
    if (isPlaying) {
      dispatch({ type: "pause" });
      return;
    }
    dispatch({ type: "play" });
    setDrawKey((prev) => prev + 1);
  }

  function handleReset() {
    dispatch({ type: "reset" });
    setDrawKey((prev) => prev + 1);
  }

  return (
    <article className="flex h-full flex-col justify-between rounded-2xl border border-border bg-surface p-5 sm:p-6">
      <div className="space-y-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-semibold tracking-tight text-ink">
            {t.demo2Title}
          </h3>
          <span className="tabular-nums shrink-0 rounded-md border border-border bg-canvas px-2 py-0.5 text-xs font-semibold text-ink-secondary">
            {progressText}
          </span>
        </div>
        <p className="text-sm leading-relaxed text-ink-secondary">
          {t.demo2Desc}
        </p>
      </div>

      <div className="mt-4 flex flex-col items-center gap-3">
        {loadStatus === "loading" ? (
          <div
            className="flex aspect-square w-36 items-center justify-center rounded-xl border border-border-strong bg-canvas"
            aria-busy="true"
            aria-label={messages.kana.viewerLoading}
          >
            <span className="text-xs text-ink-muted">
              {messages.kana.viewerLoading}
            </span>
          </div>
        ) : null}

        {loadStatus === "empty" ? (
          <div className="flex aspect-square w-36 items-center justify-center rounded-xl border border-dashed border-border-strong bg-canvas p-3 text-center">
            <span className="text-xs text-ink-muted">
              {messages.kana.viewerEmpty}
            </span>
          </div>
        ) : null}

        {loadStatus === "error" ? (
          <div
            role="alert"
            className="flex w-full flex-col items-center gap-2 rounded-xl border border-danger/30 bg-danger-soft p-4 text-center"
          >
            <p className="text-xs font-semibold text-danger">
              {messages.kana.viewerErrorTitle}
            </p>
            <button
              type="button"
              onClick={() => setRetryToken((prev) => prev + 1)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3 text-xs font-semibold text-ink hover:bg-elevated"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {messages.kana.viewerRetry}
            </button>
          </div>
        ) : null}

        {loadStatus === "ready" && parsed ? (
          <div className="relative aspect-square w-36 overflow-hidden rounded-xl border border-border-strong bg-canvas">
            <svg
              viewBox={`0 0 ${GLYPH_VIEWBOX_SIZE} ${GLYPH_VIEWBOX_SIZE}`}
              role="img"
              aria-label={`${t.demo2CharLabel} (${state.totalStrokes} ${messages.kana.strokesLabel})`}
              className="h-full w-full"
            >
              <g
                stroke="var(--border-subtle)"
                strokeWidth={0.75}
                strokeDasharray="3 3"
                aria-hidden="true"
              >
                <line
                  x1={GLYPH_HALF}
                  y1="0"
                  x2={GLYPH_HALF}
                  y2={GLYPH_VIEWBOX_SIZE}
                />
                <line
                  x1="0"
                  y1={GLYPH_HALF}
                  x2={GLYPH_VIEWBOX_SIZE}
                  y2={GLYPH_HALF}
                />
              </g>

              {parsed.strokes.map((stroke) => (
                <path
                  key={`guide-${stroke.id}`}
                  d={stroke.d}
                  fill="none"
                  stroke="var(--border-strong)"
                  strokeWidth={3.6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={isIdle ? 0.55 : 0.28}
                />
              ))}

              {parsed.strokes.map((stroke) => {
                if (isIdle) {
                  return (
                    <path
                      key={`idle-${stroke.id}`}
                      d={stroke.d}
                      fill="none"
                      stroke="var(--text-secondary)"
                      strokeWidth={3.2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  );
                }

                const isDone = isCompleted || stroke.number < state.activeStroke;
                const isActive = !isCompleted && stroke.number === state.activeStroke;
                if (!isDone && !isActive) return null;

                const animateActive = isActive && !state.reducedMotion;
                const durationMs = getStrokeDurationMs(
                  stroke.d.length,
                  state.speed,
                  state.reducedMotion,
                );

                return (
                  <path
                    key={
                      animateActive
                        ? `draw-${stroke.id}-${drawKey}`
                        : `done-${stroke.id}`
                    }
                    d={stroke.d}
                    pathLength={animateActive ? 1 : undefined}
                    fill="none"
                    stroke={isActive ? "var(--stamp)" : "var(--text-primary)"}
                    strokeWidth={isActive ? 4.2 : 3.6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={animateActive ? "hibi-stroke-animate" : undefined}
                    style={
                      animateActive
                        ? { animationDuration: `${durationMs}ms` }
                        : undefined
                    }
                  />
                );
              })}

              {parsed.strokes.map((stroke) => (
                <text
                  key={`num-${stroke.id}`}
                  x={stroke.labelX}
                  y={stroke.labelY}
                  fontSize={8}
                  fontWeight={600}
                  fill={
                    !isIdle && !isCompleted && stroke.number === state.activeStroke
                      ? "var(--stamp)"
                      : "var(--text-secondary)"
                  }
                  style={{
                    paintOrder: "stroke",
                    stroke: "var(--bg-canvas)",
                    strokeWidth: 2.2,
                    strokeLinejoin: "round",
                  }}
                >
                  {stroke.number}
                </text>
              ))}
            </svg>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={handlePlayToggle}
            disabled={loadStatus !== "ready"}
            className="inline-flex min-h-11 min-w-28 items-center justify-center gap-1.5 rounded-lg bg-accent px-4 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-hover disabled:opacity-50"
          >
            {isPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{messages.kana.pause}</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isCompleted ? messages.kana.replay : messages.kana.play}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleReset}
            disabled={loadStatus !== "ready" || isIdle}
            aria-label={messages.kana.reset}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-border bg-canvas text-ink-secondary transition-colors hover:bg-elevated hover:text-ink disabled:opacity-45"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="text-center text-xs text-ink-muted">
          {t.demo2AttributionPrefix}{" "}
          <Link
            href={`/${locale}/licenses`}
            className="font-medium text-accent underline underline-offset-2 hover:text-accent-hover"
          >
            {t.demo2AttributionLink}
          </Link>
        </p>

        {state.reducedMotion ? (
          <p className="text-center text-xs text-warning">
            {messages.kana.reducedMotionNotice}
          </p>
        ) : null}
      </div>
    </article>
  );
}

function FlashcardDemo({ locale }: { locale: Locale }) {
  const messages = getMessages(locale);
  const t = messages.landing;
  const r = messages.review;
  const [revealed, setRevealed] = useState(false);
  const [ratedInterval, setRatedInterval] = useState<string | null>(null);

  const ratingOptions: ReadonlyArray<{
    key: string;
    label: string;
    interval: string;
    tone: RatingTone;
  }> = [
    {
      key: "again",
      label: r.ratingAgain,
      interval: t.demo3IntervalAgain,
      tone: "danger",
    },
    {
      key: "hard",
      label: r.ratingHard,
      interval: t.demo3IntervalHard,
      tone: "warning",
    },
    {
      key: "good",
      label: r.ratingGood,
      interval: t.demo3IntervalGood,
      tone: "accent",
    },
    {
      key: "easy",
      label: r.ratingEasy,
      interval: t.demo3IntervalEasy,
      tone: "success",
    },
  ];

  function getToneClasses(tone: RatingTone) {
    if (tone === "danger") {
      return "border-danger/35 bg-danger-soft text-danger hover:border-danger";
    }
    if (tone === "warning") {
      return "border-warning/35 bg-warning-soft text-warning hover:border-warning";
    }
    if (tone === "success") {
      return "border-success/35 bg-success-soft text-success hover:border-success";
    }
    return "border-accent/35 bg-accent-soft text-accent hover:border-accent";
  }

  function handleReset() {
    setRatedInterval(null);
    setRevealed(false);
  }

  return (
    <article className="flex h-full flex-col justify-between rounded-2xl border border-border bg-surface p-5 sm:p-6">
      <div className="space-y-1">
        <h3 className="text-base font-semibold tracking-tight text-ink">
          {t.demo3Title}
        </h3>
        <p className="text-sm leading-relaxed text-ink-secondary">
          {t.demo3Desc}
        </p>
      </div>

      <div className="mt-4 flex flex-1 flex-col justify-between rounded-xl border border-border bg-canvas p-4">
        <div className="space-y-2 text-center">
          <p className="jp-text text-3xl font-bold tracking-wide text-ink">
            {SAMPLE_CARD.kanji}
          </p>

          {!revealed ? (
            <p className="text-xs text-ink-muted">{t.demo3FrontHint}</p>
          ) : (
            <div className="space-y-2 border-t border-border pt-3">
              <p className="jp-text text-base font-medium text-accent">
                {SAMPLE_CARD.reading}{" "}
                <span className="font-sans text-xs text-ink-muted">
                  ({SAMPLE_CARD.romaji})
                </span>
              </p>
              <p className="text-lg font-bold text-ink">
                {SAMPLE_CARD.meaning[locale]}
              </p>
              <p className="jp-text text-xs text-ink-secondary">
                {SAMPLE_CARD.exampleJp}
              </p>
              <p className="text-xs text-ink-muted">{t.demo3ExampleMeaning}</p>
            </div>
          )}
        </div>

        <div className="mt-4">
          {ratedInterval ? (
            <div className="space-y-2.5 text-center">
              <p className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-success">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {t.demo3RatedPrefix}{" "}
                  <strong className="font-semibold text-ink">
                    {ratedInterval}
                  </strong>{" "}
                  {t.demo3RatedSuffix}
                </span>
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3 text-xs font-semibold text-ink transition-colors hover:bg-elevated"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                {t.demo3ResetCta}
              </button>
            </div>
          ) : !revealed ? (
            <button
              type="button"
              onClick={() => setRevealed(true)}
              className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg bg-accent px-4 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              {t.demo3RevealCta}
            </button>
          ) : (
            <div className="space-y-2">
              <p className="text-center text-xs font-medium text-ink-muted">
                {t.demo3RatePrompt}
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {ratingOptions.map((option) => (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => setRatedInterval(option.interval)}
                    className={`inline-flex min-h-11 flex-col items-center justify-center rounded-lg border px-2 py-1 text-xs font-semibold transition-colors ${getToneClasses(
                      option.tone,
                    )}`}
                  >
                    <span>{option.label}</span>
                    <span className="tabular-nums text-[11px] font-medium opacity-85">
                      {option.interval}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export function LandingSandbox({ locale }: { locale: Locale }) {
  const t = getMessages(locale).landing;

  return (
    <section id="sandbox" className="scroll-mt-24 space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold tracking-wider text-accent uppercase">
            {t.sandboxEyebrow}
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {t.sandboxTitle}
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary sm:text-base">
            {t.sandboxSubtitle}
          </p>
        </div>
        <span className="inline-flex w-fit shrink-0 items-center rounded-full border border-border-strong bg-surface px-3 py-1 text-xs font-medium text-ink-secondary">
          {t.sandboxBadge}
        </span>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        <FuriganaRomajiDemo locale={locale} />
        <StrokeOrderDemo locale={locale} />
        <div className="md:col-span-2 lg:col-span-1">
          <FlashcardDemo locale={locale} />
        </div>
      </div>
    </section>
  );
}
