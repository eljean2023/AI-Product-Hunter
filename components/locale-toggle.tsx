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
        "flex overflow-hidden rounded-full border border-slate-800 bg-slate-900/60 shadow-lg shadow-black/20 backdrop-blur-md",
        className,
      )}
    >
      <button
        type="button"
        onClick={() => onChange("en")}
        className={cn(
          "px-4 py-2 text-sm font-medium transition-colors duration-200",
          locale === "en" ? "bg-emerald-500/20 text-emerald-300" : "text-slate-400 hover:text-slate-200",
        )}
      >
        🇺🇸 EN
      </button>
      <button
        type="button"
        onClick={() => onChange("es")}
        className={cn(
          "px-4 py-2 text-sm font-medium transition-colors duration-200",
          locale === "es" ? "bg-emerald-500/20 text-emerald-300" : "text-slate-400 hover:text-slate-200",
        )}
      >
        🇲🇽 ES
      </button>
    </div>
  );
}
