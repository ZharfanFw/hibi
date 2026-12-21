"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Play, Square, Volume2, VolumeX } from "lucide-react";
import type { TtsScript } from "@/lib/content/schema";
import type { Locale } from "@/lib/i18n";

interface TtsAudioPlayerProps {
  ttsScript: TtsScript;
  locale: Locale;
  label?: string;
}

type TtsState = "idle" | "playing" | "unsupported" | "error";

function findJapaneseVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  return (
    voices.find((v) => v.lang.toLowerCase() === "ja-jp") ??
    voices.find((v) => v.lang.toLowerCase().startsWith("ja"))
  );
}

export function TtsAudioPlayer({
  ttsScript,
  locale,
  label,
}: TtsAudioPlayerProps) {
  const [state, setState] = useState<TtsState>("idle");
  const [errorDetail, setErrorDetail] = useState<string | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const startTimerRef = useRef<number | null>(null);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const isId = locale === "id";

  const clearPendingTimer = useCallback(() => {
    if (startTimerRef.current !== null) {
      window.clearTimeout(startTimerRef.current);
      startTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setState("unsupported");
      return;
    }

    const synth = window.speechSynthesis;
    const syncVoices = () => {
      voicesRef.current = synth.getVoices();
    };

    syncVoices();
    synth.addEventListener("voiceschanged", syncVoices);

    return () => {
      synth.removeEventListener("voiceschanged", syncVoices);
      clearPendingTimer();
      utteranceRef.current = null;
      if (synth.speaking || synth.pending) {
        synth.cancel();
      }
    };
  }, [clearPendingTimer]);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }
    clearPendingTimer();
    utteranceRef.current = null;
    setErrorDetail(null);
    setState("idle");
    const synth = window.speechSynthesis;
    if (synth.speaking || synth.pending) {
      synth.cancel();
    }
  }, [ttsScript.text, clearPendingTimer]);

  const handleTogglePlay = useCallback(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setState("unsupported");
      return;
    }

    const synth = window.speechSynthesis;
    clearPendingTimer();

    if (state === "playing") {
      utteranceRef.current = null;
      synth.cancel();
      setState("idle");
      return;
    }

    const speakNow = () => {
      try {
        const availableVoices = synth.getVoices();
        if (availableVoices.length > 0) {
          voicesRef.current = availableVoices;
        }
        const jpVoice = findJapaneseVoice(voicesRef.current);

        const utterance = new SpeechSynthesisUtterance(ttsScript.text);
        utterance.lang = "ja-JP";
        utterance.rate = ttsScript.rate ?? 0.92;
        if (jpVoice) {
          utterance.voice = jpVoice;
        }

        utteranceRef.current = utterance;
        utterance.onend = () => {
          if (utteranceRef.current === utterance) {
            utteranceRef.current = null;
            setState("idle");
          }
        };
        utterance.onerror = (event) => {
          if (utteranceRef.current !== utterance) {
            return;
          }
          // Normal cancel/interrupt events happen when stopping or replaying.
          if (event.error === "canceled" || event.error === "interrupted") {
            utteranceRef.current = null;
            setState("idle");
            return;
          }
          utteranceRef.current = null;
          const isVoiceMissing =
            event.error === "language-unavailable" ||
            event.error === "voice-unavailable" ||
            (!jpVoice && event.error === "synthesis-failed");
          setErrorDetail(
            isVoiceMissing
              ? isId
                ? "Suara bahasa Jepang (ja-JP) belum tersedia di browser/OS ini. Coba gunakan Chrome atau Edge, atau aktifkan voice Jepang di pengaturan sistem."
                : "No Japanese (ja-JP) voice is available in this browser/OS. Try Chrome or Edge, or install a Japanese system voice."
              : isId
                ? `Gagal memutar suara TTS (${event.error || "unknown"}). Coba tekan tombol putar sekali lagi.`
                : `Failed to play TTS audio (${event.error || "unknown"}). Please try pressing play again.`,
          );
          setState("error");
        };

        setErrorDetail(null);
        setState("playing");

        if (synth.paused) {
          synth.resume();
        }
        synth.speak(utterance);
      } catch {
        utteranceRef.current = null;
        setErrorDetail(
          isId
            ? "Gagal memutar suara TTS. Coba tekan tombol putar sekali lagi."
            : "Failed to play TTS audio. Please try pressing play again.",
        );
        setState("error");
      }
    };

    // Only cancel if something is currently active, and wait a tick so Chromium
    // doesn't abort the newly queued utterance synchronously.
    if (synth.speaking || synth.pending) {
      utteranceRef.current = null;
      synth.cancel();
      startTimerRef.current = window.setTimeout(() => {
        startTimerRef.current = null;
        speakNow();
      }, 60);
    } else {
      speakNow();
    }
  }, [clearPendingTimer, isId, state, ttsScript.rate, ttsScript.text]);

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
      {state === "error" && errorDetail ? (
        <p className="mt-2.5 text-xs text-warning" role="alert">
          {errorDetail}
        </p>
      ) : null}
    </div>
  );
}
