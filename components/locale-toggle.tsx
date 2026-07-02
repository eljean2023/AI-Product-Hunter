"use client";

import type { Locale } from "../utils/languages";
import { cn } from "../lib/cn";

export function LocaleToggle({
  locale,
  onChange,
  className,
}: {
  locale: Locale;
  onChange: (locale: Locale) => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex overflow-hidden rounded-full border border-slate-200 bg-white shadow-lg shadow-black/5 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/60 dark:shadow-black/20",
        className,
      )}
    >
      <button
        type="button"
        onClick={() => onChange("en")}
        className={cn(
          "px-4 py-2 text-sm font-medium transition-colors duration-200",
          locale === "en"
            ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300"
            : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200",
        )}
      >
        🇺🇸 EN
      </button>
      <button
        type="button"
        onClick={() => onChange("es")}
        className={cn(
          "px-4 py-2 text-sm font-medium transition-colors duration-200",
          locale === "es"
            ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300"
            : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200",
        )}
      >
        🇲🇽 ES
      </button>
    </div>
  );
}
