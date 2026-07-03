"use client";

import { useEffect, useRef, useState } from "react";
import {
  BellRing,
  Building2,
  CheckCircle2,
  ClipboardList,
  Database,
  Flame,
  Gauge,
  MessageCircle,
  MessagesSquare,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { cn } from "../../../lib/cn";
import { buildNarrationScript } from "../../../lib/media/videoFactory";
import type { LanguageDictionary, Locale } from "../../../utils/languages";

type DemoScenes = LanguageDictionary["marketing"]["demoModal"]["scenes"];

const SAMPLE_NAME: Record<Locale, string> = {
  en: "Jordan Lee",
  es: "Jordan López",
  fr: "Jordan Tremblay",
};

const SAMPLE_EMAIL = "jordan@acme.com";

export function ProductTourAnimation({
  locale,
  dict,
  active,
}: {
  locale: Locale;
  dict: LanguageDictionary;
  active: boolean;
}) {
  const scenes = buildNarrationScript(locale);
  const [sceneIndex, setSceneIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const rafRef = useRef<number | null>(null);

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
  }, [active, sceneIndex]);

  if (!active) return null;

  const scene = scenes[sceneIndex];
  const scenesDict = dict.marketing.demoModal.scenes;

  return (
    <div className="flex h-full w-full flex-col bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900">
      <div className="h-1 w-full bg-white/10">
        <div
          className="h-full bg-emerald-400 transition-[width] duration-150 ease-linear"
          style={{ width: `${progress * 100}%` }}
        />
      </div>
      <div className="flex flex-1 items-center justify-center px-6 py-8">
        {scene.id === "form-submission" && (
          <IntakeScene t={scenesDict.intake} locale={locale} progress={progress} />
        )}
        {scene.id === "ai-enrichment" && <EnrichmentScene t={scenesDict.enrichment} progress={progress} />}
        {scene.id === "lead-score" && <ScoringScene t={scenesDict.scoring} progress={progress} />}
        {scene.id === "cross-platform-push" && <BroadcastScene t={scenesDict.broadcast} progress={progress} />}
        {scene.id === "pricing-close" && <ClosingScene t={scenesDict.closing} progress={progress} />}
      </div>
      <div className="flex items-center justify-center gap-1.5 pb-3">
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
      <p className="px-6 pb-6 text-center text-xs text-slate-400" aria-live="polite">
        {scene.narration}
      </p>
    </div>
  );
}

function IntakeScene({
  t,
  locale,
  progress,
}: {
  t: DemoScenes["intake"];
  locale: Locale;
  progress: number;
}) {
  const name = SAMPLE_NAME[locale];
  const nameProgress = Math.min(progress / 0.55, 1);
  const typedName = name.slice(0, Math.floor(nameProgress * name.length));
  const emailProgress = Math.max(Math.min((progress - 0.5) / 0.4, 1), 0);
  const typedEmail = SAMPLE_EMAIL.slice(0, Math.floor(emailProgress * SAMPLE_EMAIL.length));
  const submitted = progress > 0.92;

  return (
    <div className="w-full max-w-sm rounded-xl border border-white/10 bg-white/5 p-5 shadow-xl backdrop-blur">
      <div className="mb-4 flex items-center gap-2 text-emerald-300">
        <ClipboardList className="h-5 w-5" />
        <p className="text-sm font-semibold text-white">{t.title}</p>
      </div>
      <label className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-slate-400">
        {t.nameLabel}
      </label>
      <div className="mb-3 flex h-9 items-center rounded-md border border-white/10 bg-slate-950/50 px-3 text-sm text-white">
        {typedName}
        {nameProgress > 0 && nameProgress < 1 && (
          <span className="ml-0.5 inline-block h-4 w-px animate-pulse bg-emerald-400" />
        )}
      </div>
      <label className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-slate-400">
        {t.emailLabel}
      </label>
      <div className="mb-4 flex h-9 items-center rounded-md border border-white/10 bg-slate-950/50 px-3 text-sm text-white">
        {typedEmail}
        {emailProgress > 0 && emailProgress < 1 && (
          <span className="ml-0.5 inline-block h-4 w-px animate-pulse bg-emerald-400" />
        )}
      </div>
      <div
        className={cn(
          "flex h-9 items-center justify-center gap-1.5 rounded-md text-sm font-semibold transition-colors duration-300",
          submitted ? "bg-emerald-500 text-white" : "bg-emerald-500/20 text-emerald-300",
        )}
      >
        {submitted && <CheckCircle2 className="h-4 w-4" />}
        {t.submitLabel}
      </div>
    </div>
  );
}

function EnrichmentScene({ t, progress }: { t: DemoScenes["enrichment"]; progress: number }) {
  const revenue = Math.floor(Math.min(progress / 0.85, 1) * 4_200_000);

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
      <div
        className={cn(
          "flex items-center justify-between rounded-lg border border-emerald-400/30 bg-emerald-500/10 p-3 transition-all duration-500",
          progress > 0.3 ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
        )}
      >
        <span className="flex items-center gap-2 text-sm text-emerald-200">
          <TrendingUp className="h-4 w-4" />
          {t.revenueLabel}
        </span>
        <span className="font-mono text-sm font-semibold text-emerald-300">${revenue.toLocaleString()}</span>
      </div>
    </div>
  );
}

function ScoringScene({ t, progress }: { t: DemoScenes["scoring"]; progress: number }) {
  const score = Math.floor(Math.min(progress / 0.85, 1) * 92);
  const isHot = score >= 80;
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - score / 100);

  return (
    <div className="flex w-full max-w-sm flex-col items-center rounded-xl border border-white/10 bg-white/5 p-6 shadow-xl backdrop-blur">
      <div className="mb-4 flex items-center gap-2 text-emerald-300">
        <Gauge className="h-5 w-5" />
        <p className="text-sm font-semibold text-white">{t.title}</p>
      </div>
      <div className="relative h-32 w-32">
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
          <circle cx="50" cy="50" r={radius} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" />
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke={isHot ? "#34d399" : "#38bdf8"}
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
      {isHot && (
        <span className="animate-fade-in-up mt-4 flex items-center gap-1.5 rounded-full bg-orange-500/20 px-3 py-1 text-xs font-semibold text-orange-300">
          <Flame className="h-3.5 w-3.5" />
          {t.hotLabel}
        </span>
      )}
    </div>
  );
}

function BroadcastScene({ t, progress }: { t: DemoScenes["broadcast"]; progress: number }) {
  const channels = [
    { icon: BellRing, label: t.pushLabel, threshold: 0.15 },
    { icon: MessageCircle, label: t.smsLabel, threshold: 0.3 },
    { icon: MessagesSquare, label: t.whatsappLabel, threshold: 0.45 },
  ];

  return (
    <div className="w-full max-w-sm rounded-xl border border-white/10 bg-white/5 p-5 shadow-xl backdrop-blur">
      <div className="mb-5 flex items-center gap-2 text-emerald-300">
        <Sparkles className="h-5 w-5" />
        <p className="text-sm font-semibold text-white">{t.title}</p>
      </div>
      <div className="flex items-center justify-around">
        {channels.map(({ icon: Icon, label, threshold }) => {
          const fired = progress > threshold;
          const delivered = progress > threshold + 0.35;
          return (
            <div key={label} className="flex flex-col items-center gap-2">
              <div className="relative flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-slate-950/50">
                {fired && !delivered && (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400/40" />
                )}
                <Icon
                  className={cn(
                    "h-5 w-5 transition-colors duration-300",
                    fired ? "text-emerald-300" : "text-slate-500",
                  )}
                />
              </div>
              <span className="text-[11px] font-medium text-slate-300">{label}</span>
              {delivered && (
                <span className="flex items-center gap-1 text-[10px] text-emerald-400">
                  <CheckCircle2 className="h-3 w-3" />
                  {t.sentLabel}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ClosingScene({ t, progress }: { t: DemoScenes["closing"]; progress: number }) {
  return (
    <div className="flex w-full max-w-sm flex-col items-center rounded-xl border border-emerald-400/20 bg-gradient-to-b from-emerald-500/10 to-transparent p-6 text-center shadow-xl backdrop-blur">
      <Sparkles
        className={cn(
          "mb-3 h-8 w-8 text-emerald-300 transition-transform duration-700",
          progress > 0.1 ? "scale-100" : "scale-0",
        )}
      />
      <p className="text-lg font-bold text-white">{t.title}</p>
      <p className="mt-1 text-sm text-slate-300">{t.subtitle}</p>
      <span
        className={cn(
          "mt-5 rounded-full bg-emerald-500 px-5 py-2 text-sm font-bold text-white shadow-lg shadow-emerald-500/30 transition-all duration-500",
          progress > 0.3 ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
        )}
      >
        {t.ctaLabel}
      </span>
    </div>
  );
}
