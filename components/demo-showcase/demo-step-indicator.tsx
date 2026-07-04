"use client";

interface DemoStepIndicatorProps {
  stepWord: string;
  ofWord: string;
  currentIndex: number;
  segmentCount: number;
}

export function DemoStepIndicator({ stepWord, ofWord, currentIndex, segmentCount }: DemoStepIndicatorProps) {
  return (
    <div
      key={currentIndex}
      className="animate-fade-in-up pointer-events-none absolute left-1/2 top-3 z-[115] -translate-x-1/2 rounded-full border border-emerald-500/30 bg-slate-900/70 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 shadow-lg shadow-black/20 backdrop-blur-md"
    >
      {stepWord} {currentIndex + 1} {ofWord} {segmentCount}
    </div>
  );
}
