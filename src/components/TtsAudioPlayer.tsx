"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Play, Square, Volume2 } from "lucide-react";
import type { TtsScript } from "@/lib/content/schema";
import type { Locale } from "@/lib/i18n";

interface TtsAudioPlayerProps {
  ttsScript: TtsScript;
  locale: Locale;
  label?: string;
}

type TtsState = "idle" | "loading" | "playing" | "error";

function findJapaneseVoice(
  voices: SpeechSynthesisVoice[],
): SpeechSynthesisVoice | undefined {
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
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const startTimerRef = useRef<number | null>(null);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const isId = locale === "id";

  const stopAll = useCallback(() => {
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
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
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
      stopAll();
    };
  }, [stopAll]);

  useEffect(() => {
    stopAll();
    setErrorDetail(null);
    setState("idle");
  }, [ttsScript.text, stopAll]);

  const playViaServerAudio = useCallback(() => {
    const src = `/api/tts?text=${encodeURIComponent(ttsScript.text)}`;
    setErrorDetail(null);
    setState("loading");

    let audio = audioRef.current;
    if (!audio) {
      audio = new Audio();
      audioRef.current = audio;
    }

    audio.pause();
    audio.src = src;
    audio.playbackRate = ttsScript.rate ?? 0.92;

    audio.oncanplay = () => {
      if (audioRef.current === audio) {
        setState("playing");
      }
    };
    audio.onended = () => {
      if (audioRef.current === audio) {
        setState("idle");
      }
    };
    audio.onerror = () => {
      if (audioRef.current === audio) {
        setErrorDetail(
          isId
            ? "Gagal memutar audio Jepang dari server. Periksa koneksi internet lalu coba lagi."
            : "Failed to play Japanese audio from server. Check your connection and try again.",
        );
        setState("error");
      }
    };

    audio
      .play()
      .then(() => {
        if (audioRef.current === audio) {
          setState("playing");
        }
      })
      .catch(() => {
        if (audioRef.current === audio) {
          setErrorDetail(
            isId
              ? "Gagal memutar audio Jepang dari server. Coba tekan tombol putar sekali lagi."
              : "Failed to play Japanese audio from server. Please try pressing play again.",
          );
          setState("error");
        }
      });
  }, [isId, ttsScript.rate, ttsScript.text]);

  const handleTogglePlay = useCallback(() => {
    if (state === "playing" || state === "loading") {
      stopAll();
      setState("idle");
      return;
    }

    const canUseSpeech =
      typeof window !== "undefined" && "speechSynthesis" in window;
    if (!canUseSpeech) {
      playViaServerAudio();
      return;
    }

    const synth = window.speechSynthesis;
    const availableVoices = synth.getVoices();
    if (availableVoices.length > 0) {
      voicesRef.current = availableVoices;
    }
    const jpVoice = findJapaneseVoice(voicesRef.current);

    // If the browser/OS has no Japanese voice installed (common on Linux),
    // automatically use the server /api/tts MP3 stream instead of failing.
    if (!jpVoice) {
      playViaServerAudio();
      return;
    }

    const speakWithBrowser = () => {
      try {
        const utterance = new SpeechSynthesisUtterance(ttsScript.text);
        utterance.lang = "ja-JP";
        utterance.voice = jpVoice;
        utterance.rate = ttsScript.rate ?? 0.92;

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
          // Fall back automatically to server MP3 if browser speech fails.
          playViaServerAudio();
        };

        setErrorDetail(null);
        setState("playing");
        if (synth.paused) {
          synth.resume();
        }
        synth.speak(utterance);
      } catch {
        utteranceRef.current = null;
        playViaServerAudio();
      }
    };

    if (synth.speaking || synth.pending) {
      utteranceRef.current = null;
      synth.cancel();
      startTimerRef.current = window.setTimeout(() => {
        startTimerRef.current = null;
        speakWithBrowser();
      }, 60);
    } else {
      speakWithBrowser();
    }
  }, [playViaServerAudio, state, stopAll, ttsScript.rate, ttsScript.text]);

  const displayLabel =
    label ??
    (isId ? "Audio Simulasi (TTS Jepang)" : "Simulated Audio (Japanese TTS)");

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
