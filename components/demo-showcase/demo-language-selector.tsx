"use client";

import { cn } from "../../lib/cn";
import type { Locale } from "../../utils/languages";

const LOCALE_OPTIONS: { value: Locale; label: string; flag: string }[] = [
  { value: "en", label: "EN", flag: "🇺🇸" },
  { value: "es", label: "ES", flag: "🇲🇽" },
  { value: "fr", label: "FR", flag: "🇨🇦" },
];

interface DemoLanguageSelectorProps {
  locale: Locale;
  onChange: (locale: Locale) => void;
  label: string;
}

export function DemoLanguageSelector({ locale, onChange, label }: DemoLanguageSelectorProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className="absolute left-3 top-3 z-[115] flex overflow-hidden rounded-full border border-emerald-500/30 bg-slate-900/70 shadow-lg shadow-black/20 backdrop-blur-md"
    >
      {LOCALE_OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          aria-pressed={locale === option.value}
          title={option.label}
          className={cn(
            "flex items-center gap-1.5 px-3 py-2 text-xs font-semibold transition-colors duration-200 sm:px-3.5",
            locale === option.value
              ? "bg-emerald-500/25 text-emerald-300"
              : "text-slate-300 hover:bg-slate-800 hover:text-white",
          )}
        >
          <span aria-hidden className="text-sm leading-none">
            {option.flag}
          </span>
          {option.label}
        </button>
      ))}
    </div>
  );
}
