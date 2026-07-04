"use client";

interface DemoProgressProps {
  segmentCount: number;
  currentIndex: number;
  currentProgress: number;
  onJump: (index: number) => void;
}

export function DemoProgress({ segmentCount, currentIndex, currentProgress, onJump }: DemoProgressProps) {
  return (
    <div className="flex w-full items-center gap-1.5">
      {Array.from({ length: segmentCount }, (_, index) => index).map((index) => {
        const fillPercent = index < currentIndex ? 100 : index === currentIndex ? Math.round(currentProgress * 100) : 0;
        return (
          <button
            key={index}
            type="button"
            onClick={() => onJump(index)}
            aria-label={`Scene ${index + 1}`}
            className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-700/60"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.6)] transition-[width] duration-300 ease-out"
              style={{ width: `${fillPercent}%` }}
            />
          </button>
        );
      })}
    </div>
  );
}
