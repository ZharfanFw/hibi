"use client";

import Link from "next/link";
import { useEffect, useReducer, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Hash,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import type { StrokeOrderRef } from "@/lib/content/schema";
import {
  GLYPH_HALF,
  GLYPH_VIEWBOX_SIZE,
  YOON_GUIDE_SPLIT_X,
  YOON_VIEWBOX_WIDTH,
  composeKanjiVg,
  parseKanjiVgSvg,
  type ParsedKanjiVg,
} from "@/lib/kanjivg";
import {
  STROKE_SPEEDS,
  createStrokePlaybackState,
  getStrokeDurationMs,
  getStrokeHoldMs,
  strokePlaybackReducer,
} from "@/lib/stroke-order";
import type { Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";

const parsedSvgCache = new Map<string, ParsedKanjiVg>();

type LoadStatus = "loading" | "ready" | "empty" | "error";

interface StrokeOrderViewerProps {
  char: string;
  strokeOrderRefs: readonly StrokeOrderRef[];
  locale: Locale;
}

export function StrokeOrderViewer({
  char,
  strokeOrderRefs,
  locale,
}: StrokeOrderViewerProps) {
  const messages = getMessages(locale);
  const [loadStatus, setLoadStatus] = useState<LoadStatus>(
    strokeOrderRefs.length === 0 ? "empty" : "loading",
  );
  const [parsed, setParsed] = useState<ParsedKanjiVg | null>(null);
  const [retryToken, setRetryToken] = useState(0);
  const [drawKey, setDrawKey] = useState(0);

  const [state, dispatch] = useReducer(
    strokePlaybackReducer,
    0,
    (initialTotal) => createStrokePlaybackState(initialTotal, false),
  );

  const refsKey = strokeOrderRefs.map((ref) => ref.svgPath).join("|");

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      dispatch({ type: "setReducedMotion", reducedMotion: media.matches });
    };
    syncMotion();
    media.addEventListener("change", syncMotion);
    return () => media.removeEventListener("change", syncMotion);
  }, []);

  const svgPaths = refsKey ? refsKey.split("|") : [];

  useEffect(() => {
    const paths = refsKey ? refsKey.split("|") : [];
    if (paths.length === 0) {
      setLoadStatus("empty");
      setParsed(null);
      return;
    }

    const controller = new AbortController();
    let cancelled = false;

    async function loadSvgs() {
      setLoadStatus("loading");
      try {
        const glyphs = await Promise.all(
          paths.map(async (svgPath) => {
            const cached = parsedSvgCache.get(svgPath);
            if (cached) return cached;

            const response = await fetch(svgPath, {
              signal: controller.signal,
            });
            if (!response.ok) {
              throw new Error(`HTTP ${response.status} for ${svgPath}`);
            }
            const rawSvg = await response.text();
            const result = parseKanjiVgSvg(rawSvg);
            if (!result.ok) {
              throw new Error(result.error);
            }
            parsedSvgCache.set(svgPath, result.data);
            return result.data;
          }),
        );

        if (cancelled) return;
        const composed = composeKanjiVg(glyphs, {
          layout: paths.length === 2 ? "yoon" : "sequence",
        });
        setParsed(composed);
        dispatch({
          type: "setTotalStrokes",
          totalStrokes: composed.strokes.length,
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

    loadSvgs();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [refsKey, retryToken]);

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
  }, [loadStatus, parsed, state.activeStroke, state.reducedMotion, state.speed, state.status]);

  useEffect(() => {
    if (loadStatus !== "ready") return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        dispatch({ type: "stepForward" });
        setDrawKey((prev) => prev + 1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        dispatch({ type: "stepBackward" });
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [loadStatus]);

  const isWide = svgPaths.length > 1;
  const wideBoxStyle = {
    aspectRatio: `${isWide ? YOON_VIEWBOX_WIDTH : GLYPH_VIEWBOX_SIZE} / ${GLYPH_VIEWBOX_SIZE}`,
  };
  const isPlaying = state.status === "playing";
  const isCompleted = state.status === "completed";
  const isIdle = state.status === "idle";
  const progressDisplay =
    state.status === "idle"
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

  function handleStepForward() {
    dispatch({ type: "stepForward" });
    setDrawKey((prev) => prev + 1);
  }

  function handleStepBackward() {
    dispatch({ type: "stepBackward" });
  }

  function handleReset() {
    dispatch({ type: "reset" });
    setDrawKey((prev) => prev + 1);
  }

  return (
    <section className="flex flex-col rounded-2xl border border-border bg-surface p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold tracking-tight text-ink">
          {messages.kana.viewerTitle}
        </h2>
        <span className="tabular-nums rounded-md border border-border bg-elevated px-2.5 py-1 text-xs font-semibold text-ink-secondary">
          {messages.kana.viewerStrokeProgress} {progressDisplay}
        </span>
      </div>

      {loadStatus === "loading" ? (
        <div
          className={`relative mx-auto flex w-full items-center justify-center rounded-xl border border-border-strong bg-canvas ${
            isWide ? "max-w-[32rem]" : "max-w-80"
          }`}
          style={wideBoxStyle}
          aria-busy="true"
          aria-label={messages.kana.viewerLoading}
        >
          <div
            className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-border"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-y-0 left-1/2 border-l border-dashed border-border"
            aria-hidden="true"
          />
          <p className="relative rounded-md bg-canvas/90 px-3 py-1 text-xs font-medium text-ink-muted">
            {messages.kana.viewerLoading}
          </p>
        </div>
      ) : null}

      {loadStatus === "empty" ? (
        <div
          className={`mx-auto flex w-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border-strong bg-canvas p-6 text-center ${
            isWide ? "max-w-[32rem]" : "max-w-80"
          }`}
          style={wideBoxStyle}
        >
          <p className="text-sm text-ink-secondary">{messages.kana.viewerEmpty}</p>
          <Link
            href={`/${locale}/kana`}
            className="inline-flex min-h-11 items-center rounded-lg border border-border bg-surface px-4 text-xs font-semibold text-ink hover:bg-elevated"
          >
            {messages.kana.backToChart}
          </Link>
        </div>
      ) : null}

      {loadStatus === "error" ? (
        <div
          role="alert"
          className="flex min-h-60 w-full flex-col items-center justify-center gap-3 rounded-xl border border-danger/30 bg-danger-soft p-6 text-center"
        >
          <p className="text-sm font-semibold text-danger">
            {messages.kana.viewerErrorTitle}
          </p>
          <p className="max-w-sm text-xs leading-relaxed text-ink-secondary">
            {messages.kana.viewerErrorBody}
          </p>
          <button
            type="button"
            onClick={() => setRetryToken((prev) => prev + 1)}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-4 text-xs font-semibold text-ink hover:bg-elevated"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            {messages.kana.viewerRetry}
          </button>
        </div>
      ) : null}

      {loadStatus === "ready" && parsed ? (
        <>
          <div
            className={`relative mx-auto w-full overflow-hidden rounded-xl border border-border-strong bg-canvas ${
              isWide ? "max-w-[32rem]" : "max-w-80"
            }`}
            style={wideBoxStyle}
          >
            <svg
              viewBox={parsed.viewBox}
              role="img"
              aria-label={`${messages.kana.viewerTitle} ${char} (${state.totalStrokes} ${messages.kana.strokesLabel})`}
              className="h-full w-full"
            >
              {/* Practice grid (genkōyōshi) guides */}
              <g
                stroke="var(--border-subtle)"
                strokeWidth={0.75}
                strokeDasharray="3 3"
                aria-hidden="true"
              >
                {isWide ? (
                  <>
                    <line x1={YOON_GUIDE_SPLIT_X} y1="0" x2={YOON_GUIDE_SPLIT_X} y2={GLYPH_VIEWBOX_SIZE} />
                    <line x1="0" y1={GLYPH_HALF} x2={YOON_VIEWBOX_WIDTH} y2={GLYPH_HALF} />
                  </>
                ) : (
                  <>
                    <line x1={GLYPH_HALF} y1="0" x2={GLYPH_HALF} y2={GLYPH_VIEWBOX_SIZE} />
                    <line x1="0" y1={GLYPH_HALF} x2={GLYPH_VIEWBOX_SIZE} y2={GLYPH_HALF} />
                  </>
                )}
              </g>

              {/* Base faint guide strokes */}
              {parsed.strokes.map((stroke) => (
                <g key={`guide-${stroke.id}`} transform={stroke.transform}>
                  <path
                    d={stroke.d}
                    fill="none"
                    stroke="var(--border-strong)"
                    strokeWidth={3.6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity={isIdle ? 0.55 : 0.28}
                  />
                </g>
              ))}

              {/* Active and completed strokes */}
              {parsed.strokes.map((stroke) => {
                if (isIdle) {
                  return (
                    <g key={`idle-${stroke.id}`} transform={stroke.transform}>
                      <path
                        d={stroke.d}
                        fill="none"
                        stroke="var(--text-secondary)"
                        strokeWidth={3.2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </g>
                  );
                }

                const isDone =
                  isCompleted || stroke.number < state.activeStroke;
                const isActive =
                  !isCompleted && stroke.number === state.activeStroke;

                if (!isDone && !isActive) return null;

                const animateActive = isActive && !state.reducedMotion;
                const durationMs = getStrokeDurationMs(
                  stroke.d.length,
                  state.speed,
                  state.reducedMotion,
                );

                return (
                  <g
                    key={
                      animateActive
                        ? `draw-${stroke.id}-${drawKey}`
                        : `done-${stroke.id}`
                    }
                    transform={stroke.transform}
                  >
                    <path
                      d={stroke.d}
                      pathLength={animateActive ? 1 : undefined}
                      fill="none"
                      stroke={isActive ? "var(--stamp)" : "var(--text-primary)"}
                      strokeWidth={isActive ? 4 : 3.6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className={animateActive ? "hibi-stroke-animate" : undefined}
                      style={
                        animateActive
                          ? { animationDuration: `${durationMs}ms` }
                          : undefined
                      }
                    />
                  </g>
                );
              })}

              {/* Optional stroke order numbers */}
              {state.showNumbers
                ? parsed.strokes.map((stroke) => {
                    const isActive =
                      !isIdle &&
                      !isCompleted &&
                      stroke.number === state.activeStroke;
                    return (
                      <g key={`num-${stroke.id}`} transform={stroke.transform}>
                        <text
                          x={stroke.labelX}
                          y={stroke.labelY}
                          fontSize={8}
                          fontWeight={isActive ? 700 : 600}
                          fill={
                            isActive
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
                      </g>
                    );
                  })
                : null}
            </svg>
          </div>

          <p
            className="mt-3 text-center text-xs text-ink-secondary"
            aria-live={isPlaying ? "off" : "polite"}
          >
            {isIdle
              ? messages.kana.viewerIdleHint
              : isCompleted
                ? messages.kana.viewerCompletedHint
                : `${messages.kana.viewerStrokeProgress} ${state.activeStroke} / ${state.totalStrokes}`}
          </p>

          {/* Controls */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={handleStepBackward}
              disabled={state.activeStroke <= 0}
              aria-label={messages.kana.prevStroke}
              title={messages.kana.prevStroke}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-border bg-canvas text-ink transition-colors hover:bg-elevated active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handlePlayToggle}
              className="inline-flex min-h-11 min-w-28 items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover active:scale-[0.98]"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-4 w-4" aria-hidden="true" />
                  <span>{messages.kana.pause}</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {isCompleted ? messages.kana.replay : messages.kana.play}
                  </span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleStepForward}
              disabled={state.activeStroke >= state.totalStrokes}
              aria-label={messages.kana.nextStroke}
              title={messages.kana.nextStroke}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-border bg-canvas text-ink transition-colors hover:bg-elevated active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleReset}
              disabled={isIdle}
              aria-label={messages.kana.reset}
              title={messages.kana.reset}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-border bg-canvas text-ink-secondary transition-colors hover:bg-elevated hover:text-ink active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-3 border-t border-border pt-3">
            <div
              className="inline-flex items-center gap-1 rounded-lg border border-border bg-canvas p-1"
              role="group"
              aria-label={messages.kana.speedLabel}
            >
              {STROKE_SPEEDS.map((speed) => {
                const active = state.speed === speed;
                return (
                  <button
                    key={speed}
                    type="button"
                    aria-pressed={active}
                    onClick={() => dispatch({ type: "setSpeed", speed })}
                    className={`tabular-nums inline-flex min-h-11 min-w-11 items-center justify-center rounded-md px-2 text-xs font-semibold transition-colors ${
                      active
                        ? "bg-accent-soft text-accent"
                        : "text-ink-secondary hover:bg-elevated hover:text-ink"
                    }`}
                  >
                    {speed}x
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              aria-pressed={state.showNumbers}
              aria-label={
                state.showNumbers
                  ? messages.kana.numbersOn
                  : messages.kana.numbersOff
              }
              onClick={() => dispatch({ type: "toggleNumbers" })}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                state.showNumbers
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-border bg-canvas text-ink-secondary hover:bg-elevated hover:text-ink"
              }`}
            >
              <Hash className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{messages.kana.numbersToggle}</span>
            </button>
          </div>

          <div className="mt-3 space-y-1 text-center text-xs text-ink-muted">
            <p>{messages.kana.keyboardHint}</p>
            {state.reducedMotion ? (
              <p className="text-warning">{messages.kana.reducedMotionNotice}</p>
            ) : null}
          </div>
        </>
      ) : null}

      <p className="mt-5 border-t border-border pt-3 text-xs leading-relaxed text-ink-muted">
        {messages.kana.attributionPrefix}{" "}
        <Link
          href={`/${locale}/licenses`}
          className="font-medium text-accent underline underline-offset-2 hover:text-accent-hover"
        >
          {messages.kana.attributionLinkText}
        </Link>{" "}
        {messages.kana.attributionSuffix}
      </p>
    </section>
  );
}
