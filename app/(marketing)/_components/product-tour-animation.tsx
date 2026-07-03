"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Clock,
  Database,
  Flame,
  Gauge,
  Globe2,
  Hash,
  Lock,
  MapPin,
  MessageCircle,
  MessagesSquare,
  PencilLine,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Table2,
  TrendingUp,
  Users,
  Volume2,
  VolumeX,
  X,
  Zap,
} from "lucide-react";
import { cn } from "../../../lib/cn";
import { buildNarrationScript, getAmbientTrackUrl, getNarrationAudioUrl } from "../../../lib/media/videoFactory";
import { getDictionary, type LanguageDictionary, type Locale } from "../../../utils/languages";

type DemoScenes = LanguageDictionary["marketing"]["demoModal"]["scenes"];

const DEMO_LANGUAGE_TABS: { locale: Locale; label: string }[] = [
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

/**
 * Inline, self-contained cinematic product tour. Replaces the marketing hero
 * section in place (no overlay/dialog) when "Watch Demo" is clicked, and owns
 * its own tri-language switcher so every label — not just the narration audio
 * track — updates when a language tab is selected.
 */
export function ProductTourAnimation({ active, onClose }: { active: boolean; onClose: () => void }) {
  const [locale, setLocale] = useState<Locale>("en");
  const [muted, setMuted] = useState(false);
  const [sceneIndex, setSceneIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const rafRef = useRef<number | null>(null);
  const ambientRef = useRef<HTMLAudioElement>(null);
  const narrationRef = useRef<HTMLAudioElement>(null);

  const dict = getDictionary(locale);
  const scenes = buildNarrationScript(locale);
  const scenesDict = dict.marketing.demoModal.scenes;

  function stopAndReleaseAllMedia() {
    releaseMediaElement(ambientRef.current);
    releaseMediaElement(narrationRef.current);
  }

  function handleClose() {
    stopAndReleaseAllMedia();
    onClose();
  }

  useEffect(() => {
    if (!active) return;
    setLocale("en");
    setMuted(false);
    setSceneIndex(0);
    setProgress(0);
  }, [active]);

  useEffect(() => {
    if (!active) return;
    setSceneIndex(0);
    setProgress(0);
  }, [active, locale]);

  useEffect(() => {
    if (!active) return;
    const scene = scenes[sceneIndex];
    const durationMs = scene.durationSeconds * 1000;
    const startedAt = performance.now();

    function tick(now: number) {
      const elapsed = now - startedAt;
      const nextProgress = Math.min(elapsed / durationMs, 1);
      setProgress(nextProgress);
      if (nextProgress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setSceneIndex((current) => (current + 1) % scenes.length);
      }
    }
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, sceneIndex, locale]);

  useEffect(() => {
    if (!active) {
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
  }, [active, locale]);

  useEffect(() => {
    if (ambientRef.current) ambientRef.current.muted = muted;
    if (narrationRef.current) narrationRef.current.muted = muted;
  }, [muted]);

  // Belt-and-suspenders cleanup in case the component unmounts without a close click.
  useEffect(() => stopAndReleaseAllMedia, []);

  useEffect(() => {
    if (!active) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") handleClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  if (!active) return null;

  const scene = scenes[sceneIndex];
  const revealEnd = 0.72;
  const revealRatio = Math.min(progress / revealEnd, 1);
  const typedNarration = scene.narration.slice(0, Math.floor(revealRatio * scene.narration.length));
  const narrationDone = revealRatio >= 1;

  return (
    <div
      role="region"
      aria-label={dict.marketing.demoModal.title}
      className="animate-fade-in-up mx-auto w-full max-w-5xl overflow-hidden rounded-2xl border border-emerald-400/20 bg-slate-950/90 shadow-2xl shadow-emerald-500/10 backdrop-blur-xl"
    >
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
        <p className="truncate text-sm font-medium text-slate-100">{dict.marketing.demoModal.title}</p>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setMuted((current) => !current)}
            aria-label={muted ? dict.marketing.demoModal.unmuteLabel : dict.marketing.demoModal.muteLabel}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 text-slate-300 transition-colors duration-150 hover:border-white/30 hover:text-white"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={handleClose}
            className="flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold text-emerald-300 transition-colors duration-150 hover:border-emerald-400 hover:bg-emerald-500/20 hover:text-emerald-200"
          >
            <X className="h-3.5 w-3.5" />
            {dict.marketing.demoModal.closeDemoLabel}
          </button>
        </div>
      </div>

      <div className="relative aspect-video w-full bg-slate-950 bg-[linear-gradient(rgba(16,185,129,0.07)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,0.07)_1px,transparent_1px)] bg-[size:28px_28px]">
        <div className="flex h-full w-full flex-col bg-gradient-to-b from-transparent via-slate-950/40 to-slate-950/80">
          <div className="h-1 w-full bg-white/10">
            <div
              className="h-full bg-emerald-400 transition-[width] duration-150 ease-linear"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
          <div className="flex flex-1 items-center justify-center px-6 py-6">
            {scene.id === "form-submission" && <RevenueLeakScene t={scenesDict.intake} progress={progress} />}
            {scene.id === "ai-enrichment" && <EnrichmentScene t={scenesDict.enrichment} progress={progress} />}
            {scene.id === "lead-score" && <ScoringScene t={scenesDict.scoring} progress={progress} />}
            {scene.id === "cross-platform-push" && <DispatchScene t={scenesDict.broadcast} progress={progress} />}
            {scene.id === "pricing-close" && <ScalingScene t={scenesDict.closing} progress={progress} />}
          </div>
          <div className="flex items-center justify-center gap-1.5 pb-2">
            {scenes.map((s, i) => (
              <span
                key={s.id}
                className={cn(
                  "h-1.5 w-1.5 rounded-full transition-colors duration-300",
                  i === sceneIndex ? "bg-emerald-400" : "bg-white/20",
                )}
              />
            ))}
          </div>
          <p
            className="min-h-[3.5rem] px-6 pb-5 text-left font-mono text-[11px] leading-relaxed text-emerald-300/90 sm:text-xs"
            aria-live="polite"
          >
            <span className="mr-1.5 select-none text-emerald-500">{">"}</span>
            {typedNarration}
            {!narrationDone && (
              <span className="ml-0.5 inline-block h-3 w-[2px] animate-pulse bg-emerald-400 align-middle" />
            )}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 border-t border-white/10 bg-slate-950/60 px-5 py-4">
        {DEMO_LANGUAGE_TABS.map((tab) => (
          <button
            key={tab.locale}
            type="button"
            onClick={() => setLocale(tab.locale)}
            className={cn(
              "rounded-full border px-4 py-2 text-xs font-semibold transition-colors duration-150",
              locale === tab.locale
                ? "border-emerald-400 bg-emerald-500/20 text-emerald-300"
                : "border-white/10 text-slate-300 hover:border-white/30 hover:text-white",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <audio ref={ambientRef} key={`ambient-${getAmbientTrackUrl()}`} src={getAmbientTrackUrl()} loop preload="auto" />
      <audio ref={narrationRef} key={`narration-${locale}`} src={getNarrationAudioUrl(locale)} preload="auto" />
    </div>
  );
}

function RevenueLeakScene({ t, progress }: { t: DemoScenes["intake"]; progress: number }) {
  // Sweeps 0 -> 8:00 across the scene, well past the 5-minute danger line the script warns about.
  const manualSeconds = Math.floor(progress * 480);
  const manualPastThreshold = manualSeconds >= 300;
  const manualDisplay = `${String(Math.floor(manualSeconds / 60)).padStart(2, "0")}:${String(manualSeconds % 60).padStart(2, "0")}`;
  const aiCaptured = progress > 0.08;

  return (
    <div className="flex w-full max-w-md flex-col items-center">
      <div className="mb-3 flex items-center gap-2 text-emerald-300">
        <Clock className="h-5 w-5" />
        <p className="text-sm font-semibold text-white">{t.title}</p>
      </div>
      <p className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-slate-500">{t.timerLabel}</p>
      <div className="grid w-full grid-cols-2 gap-3">
        <div className="flex flex-col items-center rounded-xl border border-red-500/20 bg-white/5 p-4 shadow-xl backdrop-blur">
          <span className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-slate-400">{t.manualLabel}</span>
          <span
            className={cn(
              "font-mono text-2xl font-bold tabular-nums sm:text-3xl",
              manualPastThreshold ? "animate-pta-flash-red text-red-400" : "text-slate-200",
            )}
          >
            {manualDisplay}
          </span>
          {manualPastThreshold && (
            <span className="mt-2 flex items-center gap-1 text-[10px] font-semibold text-red-400">
              <AlertTriangle className="h-3 w-3" />
              {t.leadsLostLabel}
            </span>
          )}
        </div>
        <div className="flex flex-col items-center rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-4 shadow-xl backdrop-blur">
          <span className="mb-2 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-emerald-300">
            <Zap className="h-3 w-3" />
            {t.aiLabel}
          </span>
          <span className="font-mono text-2xl font-bold tabular-nums text-emerald-300 sm:text-3xl">00:00</span>
          {aiCaptured && (
            <span className="mt-2 flex items-center gap-1 text-[10px] font-semibold text-emerald-300">
              <CheckCircle2 className="h-3 w-3" />
              {t.capturedLabel}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function EnrichmentScene({ t, progress }: { t: DemoScenes["enrichment"]; progress: number }) {
  const revenue = Math.floor(Math.min(progress / 0.85, 1) * 4_200_000);
  const chips = [
    { icon: TrendingUp, label: t.revenueLabel, value: `$${revenue.toLocaleString()}`, threshold: 0.25, from: "-translate-x-6" },
    { icon: Users, label: t.employeesLabel, value: "128", threshold: 0.45, from: "translate-x-6" },
    { icon: MapPin, label: t.locationLabel, value: "Austin, TX", threshold: 0.65, from: "translate-y-4" },
  ];

  return (
    <div className="w-full max-w-sm rounded-xl border border-white/10 bg-white/5 p-5 shadow-xl backdrop-blur">
      <div className="mb-4 flex items-center gap-2 text-emerald-300">
        <Database className="h-5 w-5" />
        <p className="text-sm font-semibold text-white">{t.title}</p>
      </div>
      <div className="mb-4 flex items-center gap-3 rounded-lg border border-white/10 bg-slate-950/50 p-3">
        <Building2 className="h-8 w-8 text-slate-300" />
        <div>
          <p className="text-sm font-medium text-white">{t.companyLabel}</p>
          <p className="text-xs text-slate-400">Acme Corp · SaaS</p>
        </div>
      </div>
      <div className="space-y-2">
        {chips.map(({ icon: Icon, label, value, threshold, from }) => {
          const landed = progress > threshold;
          return (
            <div
              key={label}
              className={cn(
                "flex items-center justify-between rounded-lg border border-emerald-400/30 bg-emerald-500/10 p-2.5 transition-all duration-500",
                landed ? "translate-x-0 translate-y-0 opacity-100" : cn(from, "opacity-0"),
              )}
            >
              <span className="flex items-center gap-2 text-xs text-emerald-200">
                <Icon className="h-3.5 w-3.5" />
                {label}
              </span>
              <span className="font-mono text-xs font-semibold text-emerald-300">{value}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ScoringScene({ t, progress }: { t: DemoScenes["scoring"]; progress: number }) {
  const score = Math.floor(Math.min(progress / 0.85, 1) * 85);
  const isHot = score >= 80;
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - score / 100);
  const thresholdOffset = circumference * (1 - 80 / 100);

  return (
    <div className="flex w-full max-w-sm flex-col items-center rounded-xl border border-white/10 bg-white/5 p-6 shadow-xl backdrop-blur">
      <div className="mb-1 flex items-center gap-2 text-emerald-300">
        <Gauge className="h-5 w-5" />
        <p className="text-sm font-semibold text-white">{t.title}</p>
      </div>
      <p className="mb-4 text-[10px] font-semibold uppercase tracking-widest text-slate-500">{t.thresholdLabel}</p>
      <div className="relative h-32 w-32">
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
          <circle cx="50" cy="50" r={radius} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" />
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="rgba(251,146,60,0.7)"
            strokeWidth="3"
            strokeDasharray={`2.5 ${circumference - 2.5}`}
            strokeDashoffset={thresholdOffset}
          />
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke={isHot ? "#34d399" : "#94a3b8"}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-[stroke-dashoffset] duration-150 ease-linear"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-3xl font-bold text-white">{score}</span>
        </div>
      </div>
      <span
        className={cn(
          "animate-fade-in-up mt-4 flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
          isHot ? "bg-orange-500/20 text-orange-300" : "bg-slate-500/20 text-slate-300",
        )}
      >
        {isHot ? <Flame className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
        {isHot ? t.hotLabel : t.nurtureLabel}
      </span>
    </div>
  );
}

function DispatchScene({ t, progress }: { t: DemoScenes["broadcast"]; progress: number }) {
  const channels = [
    { icon: MessageCircle, label: t.smsLabel, threshold: 0.15 },
    { icon: MessagesSquare, label: t.whatsappLabel, threshold: 0.32 },
    { icon: Hash, label: t.slackLabel, threshold: 0.49 },
  ];
  const phoneActive = progress > 0.08;

  return (
    <div className="w-full max-w-md">
      <div className="mb-5 flex items-center justify-center gap-2 text-emerald-300">
        <Sparkles className="h-5 w-5" />
        <p className="text-sm font-semibold text-white">{t.title}</p>
      </div>
      <div className="flex items-center justify-center gap-6">
        <div className="flex flex-col items-center gap-2">
          <div
            className={cn(
              "flex h-28 w-16 flex-col items-center rounded-2xl border-2 border-white/15 bg-slate-950/70 p-1.5 shadow-xl",
              phoneActive && "animate-pta-vibrate",
            )}
          >
            <div className="mb-1 h-1 w-4 shrink-0 rounded-full bg-white/20" />
            <div
              className={cn(
                "flex w-full flex-1 flex-col items-center justify-center rounded-lg transition-colors duration-300",
                phoneActive ? "bg-emerald-500/20" : "bg-white/5",
              )}
            >
              <Smartphone className={cn("h-5 w-5", phoneActive ? "text-emerald-300" : "text-slate-600")} />
            </div>
          </div>
          <span className="text-center text-[10px] font-medium text-slate-400">{t.phoneLabel}</span>
          {phoneActive && (
            <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-center text-[9px] font-semibold text-emerald-300">
              {t.bannerLabel}
            </span>
          )}
        </div>
        <div className="flex flex-col gap-2.5">
          {channels.map(({ icon: Icon, label, threshold }) => {
            const fired = progress > threshold;
            const delivered = progress > threshold + 0.3;
            return (
              <div
                key={label}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg border border-white/10 bg-white/5 px-3 py-2 transition-all duration-300",
                  fired ? "translate-x-0 opacity-100" : "translate-x-2 opacity-0",
                )}
              >
                <Icon className={cn("h-4 w-4", fired ? "text-emerald-300" : "text-slate-500")} />
                <span className="text-xs text-slate-200">{label}</span>
                {delivered && <CheckCircle2 className="ml-auto h-3.5 w-3.5 text-emerald-400" />}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function ScalingScene({ t, progress }: { t: DemoScenes["closing"]; progress: number }) {
  const rows = ["Acme Corp", "Nimbus Realty", "Vertex Legal"];
  const visibleRows = Math.min(Math.floor(progress / 0.3) + 1, rows.length);
  const mapLit = progress > 0.35;
  const priceIn = progress > 0.55;

  return (
    <div className="w-full max-w-lg">
      <div className="mb-4 flex items-center justify-center gap-2 text-emerald-300">
        <ShieldCheck className="h-5 w-5" />
        <p className="text-sm font-semibold text-white">{t.title}</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-white/10 bg-white/5 p-3 shadow-xl backdrop-blur">
          <div className="mb-2 flex items-center gap-1.5 text-slate-300">
            <Table2 className="h-3.5 w-3.5" />
            <span className="text-[10px] font-semibold uppercase tracking-wide">{t.adminLabel}</span>
          </div>
          <div className="space-y-1.5">
            {rows.map((row, i) => (
              <div
                key={row}
                className={cn(
                  "flex items-center justify-between rounded-md bg-slate-950/50 px-2 py-1.5 text-[10px] text-slate-300 transition-opacity duration-300",
                  i < visibleRows ? "opacity-100" : "opacity-0",
                )}
              >
                <span>{row}</span>
                <PencilLine className="h-3 w-3 text-emerald-400" />
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 p-3 shadow-xl backdrop-blur">
          <div className="mb-2 flex items-center gap-1.5 text-slate-300">
            <Globe2 className="h-3.5 w-3.5" />
            <span className="text-[10px] font-semibold uppercase tracking-wide">{t.telemetryLabel}</span>
          </div>
          <div className="flex h-16 items-center justify-center rounded-md bg-slate-950/50">
            <Globe2 className={cn("h-9 w-9 transition-colors duration-500", mapLit ? "text-emerald-400" : "text-slate-700")} />
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-center gap-1.5 text-[10px] font-medium text-slate-400">
        <Lock className="h-3 w-3 text-emerald-400" />
        {t.isolationLabel}
      </div>
      <div
        className={cn(
          "mx-auto mt-3 flex w-fit items-center gap-1.5 rounded-full bg-emerald-500 px-5 py-2 text-sm font-bold text-white shadow-lg shadow-emerald-500/30 transition-all duration-500",
          priceIn ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
        )}
      >
        <Sparkles className="h-3.5 w-3.5" />
        {t.ctaLabel}
      </div>
    </div>
  );
}
