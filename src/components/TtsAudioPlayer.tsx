"use client";

import { useCallback, useEffect, useState } from "react";
import { Play, Square, Volume2, VolumeX } from "lucide-react";
import type { TtsScript } from "@/lib/content/schema";
import type { Locale } from "@/lib/i18n";

interface TtsAudioPlayerProps {
  ttsScript: TtsScript;
  locale: Locale;
  label?: string;
}

type TtsState = "idle" | "playing" | "unsupported" | "error";

export function TtsAudioPlayer({
  ttsScript,
  locale,
  label,
}: TtsAudioPlayerProps) {
  const [state, setState] = useState<TtsState>("idle");
  const isId = locale === "id";

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setState("unsupported");
      return;
    }
    setState("idle");
    return () => {
      window.speechSynthesis.cancel();
    };
  }, [ttsScript.text]);

  const handleTogglePlay = useCallback(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setState("unsupported");
      return;
    }

    const synth = window.speechSynthesis;
    if (state === "playing") {
      synth.cancel();
      setState("idle");
      return;
    }

    try {
      synth.cancel();
      const utterance = new SpeechSynthesisUtterance(ttsScript.text);
      utterance.lang = "ja-JP";
      utterance.rate = ttsScript.rate ?? 0.92;

      const voices = synth.getVoices();
      const jpVoice = voices.find((v) =>
        v.lang.toLowerCase().startsWith("ja"),
      );
      if (jpVoice) {
        utterance.voice = jpVoice;
      }

      utterance.onend = () => setState("idle");
      utterance.onerror = () => setState("error");
      setState("playing");
      synth.speak(utterance);
    } catch {
      setState("error");
    }
  }, [state, ttsScript.rate, ttsScript.text]);

  const displayLabel =
    label ?? (isId ? "Audio Simulasi (TTS Jepang)" : "Simulated Audio (Japanese TTS)");

  if (state === "unsupported") {
    return (
      <div className="rounded-lg border border-border bg-elevated/60 p-4">
        <div className="flex items-start gap-3">
          <span
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface text-ink-muted"
            aria-hidden="true"
          >
            <VolumeX className="h-4 w-4" />
          </span>
          <div className="min-w-0 space-y-1">
            <p className="text-xs font-medium text-ink-muted">{displayLabel}</p>
            <p className="text-sm font-medium text-ink">
              {isId
                ? "Browser tidak mendukung pemutaran suara TTS."
                : "Your browser does not support speech synthesis playback."}
            </p>
            <p className="text-xs leading-relaxed text-ink-secondary">
              {isId
                ? "Gunakan mode latihan untuk membaca transkrip dialog, atau buka di Chrome/Safari terbaru."
                : "Switch to practice mode to read the dialogue transcript, or try a recent version of Chrome or Safari."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border bg-elevated/50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-medium text-ink-secondary">
          <Volume2 className="h-4 w-4 text-accent" aria-hidden="true" />
          <span>{displayLabel}</span>
        </div>
        <button
          type="button"
          onClick={handleTogglePlay}
          aria-pressed={state === "playing"}
          className={`inline-flex min-h-11 items-center gap-2 rounded-lg border px-4 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
            state === "playing"
              ? "border-accent bg-accent text-accent-ink hover:bg-accent-hover"
              : "border-accent/40 bg-accent-soft text-accent hover:bg-accent hover:text-accent-ink"
          }`}
        >
          {state === "playing" ? (
            <>
              <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              {isId ? "Hentikan Audio" : "Stop Audio"}
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              {isId ? "Putar Audio Jepang" : "Play Japanese Audio"}
            </>
          )}
        </button>
      </div>
      {state === "error" ? (
        <p className="mt-2.5 text-xs text-warning" role="alert">
          {isId
            ? "Gagal memutar suara TTS. Coba tekan tombol putar sekali lagi."
            : "Failed to play TTS audio. Please try pressing play again."}
        </p>
      ) : null}
    </div>
  );
}
