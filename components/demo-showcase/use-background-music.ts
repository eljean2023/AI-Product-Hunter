"use client";

import { useEffect, useRef, useState } from "react";

const AUDIO_SRC = "/audio/demo-ambient.wav";
const DEFAULT_VOLUME = 0.18;
const MUTE_STORAGE_KEY = "demoMusicMuted";
const VOLUME_STORAGE_KEY = "demoMusicVolume";

function readStoredMuted(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(MUTE_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function readStoredVolume(): number {
  if (typeof window === "undefined") return DEFAULT_VOLUME;
  try {
    const raw = window.sessionStorage.getItem(VOLUME_STORAGE_KEY);
    const parsed = raw !== null ? Number(raw) : NaN;
    return Number.isFinite(parsed) ? Math.min(1, Math.max(0, parsed)) : DEFAULT_VOLUME;
  } catch {
    return DEFAULT_VOLUME;
  }
}

interface UseBackgroundMusicOptions {
  // Mirrors the demo's play/pause state so the track pauses alongside the video.
  playing: boolean;
}

export function useBackgroundMusic({ playing }: UseBackgroundMusicOptions) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [musicMuted, setMusicMuted] = useState(readStoredMuted);
  const [volume, setVolumeState] = useState(readStoredVolume);

  useEffect(() => {
    const audio = new Audio(AUDIO_SRC);
    audio.loop = true;
    audio.preload = "auto";
    audioRef.current = audio;
    return () => {
      audio.pause();
      audio.src = "";
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = musicMuted ? 0 : volume;
  }, [musicMuted, volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing && !musicMuted) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, [playing, musicMuted]);

  function toggleMusicMute() {
    setMusicMuted((previous) => {
      const next = !previous;
      try {
        window.sessionStorage.setItem(MUTE_STORAGE_KEY, String(next));
      } catch {
        // Session storage unavailable (private browsing, etc.) — mute state just won't persist.
      }
      return next;
    });
  }

  function setVolume(next: number) {
    const clamped = Math.min(1, Math.max(0, next));
    setVolumeState(clamped);
    try {
      window.sessionStorage.setItem(VOLUME_STORAGE_KEY, String(clamped));
    } catch {
      // Same as above — non-fatal.
    }
  }

  return { musicMuted, toggleMusicMute, volume, setVolume };
}
