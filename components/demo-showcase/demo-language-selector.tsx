"use client";

import { useEffect, useRef, useState } from "react";
import { Globe } from "lucide-react";
import { cn } from "../../lib/cn";
import type { Locale } from "../../utils/languages";

const LOCALE_OPTIONS: { value: Locale; label: string }[] = [
  { value: "en", label: "EN" },
  { value: "es", label: "ES" },
  { value: "fr", label: "FR" },
];

interface DemoLanguageSelectorProps {
  locale: Locale;
  onChange: (locale: Locale) => void;
  label: string;
}

export function DemoLanguageSelector({ locale, onChange, label }: DemoLanguageSelectorProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handlePointerDown(event: PointerEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  return (
    <div ref={containerRef} className="absolute left-3 top-3 z-[115]">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={label}
        aria-expanded={open}
        title={label}
        className="flex h-9 items-center gap-1.5 rounded-full border border-emerald-500/30 bg-slate-900/70 px-3 text-xs font-semibold text-emerald-300 backdrop-blur-md transition-colors duration-200 hover:bg-slate-800"
      >
        <Globe className="h-3.5 w-3.5" />
        {locale.toUpperCase()}
      </button>

      {open && (
        <div className="absolute left-0 top-11 flex flex-col overflow-hidden rounded-xl border border-emerald-500/20 bg-slate-900/95 shadow-2xl backdrop-blur-md">
          {LOCALE_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => {
                onChange(option.value);
                setOpen(false);
              }}
              aria-pressed={locale === option.value}
              className={cn(
                "px-4 py-2 text-left text-xs font-medium transition-colors duration-200",
                locale === option.value
                  ? "bg-emerald-500/20 text-emerald-300"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
