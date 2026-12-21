"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Play, Square, Volume2, VolumeX } from "lucide-react";
import type { AudioSlot as AudioSlotData, TtsScript } from "@/lib/content/schema";
import type { Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";

export interface ExamAudioPlayerProps {
  audio?: AudioSlotData;
  ttsScript?: TtsScript;
  locale: Locale;
  label?: string;
}

type PlayerState = "idle" | "loading" | "playing" | "error";

function findJapaneseVoice(
  voices: SpeechSynthesisVoice[],
): SpeechSynthesisVoice | undefined {
  return (
    voices.find((v) => v.lang.toLowerCase() === "ja-jp") ??
    voices.find((v) => v.lang.toLowerCase().startsWith("ja"))
  );
}

/**
 * Deep audio playback module owning the ordered adapter chain:
 * 1. Static MP3 (`audio.url`)
 * 2. Browser Web Speech API (`speechSynthesis`, `ja-JP`)
 * 3. Server TTS stream (`/api/tts`)
 */
export function ExamAudioPlayer({
  audio,
  ttsScript,
  locale,
  label,
}: ExamAudioPlayerProps) {
  const messages = getMessages(locale);
  const isId = locale === "id";
  const staticUrl = audio?.url?.trim() || null;
  const ttsText = ttsScript?.text?.trim() || null;
  const ttsRate = ttsScript?.rate ?? 0.92;

  const [state, setState] = useState<PlayerState>("idle");
  const [staticFailed, setStaticFailed] = useState(false);
  const [errorDetail, setErrorDetail] = useState<string | null>(null);

  const staticAudioRef = useRef<HTMLAudioElement | null>(null);
  const fallbackAudioRef = useRef<HTMLAudioElement | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const startTimerRef = useRef<number | null>(null);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);

  const stopDynamic = useCallback(() => {
    if (startTimerRef.current !== null) {
      window.clearTimeout(startTimerRef.current);
      startTimerRef.current = null;
    }
    utteranceRef.current = null;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const synth = window.speechSynthesis;
      if (synth.speaking || synth.pending) {
        synth.cancel();
      }
    }
    if (fallbackAudioRef.current) {
      fallbackAudioRef.current.pause();
      fallbackAudioRef.current.currentTime = 0;
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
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
      stopDynamic();
    };
  }, [stopDynamic]);

  useEffect(() => {
    stopDynamic();
    setStaticFailed(false);
    setErrorDetail(null);
    setState("idle");
  }, [staticUrl, ttsText, stopDynamic]);

  const playViaServerTts = useCallback(() => {
    if (!ttsText) {
      setState("error");
      return;
    }
    const src = `/api/tts?text=${encodeURIComponent(ttsText)}`;
    setErrorDetail(null);
    setState("loading");

    let el = fallbackAudioRef.current;
    if (!el) {
      el = new Audio();
      fallbackAudioRef.current = el;
    }
    el.pause();
    el.src = src;
    el.playbackRate = ttsRate;

    el.oncanplay = () => {
      if (fallbackAudioRef.current === el) {
        setState("playing");
      }
    };
    el.onended = () => {
      if (fallbackAudioRef.current === el) {
        setState("idle");
      }
    };
    el.onerror = () => {
      if (fallbackAudioRef.current === el) {
        setErrorDetail(
          isId
            ? "Gagal memutar audio Jepang dari server. Periksa koneksi internet lalu coba lagi."
            : "Failed to play Japanese audio from server. Check your connection and try again.",
        );
        setState("error");
      }
    };

    el.play()
      .then(() => {
        if (fallbackAudioRef.current === el) {
          setState("playing");
        }
      })
      .catch(() => {
        if (fallbackAudioRef.current === el) {
          setErrorDetail(
            isId
              ? "Gagal memutar audio Jepang dari server. Coba tekan tombol putar sekali lagi."
              : "Failed to play Japanese audio from server. Please try pressing play again.",
          );
          setState("error");
        }
      });
  }, [isId, ttsRate, ttsText]);

  const handleToggleTts = useCallback(() => {
    if (!ttsText) return;
    if (state === "playing" || state === "loading") {
      stopDynamic();
      setState("idle");
      return;
    }

    const canUseSpeech =
      typeof window !== "undefined" && "speechSynthesis" in window;
    if (!canUseSpeech) {
      playViaServerTts();
      return;
    }

    const synth = window.speechSynthesis;
    const availableVoices = synth.getVoices();
    if (availableVoices.length > 0) {
      voicesRef.current = availableVoices;
    }
    const jpVoice = findJapaneseVoice(voicesRef.current);

    if (!jpVoice) {
      playViaServerTts();
      return;
    }

    const speakNow = () => {
      try {
        const utterance = new SpeechSynthesisUtterance(ttsText);
        utterance.lang = "ja-JP";
        utterance.voice = jpVoice;
        utterance.rate = ttsRate;

        utteranceRef.current = utterance;
        utterance.onend = () => {
          if (utteranceRef.current === utterance) {
            utteranceRef.current = null;
            setState("idle");
          }
        };
        utterance.onerror = (event) => {
          if (utteranceRef.current !== utterance) return;
          utteranceRef.current = null;
          if (event.error === "canceled" || event.error === "interrupted") {
            setState("idle");
            return;
          }
          playViaServerTts();
        };

        setErrorDetail(null);
        setState("playing");
        if (synth.paused) {
          synth.resume();
        }
        synth.speak(utterance);
      } catch {
        utteranceRef.current = null;
        playViaServerTts();
      }
    };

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
  }, [playViaServerTts, state, stopDynamic, ttsRate, ttsText]);

  const displayLabel = label ?? messages.kana.audioLabel;

  // Adapter 1: Static MP3 recording
  if (staticUrl && !staticFailed) {
    return (
      <div className="rounded-lg border border-border bg-elevated/50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-medium text-ink-secondary">
            <Volume2 className="h-4 w-4 text-accent" aria-hidden="true" />
            <span>{displayLabel}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              staticAudioRef.current?.play().catch(() => setStaticFailed(true));
            }}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-accent/40 bg-accent-soft px-3.5 text-xs font-semibold text-accent transition-colors hover:bg-accent hover:text-accent-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            {messages.kana.audioPlay}
          </button>
        </div>
        <audio
          ref={staticAudioRef}
          src={staticUrl}
          preload="none"
          controls
          onError={() => setStaticFailed(true)}
          className="mt-3 w-full"
        />
      </div>
    );
  }

  // Adapters 2 & 3: Browser Web Speech -> Server /api/tts fallback
  if (ttsText) {
    const ttsLabel =
      label ??
      (isId ? "Audio Simulasi (TTS Jepang)" : "Simulated Audio (Japanese TTS)");

    return (
      <div className="rounded-lg border border-border bg-elevated/50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-medium text-ink-secondary">
            <Volume2 className="h-4 w-4 text-accent" aria-hidden="true" />
            <span>{ttsLabel}</span>
          </div>
          <button
            type="button"
            onClick={handleToggleTts}
            aria-pressed={state === "playing" || state === "loading"}
            className={`inline-flex min-h-11 items-center gap-2 rounded-lg border px-4 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              state === "playing" || state === "loading"
                ? "border-accent bg-accent text-accent-ink hover:bg-accent-hover"
                : "border-accent/40 bg-accent-soft text-accent hover:bg-accent hover:text-accent-ink"
            }`}
          >
            {state === "loading" ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                {isId ? "Memuat Audio..." : "Loading Audio..."}
              </>
            ) : state === "playing" ? (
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

  // Unavailable fallback
  return (
    <div className="rounded-lg bg-elevated/60 p-4">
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
            {messages.kana.audioUnavailableTitle}
          </p>
          <p className="text-xs leading-relaxed text-ink-secondary">
            {messages.kana.audioUnavailableBody}
          </p>
        </div>
      </div>
    </div>
  );
}
