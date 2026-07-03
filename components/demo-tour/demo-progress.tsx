"use client";

interface DemoProgressProps {
  current: number;
  total: number;
  stepWord: string;
  ofWord: string;
}

export function DemoProgress({ current, total, stepWord, ofWord }: DemoProgressProps) {
  const percent = Math.min(100, Math.max(0, (current / total) * 100));

  return (
    <div className="w-full">
      <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-300">
        <span>
          {stepWord} {current} {ofWord} {total}
        </span>
        <span className="text-emerald-400">{Math.round(percent)}%</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800/80">
        <div
          className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.6)] transition-[width] duration-500 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
