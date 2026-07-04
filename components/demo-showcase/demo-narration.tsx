"use client";

import { forwardRef, useImperativeHandle } from "react";
import { useSpeechNarration } from "./use-speech-narration";
import type { Locale } from "../../utils/languages";

export interface DemoNarrationHandle {
  pause: () => void;
  resume: () => void;
  restart: () => void;
}

interface DemoNarrationProps {
  text: string;
  locale: Locale;
  rate: number;
  muted: boolean;
  onEnd: () => void;
}

export const DemoNarration = forwardRef<DemoNarrationHandle, DemoNarrationProps>(function DemoNarration(
  { text, locale, rate, muted, onEnd },
  ref,
) {
  const { pause, resume, restart } = useSpeechNarration({ text, locale, rate, muted, onEnd });

  useImperativeHandle(ref, () => ({ pause, resume, restart }), [pause, resume, restart]);

  return null;
});
