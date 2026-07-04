"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { cn } from "../../lib/cn";
import type { Locale } from "../../utils/languages";

interface DemoVoiceProps {
  text: string;
  locale: Locale;
  playLabel: string;
  pauseLabel: string;
  muteLabel: string;
  unmuteLabel: string;
  restartLabel: string;
}

const LOCALE_TAGS: Record<Locale, string> = { en: "en-US", es: "es-MX", fr: "fr-CA" };
const FEMALE_VOICE_HINTS = /female|zira|samantha|victoria|karen|susan|moira|tessa|fiona|amelie|women/i;

function pickFemaleVoice(voices: SpeechSynthesisVoice[], langTag: string): SpeechSynthesisVoice | undefined {
  const langPrefix = langTag.split("-")[0];
  const langMatches = voices.filter((voice) => voice.lang.toLowerCase().startsWith(langPrefix));
  // Prefer voices the browser reports as `localService` (native OS/on-device voices) over
  // remote network-backed ones — native voices speak with no network latency or dependency.
  const nativeLangMatches = langMatches.filter((voice) => voice.localService);
  const langPool = nativeLangMatches.length > 0 ? nativeLangMatches : langMatches;
  const nativeVoices = voices.filter((voice) => voice.localService);

  return (
    langPool.find((voice) => FEMALE_VOICE_HINTS.test(voice.name)) ??
    langPool[0] ??
    nativeVoices.find((voice) => FEMALE_VOICE_HINTS.test(voice.name)) ??
    nativeVoices[0] ??
    voices.find((voice) => FEMALE_VOICE_HINTS.test(voice.name)) ??
    voices[0]
  );
}

export function DemoVoice({ text, locale, playLabel, pauseLabel, muteLabel, unmuteLabel, restartLabel }: DemoVoiceProps) {
  const [supported, setSupported] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const isMutedRef = useRef(isMuted);
  isMutedRef.current = isMuted;

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    setSupported(true);
    const loadVoices = () => {
      voicesRef.current = window.speechSynthesis.getVoices();
    };
    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
  }, []);

  const speak = useCallback(
    (value: string) => {
      if (!supported || isMutedRef.current || !value || typeof window === "undefined") return;
      const synth = window.speechSynthesis;
      synth.cancel();
      const langTag = LOCALE_TAGS[locale];
      const utterance = new SpeechSynthesisUtterance(value);
      utterance.lang = langTag;
      utterance.rate = 1;
      utterance.pitch = 1.05;
      const voice = pickFemaleVoice(voicesRef.current, langTag);
      if (voice) utterance.voice = voice;
      utterance.onstart = () => {
        setIsSpeaking(true);
        setIsPaused(false);
      };
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      synth.speak(utterance);
    },
    [supported, locale],
  );

  useEffect(() => {
    speak(text);
    return () => {
      if (supported && typeof window !== "undefined") window.speechSynthesis.cancel();
    };
  }, [text, speak, supported]);

  function togglePlayPause() {
    if (!supported) return;
    const synth = window.speechSynthesis;
    if (isSpeaking && !isPaused) {
      synth.pause();
      setIsPaused(true);
    } else if (isPaused) {
      synth.resume();
      setIsPaused(false);
    } else {
      speak(text);
    }
  }

  function restart() {
    if (!supported || isMutedRef.current) return;
    speak(text);
  }

  function toggleMute() {
    if (!supported) return;
    setIsMuted((previous) => {
      const next = !previous;
      isMutedRef.current = next;
      if (next) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
        setIsPaused(false);
      } else {
        speak(text);
      }
      return next;
    });
  }

  if (!supported) return null;

  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={togglePlayPause}
        aria-label={isSpeaking && !isPaused ? pauseLabel : playLabel}
        title={isSpeaking && !isPaused ? pauseLabel : playLabel}
        disabled={isMuted}
        className={cn(
          "flex h-8 w-8 items-center justify-center rounded-full border border-emerald-500/30 text-emerald-300 transition-colors duration-200 hover:bg-emerald-500/10",
          isMuted && "cursor-not-allowed opacity-40",
        )}
      >
        {isSpeaking && !isPaused ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
      </button>
      <button
        type="button"
        onClick={restart}
        aria-label={restartLabel}
        title={restartLabel}
        disabled={isMuted}
        className={cn(
          "flex h-8 w-8 items-center justify-center rounded-full border border-emerald-500/30 text-emerald-300 transition-colors duration-200 hover:bg-emerald-500/10",
          isMuted && "cursor-not-allowed opacity-40",
        )}
      >
        <RotateCcw className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={toggleMute}
        aria-label={isMuted ? unmuteLabel : muteLabel}
        title={isMuted ? unmuteLabel : muteLabel}
        className="flex h-8 w-8 items-center justify-center rounded-full border border-emerald-500/30 text-emerald-300 transition-colors duration-200 hover:bg-emerald-500/10"
      >
        {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
      </button>
    </div>
  );
}
