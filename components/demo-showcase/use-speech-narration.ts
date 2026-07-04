"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Locale } from "../../utils/languages";

const LOCALE_TAGS: Record<Locale, string> = { en: "en-US", es: "es-MX", fr: "fr-CA" };
const FEMALE_VOICE_HINTS = /female|zira|samantha|victoria|karen|susan|moira|tessa|fiona|amelie|women/i;
const AVERAGE_CHARS_PER_SECOND = 16;
const MIN_DURATION_MS = 3000;

export function estimateNarrationDurationMs(text: string, rate: number): number {
  return Math.max((text.length / AVERAGE_CHARS_PER_SECOND / rate) * 1000, MIN_DURATION_MS);
}

function pickFemaleVoice(voices: SpeechSynthesisVoice[], langTag: string): SpeechSynthesisVoice | undefined {
  const langPrefix = langTag.split("-")[0];
  const langMatches = voices.filter((voice) => voice.lang.toLowerCase().startsWith(langPrefix));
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

interface UseSpeechNarrationOptions {
  text: string;
  locale: Locale;
  rate: number;
  muted: boolean;
  onEnd: () => void;
}

export function useSpeechNarration({ text, locale, rate, muted, onEnd }: UseSpeechNarrationOptions) {
  const [supported, setSupported] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const fallbackTimerRef = useRef<number | null>(null);
  const fallbackDeadlineRef = useRef<number>(0);
  const fallbackRemainingRef = useRef<number | null>(null);
  const onEndRef = useRef(onEnd);
  onEndRef.current = onEnd;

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

  const clearFallbackTimer = useCallback(() => {
    if (fallbackTimerRef.current !== null) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    fallbackRemainingRef.current = null;
  }, []);

  const startFallbackTimer = useCallback(
    (durationMs: number) => {
      clearFallbackTimer();
      fallbackDeadlineRef.current = Date.now() + durationMs;
      fallbackTimerRef.current = window.setTimeout(() => onEndRef.current(), durationMs);
    },
    [clearFallbackTimer],
  );

  const speak = useCallback(
    (value: string) => {
      clearFallbackTimer();
      setIsPaused(false);
      if (!value) return;

      if (!supported || muted) {
        setIsSpeaking(true);
        startFallbackTimer(estimateNarrationDurationMs(value, rate));
        return;
      }

      const synth = window.speechSynthesis;
      synth.cancel();
      const langTag = LOCALE_TAGS[locale];
      const utterance = new SpeechSynthesisUtterance(value);
      utterance.lang = langTag;
      utterance.rate = rate;
      utterance.pitch = 1.05;
      const voice = pickFemaleVoice(voicesRef.current, langTag);
      if (voice) utterance.voice = voice;
      utterance.onstart = () => {
        setIsSpeaking(true);
        setIsPaused(false);
      };
      utterance.onend = () => {
        setIsSpeaking(false);
        onEndRef.current();
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        startFallbackTimer(estimateNarrationDurationMs(value, rate));
      };
      synth.speak(utterance);
    },
    [supported, muted, locale, rate, clearFallbackTimer, startFallbackTimer],
  );

  useEffect(() => {
    speak(text);
    return () => {
      clearFallbackTimer();
      if (supported && typeof window !== "undefined") window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setIsPaused(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, muted, rate]);

  const pause = useCallback(() => {
    if (isPaused) return;
    if (supported && isSpeaking) {
      window.speechSynthesis.pause();
    } else if (fallbackTimerRef.current !== null) {
      fallbackRemainingRef.current = Math.max(0, fallbackDeadlineRef.current - Date.now());
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    setIsPaused(true);
  }, [supported, isSpeaking, isPaused]);

  const resume = useCallback(() => {
    if (!isPaused) return;
    if (supported && isSpeaking) {
      window.speechSynthesis.resume();
    } else if (fallbackRemainingRef.current !== null) {
      startFallbackTimer(fallbackRemainingRef.current);
    }
    setIsPaused(false);
  }, [supported, isSpeaking, isPaused, startFallbackTimer]);

  const restart = useCallback(() => {
    speak(text);
  }, [speak, text]);

  return { supported, isSpeaking, isPaused, pause, resume, restart };
}
