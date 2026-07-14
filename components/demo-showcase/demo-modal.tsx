"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import type { LanguageDictionary, Locale } from "../../utils/languages";
import { DemoPortal } from "../demo-tour/demo-portal";
import { DemoPlayer } from "./demo-player";

interface DemoModalProps {
  open: boolean;
  onClose: () => void;
  dict: LanguageDictionary;
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
}

export function DemoModal({ open, onClose, dict, locale, onLocaleChange }: DemoModalProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    if (!open) return;
    function handleKeydown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeydown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKeydown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  useEffect(() => {
    function handleFullscreenChange() {
      setFullscreen(document.fullscreenElement === containerRef.current);
    }
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  useEffect(() => {
    if (!open && document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  }, [open]);

  const toggleFullscreen = useCallback(() => {
    if (!containerRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      containerRef.current.requestFullscreen().catch(() => {});
    }
  }, []);

  const handleBackdropClick = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      if (event.target === event.currentTarget) onClose();
    },
    [onClose],
  );

  if (!open) return null;

  return (
    <DemoPortal>
      <div
        className="animate-modal-overlay-in fixed inset-0 z-[100] flex items-center justify-center bg-white/70 backdrop-blur-md sm:p-6"
        onClick={handleBackdropClick}
        role="dialog"
        aria-modal="true"
      >
        <div
          ref={containerRef}
          className="animate-demo-slide-in relative flex h-full w-full flex-col overflow-hidden bg-slate-950 shadow-2xl sm:h-auto sm:max-h-[90vh] sm:w-full sm:max-w-5xl sm:rounded-2xl sm:border sm:border-emerald-500/20"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.watchDemo.closeLabel}
            title={dict.watchDemo.closeLabel}
            className="absolute right-3 top-3 z-[120] flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/70 text-slate-300 transition-colors duration-200 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="relative min-h-0 flex-1 sm:aspect-video sm:flex-none">
            <DemoPlayer
              dict={dict}
              locale={locale}
              onLocaleChange={onLocaleChange}
              fullscreen={fullscreen}
              onToggleFullscreen={toggleFullscreen}
              onClose={onClose}
            />
          </div>

          {!fullscreen && (
            <div className="flex shrink-0 flex-col items-center gap-1 border-t border-slate-800 bg-slate-900/60 px-4 py-3 text-center">
              <Link
                href="/register"
                className="text-sm font-semibold text-emerald-400 transition-colors duration-200 hover:text-emerald-300"
              >
                {dict.watchDemo.ctaFooterHeadline}
              </Link>
              <p className="text-xs text-slate-400">{dict.watchDemo.ctaFooterSubtext}</p>
            </div>
          )}
        </div>
      </div>
    </DemoPortal>
  );
}
