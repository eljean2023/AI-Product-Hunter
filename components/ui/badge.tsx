import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

export type BadgeVariant = "neutral" | "success" | "warning" | "info" | "opportunity";

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: "border-stone-300 bg-stone-100 text-stone-600 dark:border-stone-700 dark:bg-stone-800/60 dark:text-stone-300",
  success: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  warning: "border-amber-600/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  info: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  // Brand accent — distinct from "warning": this is for opportunity/signal strength, not
  // something wrong. Deliberately orange/amber, one step warmer than the semantic warning ramp.
  opportunity: "border-orange-400/40 bg-gradient-to-r from-amber-500/15 to-orange-500/15 text-orange-700 dark:text-orange-300",
};

export function Badge({
  variant = "neutral",
  className,
  children,
}: {
  variant?: BadgeVariant;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        VARIANT_CLASSES[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
