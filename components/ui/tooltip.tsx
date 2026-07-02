"use client";

import { useId, useState, type ReactNode } from "react";
import { cn } from "../../lib/cn";

type TooltipPlacement = "top" | "bottom";

export function Tooltip({
  label,
  children,
  placement = "top",
  className,
}: {
  label: string;
  children: ReactNode;
  placement?: TooltipPlacement;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <span
      className={cn("relative inline-flex", className)}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      <span aria-describedby={open ? id : undefined}>{children}</span>
      <span
        role="tooltip"
        id={id}
        className={cn(
          "pointer-events-none absolute left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-xs font-medium text-slate-50 shadow-lg shadow-black/10 transition-all duration-150 dark:bg-slate-100 dark:text-slate-900",
          placement === "top" ? "bottom-full mb-2" : "top-full mt-2",
          open ? "translate-y-0 opacity-100" : cn(placement === "top" ? "translate-y-1" : "-translate-y-1", "opacity-0"),
        )}
      >
        {label}
      </span>
    </span>
  );
}
