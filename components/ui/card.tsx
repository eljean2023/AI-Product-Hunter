import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("rounded-2xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-md", className)}>
      {children}
    </div>
  );
}
