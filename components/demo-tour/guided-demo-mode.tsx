"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "../../lib/cn";
import type { LanguageDictionary, Locale } from "../../utils/languages";
import { DemoPortal } from "./demo-portal";
import { DemoTour, type DemoTourStepMeta } from "./demo-tour";
import { DemoCapabilityGrid } from "./demo-capability-grid";
import { DemoWorkflowDiagram } from "./demo-workflow-diagram";
import { DemoCtaButtons } from "./demo-cta-buttons";
import { DemoScene } from "../demo-showcase/demo-scene";
import { DemoSubtitle } from "../demo-showcase/demo-subtitle";
import { DemoNarration, type DemoNarrationHandle } from "../demo-showcase/demo-narration";
import { estimateNarrationDurationMs } from "../demo-showcase/use-speech-narration";
import { useBackgroundMusic } from "../demo-showcase/use-background-music";
import { DemoControls, SPEED_STEPS } from "../demo-showcase/demo-controls";
import { DemoLanguageSelector } from "../demo-showcase/demo-language-selector";
import { DemoStepIndicator } from "../demo-showcase/demo-step-indicator";

// This mirrors "Watch Demo" (components/demo-showcase) for chrome, layout, narration,
// subtitles, and music — same modal shell, same DemoScene/DemoControls/DemoNarration/
// useBackgroundMusic pipeline, same 0.5s easeOut transition timing throughout. The shell
// itself never unmounts: it's a single persistent `motion.div` that morphs (via Framer's
// `layout` animation, at the same timing as everything else) between the boxed video-frame
// size and full-viewport. Full-viewport is only needed for the handful of tour steps that
// spotlight a live, real dashboard element — a fixed-size frame can't show that. Every other
// moment (including the tour's own welcome/final beats, which have no live target) renders
// inside the exact same boxed DemoScene shell as the rest, so almost the whole tour is
// pixel-identical to Watch Demo; only those specific spotlight steps expand out to point at
// the real page, then morph back.
type Phase = "problem" | "solution" | "how-it-works" | "tour" | "benefits" | "cta";

const PHASE_ORDER: Phase[] = ["problem", "solution", "how-it-works", "tour", "benefits", "cta"];
const TOUR_PHASE_INDEX = PHASE_ORDER.indexOf("tour");
const NARRATION_MUTE_STORAGE_KEY = "demoNarrationMuted";
const SHELL_TRANSITION = { duration: 0.5, ease: "easeOut" } as const;

const DEFAULT_TOUR_META: DemoTourStepMeta = {
  title: "",
  body: "",
  current: 1,
  total: 1,
  hasTarget: false,
  isFinal: false,
  isFirstStep: true,
  welcomeMatrix: [],
  goNext: () => {},
  goPrevious: () => {},
};

function readStoredNarrationMuted(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(NARRATION_MUTE_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function getPhaseFloorMs(phase: Phase): number {
  return phase === "how-it-works" || phase === "benefits" ? 16000 : 13000;
}

interface PhaseContent {
  title: string;
  subtitle?: string;
  node: React.ReactNode;
}

function getPhaseContent(phase: Exclude<Phase, "tour">, dict: LanguageDictionary, locale: Locale): PhaseContent {
  const t = dict.demoTour;
  switch (phase) {
    case "problem":
      return { title: t.intro.problem.title, subtitle: t.intro.problem.subtitle, node: null };
    case "solution":
      return {
        title: t.intro.solution.title,
        subtitle: t.intro.solution.subtitle,
        node: <DemoCapabilityGrid capabilities={t.intro.solution.capabilities} />,
      };
    case "how-it-works":
      return {
        title: t.intro.howItWorks.title,
        node: <DemoWorkflowDiagram steps={t.intro.howItWorks.steps} />,
      };
    case "benefits":
      return {
        title: t.benefits.title,
        node: (
          <ul className="mx-auto mt-2 max-w-md space-y-3 text-left">
            {t.benefits.items.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                <span className="text-sm text-slate-200 sm:text-base">{item}</span>
              </li>
            ))}
          </ul>
        ),
      };
    case "cta":
      return {
        title: t.cta.title,
        subtitle: t.cta.subtitle,
        node: (
          <DemoCtaButtons
            requestDemoLabel={t.cta.requestDemo}
            contactSalesLabel={t.cta.contactSales}
            startTrialLabel={t.cta.startTrial}
            backToHomeLabel={t.cta.backToHome}
            dict={dict}
            locale={locale}
          />
        ),
      };
  }
}

function getPhaseNarration(phase: Phase, dict: LanguageDictionary, tourNarration: string): string {
  const t = dict.demoTour;
  switch (phase) {
    case "problem":
      return t.intro.problem.narration;
    case "solution":
      return t.intro.solution.narration;
    case "how-it-works":
      return t.intro.howItWorks.narration;
    case "tour":
      return tourNarration;
    case "benefits":
      return t.benefits.narration;
    case "cta":
      return t.cta.narration;
  }
}

interface GuidedDemoModeProps {
  open: boolean;
  onClose: () => void;
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  dict: LanguageDictionary;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  firstLeadId: string | null;
  basePath?: string;
}

export function GuidedDemoMode(props: GuidedDemoModeProps) {
  // Only mounts the narration/music engine while actually open — same lifecycle
  // as Watch Demo's DemoPlayer, which is only ever instantiated inside an open modal.
  if (!props.open) return null;
  return <GuidedDemoModeContent {...props} />;
}

function GuidedDemoModeContent({
  onClose,
  locale,
  onLocaleChange,
  dict,
  isAdmin,
  isSuperAdmin,
  firstLeadId,
  basePath = "/dashboard",
}: Omit<GuidedDemoModeProps, "open">) {
  const containerRef = useRef<HTMLDivElement>(null);
  const narrationRef = useRef<DemoNarrationHandle>(null);
  const sceneStartRef = useRef<number>(Date.now());

  const [phase, setPhase] = useState<Phase>("problem");
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(readStoredNarrationMuted);
  const [rate, setRate] = useState(1);
  const [progress, setProgress] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [tourMeta, setTourMeta] = useState<DemoTourStepMeta>(DEFAULT_TOUR_META);

  const phaseIndex = PHASE_ORDER.indexOf(phase);
  const isTourPhase = phase === "tour";
  // Boxed (Watch-Demo-identical shell) except for the moment a real spotlight target is live.
  const isBoxed = !isTourPhase || !tourMeta.hasTarget;
  const currentNarration = getPhaseNarration(phase, dict, tourMeta.body);
  const music = useBackgroundMusic({ playing });

  const goToPhase = useCallback((target: Phase) => {
    sceneStartRef.current = Date.now();
    setProgress(0);
    setPlaying(true);
    setPhase(target);
  }, []);

  const handlePhaseNarrationEnd = useCallback(() => {
    setPhase((previous) => {
      if (previous === "tour") return previous;
      const index = PHASE_ORDER.indexOf(previous);
      if (index >= PHASE_ORDER.length - 1) return previous;
      sceneStartRef.current = Date.now();
      setProgress(0);
      return PHASE_ORDER[index + 1];
    });
  }, []);

  useEffect(() => {
    if (!playing || isTourPhase) return;
    const estimated = estimateNarrationDurationMs(currentNarration, rate);
    const durationMs = Math.max(estimated, getPhaseFloorMs(phase));
    const interval = window.setInterval(() => {
      setProgress(Math.min(1, (Date.now() - sceneStartRef.current) / durationMs));
    }, 200);
    return () => window.clearInterval(interval);
  }, [playing, isTourPhase, currentNarration, rate, phase]);

  useEffect(() => {
    if (!isTourPhase) return;
    setProgress(tourMeta.total > 0 ? tourMeta.current / tourMeta.total : 0);
  }, [isTourPhase, tourMeta]);

  useEffect(() => {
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
  }, [onClose]);

  useEffect(() => {
    function handleFullscreenChange() {
      setFullscreen(document.fullscreenElement === containerRef.current);
    }
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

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

  function handleTogglePlay() {
    const next = !playing;
    setPlaying(next);
    if (next) narrationRef.current?.resume();
    else narrationRef.current?.pause();
  }

  function handleReplay() {
    const wasAlreadyFirstPhase = phase === "problem";
    goToPhase("problem");
    if (wasAlreadyFirstPhase) narrationRef.current?.restart();
  }

  function handleSkipIntro() {
    goToPhase("tour");
  }

  function handleToggleMute() {
    setMuted((previous) => {
      const next = !previous;
      try {
        window.sessionStorage.setItem(NARRATION_MUTE_STORAGE_KEY, String(next));
      } catch {
        // Session storage unavailable — mute state just won't persist.
      }
      return next;
    });
  }

  function handleCycleRate() {
    setRate((previous) => {
      const index = SPEED_STEPS.indexOf(previous);
      return SPEED_STEPS[(index + 1) % SPEED_STEPS.length];
    });
  }

  function handleLocaleChange(next: Locale) {
    onLocaleChange(next);
    goToPhase("problem");
  }

  function handleJump(index: number) {
    const target = PHASE_ORDER[index];
    if (target) goToPhase(target);
  }

  function renderBoxedContent() {
    if (isTourPhase) {
      return (
        <DemoScene
          key={tourMeta.isFinal ? "tour-final" : "tour-welcome"}
          sceneKey={`tour-${tourMeta.isFinal ? "final" : "welcome"}-${locale}`}
          title={tourMeta.title}
          subtitle={tourMeta.body}
        >
          {tourMeta.welcomeMatrix.length > 0 && (
            <ul className="mx-auto mt-2 max-w-md space-y-2 text-left text-sm text-slate-300">
              {tourMeta.welcomeMatrix.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-8 flex items-center justify-center gap-3">
            {!tourMeta.isFirstStep && (
              <button
                type="button"
                onClick={tourMeta.goPrevious}
                className="flex items-center gap-1 rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition-colors duration-200 hover:bg-slate-800"
              >
                <ChevronLeft className="h-4 w-4" />
                {dict.demoTour.previousButton}
              </button>
            )}
            <button
              type="button"
              onClick={tourMeta.goNext}
              className="flex items-center gap-1 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-400 px-5 py-2 text-sm font-semibold text-slate-950 shadow-[0_0_14px_rgba(16,185,129,0.45)] transition-all duration-200 hover:brightness-110"
            >
              {tourMeta.isFinal ? dict.demoTour.finishButton : dict.demoTour.nextButton}
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </DemoScene>
      );
    }

    const content = getPhaseContent(phase, dict, locale);
    return (
      <DemoScene key={phase} sceneKey={`${phase}-${locale}`} title={content.title} subtitle={content.subtitle}>
        {content.node}
      </DemoScene>
    );
  }

  return (
    <DemoPortal>
      <div ref={containerRef} className="fixed inset-0 z-[100]">
        {isTourPhase && (
          <DemoTour
            open
            onComplete={() => goToPhase("benefits")}
            locale={locale}
            dict={dict}
            isAdmin={isAdmin}
            isSuperAdmin={isSuperAdmin}
            firstLeadId={firstLeadId}
            basePath={basePath}
            onStepChange={setTourMeta}
          />
        )}

        <div
          className={cn(
            "absolute inset-0 flex items-center justify-center transition-colors duration-500",
            isBoxed ? "bg-white/70 backdrop-blur-md sm:p-6" : "pointer-events-none bg-transparent",
          )}
          onClick={isBoxed ? handleBackdropClick : undefined}
          role={isBoxed ? "dialog" : undefined}
          aria-modal={isBoxed ? true : undefined}
        >
          <motion.div
            layout
            transition={SHELL_TRANSITION}
            className={cn(
              "relative flex h-full w-full flex-col overflow-hidden shadow-2xl transition-colors duration-500",
              isBoxed
                ? "bg-slate-950 sm:aspect-video sm:h-auto sm:max-h-[90vh] sm:max-w-5xl sm:rounded-2xl sm:border sm:border-emerald-500/20"
                : "bg-transparent",
            )}
          >
            {isBoxed && (
              <div className="relative flex h-full w-full flex-col overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
                <div className="relative flex-1 overflow-y-auto">
                  <AnimatePresence mode="wait">{renderBoxedContent()}</AnimatePresence>
                </div>
              </div>
            )}
          </motion.div>
        </div>

        <DemoLanguageSelector locale={locale} onChange={handleLocaleChange} label={dict.watchDemo.languageLabel} />
        <DemoStepIndicator
          stepWord={dict.demoTour.stepWord}
          ofWord={dict.demoTour.ofWord}
          currentIndex={phaseIndex}
          segmentCount={PHASE_ORDER.length}
        />

        <button
          type="button"
          onClick={onClose}
          aria-label={dict.watchDemo.closeLabel}
          title={dict.watchDemo.closeLabel}
          className="absolute right-3 top-3 z-[120] flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/70 text-slate-300 transition-colors duration-200 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Hidden on "cta" — same rule Watch Demo uses for its own last scene, since that
            phase's plan cards/buttons are real content the caption box would otherwise cover. */}
        {phase !== "cta" && <DemoSubtitle text={currentNarration} sceneKey={`${phase}-${locale}`} />}

        <DemoNarration
          ref={narrationRef}
          text={currentNarration}
          locale={locale}
          rate={rate}
          muted={muted}
          onEnd={handlePhaseNarrationEnd}
        />

        <DemoControls
          dict={dict}
          playing={playing}
          onTogglePlay={handleTogglePlay}
          onReplay={handleReplay}
          onSkipIntro={handleSkipIntro}
          skipIntroDisabled={phaseIndex >= TOUR_PHASE_INDEX}
          muted={muted}
          onToggleMute={handleToggleMute}
          rate={rate}
          onCycleRate={handleCycleRate}
          fullscreen={fullscreen}
          onToggleFullscreen={toggleFullscreen}
          segmentCount={PHASE_ORDER.length}
          currentIndex={phaseIndex}
          currentProgress={progress}
          onJump={handleJump}
          musicMuted={music.musicMuted}
          onToggleMusicMute={music.toggleMusicMute}
          musicVolume={music.volume}
          onMusicVolumeChange={music.setVolume}
          onReturnHome={onClose}
        />
      </div>
    </DemoPortal>
  );
}
