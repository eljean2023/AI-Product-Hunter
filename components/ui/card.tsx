import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-slate-200 bg-white p-6 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/40",
        className,
      )}
    >
      {children}
    </div>
  );
}
