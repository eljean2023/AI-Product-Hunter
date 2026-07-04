"use client";

import { cn } from "../../lib/cn";

interface DemoFlowProgressProps {
  current: number;
  total: number;
}

export function DemoFlowProgress({ current, total }: DemoFlowProgressProps) {
  return (
    <div className="flex items-center justify-center gap-1.5">
      {Array.from({ length: total }, (_, index) => index + 1).map((step) => (
        <div
          key={step}
          className={cn(
            "h-1.5 rounded-full transition-all duration-300 ease-out",
            step === current
              ? "w-8 bg-gradient-to-r from-emerald-500 to-teal-400"
              : step < current
                ? "w-4 bg-emerald-500/50"
                : "w-4 bg-slate-700",
          )}
        />
      ))}
    </div>
  );
}
