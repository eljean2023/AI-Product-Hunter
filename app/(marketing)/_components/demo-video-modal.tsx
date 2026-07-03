"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { cn } from "../../../lib/cn";
import { getDemoVideoUrl } from "../../../lib/media/videoFactory";
import type { LanguageDictionary, Locale } from "../../../utils/languages";

const DEMO_VIDEO_LANGUAGE_TABS: { locale: Locale; label: string }[] = [
  { locale: "en", label: "🇺🇸 English (Default)" },
  { locale: "es", label: "🇲🇽 Español" },
  { locale: "fr", label: "🇨🇦 Français" },
];

export function DemoVideoModal({
  dict,
  open,
  onClose,
}: {
  dict: LanguageDictionary;
  open: boolean;
  onClose: () => void;
}) {
  const [videoLocale, setVideoLocale] = useState<Locale>("en");
  const [videoErrored, setVideoErrored] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const currentVideoUrl = getDemoVideoUrl(videoLocale);

  useEffect(() => {
    if (open) {
      setVideoLocale("en");
      setVideoErrored(false);
    }
  }, [open]);

  function stopAndReleaseVideo() {
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    video.removeAttribute("src");
    video.load();
  }

  function handleClose() {
    stopAndReleaseVideo();
    onClose();
  }

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") handleClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Belt-and-suspenders cleanup in case the component unmounts without a close click.
  useEffect(() => stopAndReleaseVideo, []);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md"
      onClick={handleClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={dict.marketing.demoModal.title}
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-3xl overflow-hidden rounded-2xl border border-white/10 bg-slate-900/70 shadow-2xl shadow-black/40 backdrop-blur-xl"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <p className="text-sm font-medium text-slate-100">{dict.marketing.demoModal.title}</p>
          <button
            type="button"
            onClick={handleClose}
            aria-label={dict.marketing.demoModal.closeLabel}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 text-slate-300 transition-colors duration-150 hover:border-white/30 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="relative aspect-video w-full bg-black">
          {videoErrored ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-center">
              <p className="px-6 text-sm font-medium text-slate-300">{dict.marketing.hero.demoComingSoon}</p>
            </div>
          ) : (
            <video
              key={videoLocale}
              ref={videoRef}
              src={currentVideoUrl}
              controls
              playsInline
              autoPlay
              onError={() => setVideoErrored(true)}
              className="h-full w-full object-cover"
            />
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 border-t border-white/10 bg-slate-950/60 px-5 py-4">
          {DEMO_VIDEO_LANGUAGE_TABS.map((tab) => (
            <button
              key={tab.locale}
              type="button"
              onClick={() => setVideoLocale(tab.locale)}
              className={cn(
                "rounded-full border px-4 py-2 text-xs font-semibold transition-colors duration-150",
                videoLocale === tab.locale
                  ? "border-emerald-400 bg-emerald-500/20 text-emerald-300"
                  : "border-white/10 text-slate-300 hover:border-white/30 hover:text-white",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
