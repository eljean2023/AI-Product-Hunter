"use client";

import { useEffect, useRef } from "react";

interface UseAmbientMusicOptions {
  playing: boolean;
  muted: boolean;
  volume?: number;
}

// Soft, slow-swelling major pad (C3-E3-G3-C4) synthesized on the fly with the
// Web Audio API — no external audio file, so there's nothing to license or host.
const CHORD_HZ = [130.81, 164.81, 196.0, 261.63];

export function useAmbientMusic({ playing, muted, volume = 0.035 }: UseAmbientMusicOptions) {
  const contextRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const AudioContextCtor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return;

    const ctx = new AudioContextCtor();
    contextRef.current = ctx;

    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    masterGainRef.current = master;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 900;
    filter.connect(master);

    const oscillators: OscillatorNode[] = [];
    const lfos: OscillatorNode[] = [];

    CHORD_HZ.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq;

      const voiceGain = ctx.createGain();
      const baseLevel = 0.22 / CHORD_HZ.length;
      voiceGain.gain.value = baseLevel;
      osc.connect(voiceGain);
      voiceGain.connect(filter);

      // Very slow independent swell per voice (15-25s cycles) for a "breathing" pad feel.
      const lfo = ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.value = 0.05 + i * 0.015;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = baseLevel * 0.6;
      lfo.connect(lfoGain);
      lfoGain.connect(voiceGain.gain);

      osc.start();
      lfo.start();
      oscillators.push(osc);
      lfos.push(lfo);
    });

    return () => {
      oscillators.forEach((osc) => osc.stop());
      lfos.forEach((lfo) => lfo.stop());
      ctx.close().catch(() => {});
      contextRef.current = null;
      masterGainRef.current = null;
    };
  }, []);

  useEffect(() => {
    const ctx = contextRef.current;
    const master = masterGainRef.current;
    if (!ctx || !master) return;

    const shouldPlay = playing && !muted;
    if (shouldPlay && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setTargetAtTime(shouldPlay ? volume : 0, now, 1.2);
  }, [playing, muted, volume]);
}
