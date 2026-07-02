"use client";

import { useTransition } from "react";
import { usePathname } from "next/navigation";
import { Moon, Sun } from "lucide-react";
import type { Theme } from "../lib/theme/cookie";
import { setThemeAction } from "../lib/theme/actions";
import { cn } from "../lib/cn";
import { Tooltip } from "./ui/tooltip";

export function ThemeToggle({ theme, className }: { theme: Theme; className?: string }) {
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    startTransition(async () => {
      await setThemeAction(next, pathname);
    });
  }

  const label = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";

  return (
    <Tooltip label={label}>
      <button
        type="button"
        onClick={toggle}
        disabled={isPending}
        aria-label={label}
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-lg shadow-black/5 backdrop-blur-md transition-colors duration-200 hover:text-slate-900 disabled:opacity-60 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400 dark:shadow-black/20 dark:hover:text-slate-200",
          className,
        )}
      >
        {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>
    </Tooltip>
  );
}
