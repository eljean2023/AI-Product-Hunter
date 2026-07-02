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
        aria-pressed={locale === "en"}
        aria-label="Switch to English"
        className={cn(
          "px-4 py-2 text-sm font-medium transition-colors duration-200",
          locale === "en"
            ? "bg-blue-600/20 text-blue-700 dark:text-blue-300"
            : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200",
        )}
      >
        🇺🇸 EN
      </button>
      <button
        type="button"
        onClick={() => onChange("es")}
        aria-pressed={locale === "es"}
        aria-label="Cambiar a español"
        className={cn(
          "px-4 py-2 text-sm font-medium transition-colors duration-200",
          locale === "es"
            ? "bg-blue-600/20 text-blue-700 dark:text-blue-300"
            : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200",
        )}
      >
        🇲🇽 ES
      </button>
    </div>
  );
}
