"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX, X } from "lucide-react";
import { cn } from "../../../lib/cn";
import { getAmbientTrackUrl, getDemoVideoUrl, getNarrationAudioUrl } from "../../../lib/media/videoFactory";
import type { LanguageDictionary, Locale } from "../../../utils/languages";
import { ProductTourAnimation } from "./product-tour-animation";

const DEMO_VIDEO_LANGUAGE_TABS: { locale: Locale; label: string }[] = [
  { locale: "en", label: "🇺🇸 English (Default)" },
  { locale: "es", label: "🇲🇽 Español" },
  { locale: "fr", label: "🇨🇦 Français" },
];

function releaseMediaElement(element: HTMLMediaElement | null) {
  if (!element) return;
  element.pause();
  element.currentTime = 0;
  element.removeAttribute("src");
  element.load();
}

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
  const [muted, setMuted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const ambientRef = useRef<HTMLAudioElement>(null);
  const narrationRef = useRef<HTMLAudioElement>(null);

  const currentVideoUrl = getDemoVideoUrl(videoLocale);
  const currentNarrationUrl = getNarrationAudioUrl(videoLocale);
  const ambientTrackUrl = getAmbientTrackUrl();
  const showAnimation = videoErrored;

  useEffect(() => {
    if (open) {
      setVideoLocale("en");
      setVideoErrored(false);
    }
  }, [open]);

  function stopAndReleaseAllMedia() {
    releaseMediaElement(videoRef.current);
    releaseMediaElement(ambientRef.current);
    releaseMediaElement(narrationRef.current);
  }

  function handleClose() {
    stopAndReleaseAllMedia();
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
  useEffect(() => stopAndReleaseAllMedia, []);

  // Drive the ambient + narration audio beds only while the animated fallback is on screen —
  // a real <video> asset carries its own baked-in audio track.
  useEffect(() => {
    if (!open || !showAnimation) {
      releaseMediaElement(ambientRef.current);
      releaseMediaElement(narrationRef.current);
      return;
    }
    const ambient = ambientRef.current;
    const narration = narrationRef.current;
    if (ambient) {
      ambient.currentTime = 0;
      void ambient.play().catch(() => undefined);
    }
    if (narration) {
      narration.currentTime = 0;
      void narration.play().catch(() => undefined);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, showAnimation, videoLocale]);

  useEffect(() => {
    if (ambientRef.current) ambientRef.current.muted = muted;
    if (narrationRef.current) narrationRef.current.muted = muted;
  }, [muted]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 p-4 backdrop-blur-xl"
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
          <div className="flex items-center gap-2">
            {showAnimation && (
              <button
                type="button"
                onClick={() => setMuted((current) => !current)}
                aria-label={muted ? dict.marketing.demoModal.unmuteLabel : dict.marketing.demoModal.muteLabel}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 text-slate-300 transition-colors duration-150 hover:border-white/30 hover:text-white"
              >
                {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
            )}
            <button
              type="button"
              onClick={handleClose}
              aria-label={dict.marketing.demoModal.closeLabel}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 text-slate-300 transition-colors duration-150 hover:border-white/30 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="relative aspect-video w-full bg-black">
          {showAnimation ? (
            <ProductTourAnimation locale={videoLocale} dict={dict} active={open && showAnimation} />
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
          <audio ref={ambientRef} key={`ambient-${ambientTrackUrl}`} src={ambientTrackUrl} loop preload="auto" />
          <audio ref={narrationRef} key={`narration-${videoLocale}`} src={currentNarrationUrl} preload="auto" />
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
