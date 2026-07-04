"use client";

import { useEffect, useRef, useState } from "react";
import { Music, VolumeX } from "lucide-react";
import { DemoPortal } from "./demo-portal";

interface DemoAmbientMusicProps {
  active: boolean;
  muteLabel: string;
  unmuteLabel: string;
}

// Slow Cmaj7 pad (C3, E3, G3, B3) — each voice breathes at its own slow LFO rate.
const CHORD_HZ = [130.81, 164.81, 196.0, 246.94];

export function DemoAmbientMusic({ active, muteLabel, unmuteLabel }: DemoAmbientMusicProps) {
  const [muted, setMuted] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);

  useEffect(() => {
    if (!active || typeof window === "undefined") return;
    const AudioContextCtor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return;

    const ctx = new AudioContextCtor();
    ctxRef.current = ctx;

    const master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.05;
    master.connect(ctx.destination);
    masterGainRef.current = master;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 900;
    filter.connect(master);

    const cleanupFns: Array<() => void> = [];

    CHORD_HZ.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq;
      osc.detune.value = (index % 2 === 0 ? 1 : -1) * 4;

      const voiceGain = ctx.createGain();
      voiceGain.gain.value = 0.35;
      osc.connect(voiceGain);
      voiceGain.connect(filter);

      const lfo = ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.value = 0.05 + index * 0.015;
      const lfoDepth = ctx.createGain();
      lfoDepth.gain.value = 0.3;
      lfo.connect(lfoDepth);
      lfoDepth.connect(voiceGain.gain);

      osc.start();
      lfo.start();

      cleanupFns.push(() => {
        try {
          osc.stop();
          lfo.stop();
        } catch {
          // already stopped
        }
        osc.disconnect();
        lfo.disconnect();
        lfoDepth.disconnect();
        voiceGain.disconnect();
      });
    });

    function resume() {
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
    }
    resume();
    window.addEventListener("pointerdown", resume, { once: true });
    window.addEventListener("keydown", resume, { once: true });

    return () => {
      window.removeEventListener("pointerdown", resume);
      window.removeEventListener("keydown", resume);
      cleanupFns.forEach((fn) => fn());
      filter.disconnect();
      master.disconnect();
      ctx.close().catch(() => {});
      ctxRef.current = null;
      masterGainRef.current = null;
    };
  }, [active]);

  useEffect(() => {
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (!ctx || !master) return;
    master.gain.setTargetAtTime(muted ? 0 : 0.05, ctx.currentTime, 0.4);
  }, [muted]);

  if (!active) return null;

  return (
    <DemoPortal>
      <button
        type="button"
        onClick={() => setMuted((previous) => !previous)}
        aria-label={muted ? unmuteLabel : muteLabel}
        title={muted ? unmuteLabel : muteLabel}
        className="fixed left-4 top-4 z-[120] flex h-9 w-9 items-center justify-center rounded-full border border-emerald-500/30 bg-slate-950/70 text-emerald-300 backdrop-blur-md transition-colors duration-200 hover:bg-emerald-500/10"
      >
        {muted ? <VolumeX className="h-4 w-4" /> : <Music className="h-4 w-4" />}
      </button>
    </DemoPortal>
  );
}
