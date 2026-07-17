import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

export function Card({ id, className, children }: { id?: string; className?: string; children: ReactNode }) {
  return (
    <div
      id={id}
      className={cn(
        "rounded-2xl border border-stone-200 bg-white p-6 shadow-sm shadow-stone-900/5 backdrop-blur-md dark:border-orange-500/10 dark:bg-stone-950/80 dark:shadow-2xl dark:backdrop-blur-2xl",
        className,
      )}
    >
      {children}
    </div>
  );
}
