"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";
import { Check, ChevronLeft, ChevronRight, SkipForward, X } from "lucide-react";
import type { LanguageDictionary, Locale } from "../../utils/languages";
import { DemoVoice } from "./demo-voice";
import { DemoSubtitle } from "./demo-subtitle";
import { DemoFlowProgress } from "./demo-flow-progress";
import { DemoPortal } from "./demo-portal";

const DEFAULT_DWELL_MS = 13000;

interface DemoSlideProps {
  phaseKey: number;
  title: string;
  subtitle?: string;
  narration: string;
  locale: Locale;
  dict: LanguageDictionary;
  overallCurrent: number;
  overallTotal: number;
  bullets?: string[];
  onNext?: () => void;
  onBack?: () => void;
  onClose: () => void;
  isFirst?: boolean;
  isLast?: boolean;
  dwellMs?: number;
  children?: ReactNode;
}

export function DemoSlide({
  phaseKey,
  title,
  subtitle,
  narration,
  locale,
  dict,
  overallCurrent,
  overallTotal,
  bullets,
  onNext,
  onBack,
  onClose,
  isFirst,
  isLast,
  dwellMs,
  children,
}: DemoSlideProps) {
  const t = dict.demoTour;

  useEffect(() => {
    if (isLast || !onNext) return;
    const timer = window.setTimeout(() => onNext(), dwellMs ?? DEFAULT_DWELL_MS);
    return () => window.clearTimeout(timer);
  }, [phaseKey, isLast, onNext, dwellMs]);

  return (
    <DemoPortal>
      <div className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 pb-56 sm:pb-64">
        <div key={phaseKey} className="animate-demo-slide-in my-auto w-full max-w-3xl text-center">
          <div className="mb-8 flex items-center justify-between">
            <DemoFlowProgress current={overallCurrent} total={overallTotal} />
            <button
              type="button"
              onClick={onClose}
              aria-label={t.skipButton}
              className="rounded-full p-1.5 text-slate-400 transition-colors duration-200 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">{title}</h2>
          {subtitle && <p className="mx-auto mt-4 max-w-xl text-base text-slate-300 sm:text-xl">{subtitle}</p>}

          {bullets && (
            <ul className="mx-auto mt-8 max-w-md space-y-3 text-left">
              {bullets.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                  <span className="text-sm text-slate-200 sm:text-base">{item}</span>
                </li>
              ))}
            </ul>
          )}

          {children && <div className="mt-8">{children}</div>}

          <div className="mt-10 flex justify-center">
            <DemoVoice
              text={narration}
              locale={locale}
              playLabel={t.playLabel}
              pauseLabel={t.pauseLabel}
              muteLabel={t.muteLabel}
              unmuteLabel={t.unmuteLabel}
              restartLabel={t.restartLabel}
            />
          </div>

          <div className="mt-8 flex items-center justify-center gap-3">
            {!isFirst && onBack && (
              <button
                type="button"
                onClick={onBack}
                className="flex items-center gap-1 rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition-colors duration-200 hover:bg-slate-800"
              >
                <ChevronLeft className="h-4 w-4" />
                {t.previousButton}
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-1 rounded-lg px-4 py-2 text-sm font-medium text-slate-400 transition-colors duration-200 hover:text-white"
            >
              <SkipForward className="h-4 w-4" />
              {t.skipButton}
            </button>

            {!isLast && onNext && (
              <button
                type="button"
                onClick={onNext}
                className="flex items-center gap-1 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-400 px-5 py-2 text-sm font-semibold text-slate-950 shadow-[0_0_14px_rgba(16,185,129,0.45)] transition-all duration-200 hover:brightness-110"
              >
                {t.nextButton}
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      <DemoSubtitle text={narration} stepKey={phaseKey} />
    </DemoPortal>
  );
}
