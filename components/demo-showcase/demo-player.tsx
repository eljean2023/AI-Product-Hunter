"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import type { LanguageDictionary, Locale } from "../../utils/languages";
import { DemoScene } from "./demo-scene";
import { DemoNarration, type DemoNarrationHandle } from "./demo-narration";
import { DemoSubtitle } from "./demo-subtitle";
import { DemoControls, SPEED_STEPS } from "./demo-controls";
import { DemoLanguageSelector } from "./demo-language-selector";
import { DemoStepIndicator } from "./demo-step-indicator";
import { estimateNarrationDurationMs } from "./use-speech-narration";
import { useBackgroundMusic } from "./use-background-music";
import { SceneProblem } from "./scenes/scene-problem";
import { SceneSolution } from "./scenes/scene-solution";
import { SceneHowItWorks } from "./scenes/scene-how-it-works";
import { SceneFeatures } from "./scenes/scene-features";
import { SceneBenefits } from "./scenes/scene-benefits";
import { SceneCta } from "./scenes/scene-cta";

const SCENE_COUNT = 6;
const FEATURES_SCENE_INDEX = 3;
const FEATURES_STEP_MS = 2200;
const FEATURES_ITEM_COUNT = 11;
const NARRATION_MUTE_STORAGE_KEY = "demoNarrationMuted";

function readStoredNarrationMuted(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(NARRATION_MUTE_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

interface DemoPlayerProps {
  dict: LanguageDictionary;
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  fullscreen: boolean;
  onToggleFullscreen: () => void;
  onClose: () => void;
}

export function DemoPlayer({ dict, locale, onLocaleChange, fullscreen, onToggleFullscreen, onClose }: DemoPlayerProps) {
  const t = dict.watchDemo;
  const scenes = t.scenes;

  const [sceneIndex, setSceneIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(readStoredNarrationMuted);
  const [rate, setRate] = useState(1);
  const [progress, setProgress] = useState(0);

  const narrationRef = useRef<DemoNarrationHandle>(null);
  const sceneStartRef = useRef<number>(Date.now());

  const narrationTextByScene = useMemo(
    () => [
      scenes.problem.narration,
      scenes.solution.narration,
      scenes.howItWorks.narration,
      scenes.features.narration,
      scenes.benefits.narration,
      scenes.cta.narration,
    ],
    [scenes],
  );

  const currentNarration = narrationTextByScene[sceneIndex];

  const music = useBackgroundMusic({ playing });

  const goToScene = useCallback((index: number) => {
    const next = Math.max(0, Math.min(SCENE_COUNT - 1, index));
    sceneStartRef.current = Date.now();
    setProgress(0);
    setSceneIndex(next);
  }, []);

  const handleSceneEnd = useCallback(() => {
    setSceneIndex((previous) => {
      if (previous >= SCENE_COUNT - 1) return previous;
      sceneStartRef.current = Date.now();
      setProgress(0);
      return previous + 1;
    });
  }, []);

  useEffect(() => {
    if (!playing) return;
    const estimated = estimateNarrationDurationMs(currentNarration, rate);
    const durationMs =
      sceneIndex === FEATURES_SCENE_INDEX ? Math.max(estimated, FEATURES_ITEM_COUNT * FEATURES_STEP_MS) : estimated;
    const interval = window.setInterval(() => {
      setProgress(Math.min(1, (Date.now() - sceneStartRef.current) / durationMs));
    }, 200);
    return () => window.clearInterval(interval);
  }, [playing, currentNarration, rate, sceneIndex]);

  function handleTogglePlay() {
    const next = !playing;
    setPlaying(next);
    if (next) narrationRef.current?.resume();
    else narrationRef.current?.pause();
  }

  function handleReplay() {
    const wasAlreadyFirstScene = sceneIndex === 0;
    goToScene(0);
    setPlaying(true);
    if (wasAlreadyFirstScene) narrationRef.current?.restart();
  }

  function handleSkipIntro() {
    goToScene(FEATURES_SCENE_INDEX);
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

  function handleReturnHome() {
    onClose();
    window.setTimeout(() => {
      document.getElementById("hero")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  }

  function handleCycleRate() {
    setRate((previous) => {
      const index = SPEED_STEPS.indexOf(previous);
      return SPEED_STEPS[(index + 1) % SPEED_STEPS.length];
    });
  }

  const handleTogglePlayRef = useRef(handleTogglePlay);
  handleTogglePlayRef.current = handleTogglePlay;

  useEffect(() => {
    function handleKeydown(event: KeyboardEvent) {
      if (event.code !== "Space" && event.key !== " ") return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      event.preventDefault();
      handleTogglePlayRef.current();
    }
    window.addEventListener("keydown", handleKeydown);
    return () => window.removeEventListener("keydown", handleKeydown);
  }, []);

  function handleLocaleChange(next: Locale) {
    // Switching narration language restarts the whole demo from Scene 1 so the
    // viewer never ends up mid-scene with mismatched narration/visual language.
    onLocaleChange(next);
    goToScene(0);
    setPlaying(true);
  }

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <DemoLanguageSelector locale={locale} onChange={handleLocaleChange} label={t.languageLabel} />
      <DemoStepIndicator stepWord={t.stepWord} ofWord={t.ofWord} currentIndex={sceneIndex} segmentCount={SCENE_COUNT} />

      <div className="relative flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          {sceneIndex === 0 && (
            <DemoScene
              key="problem"
              sceneKey={`0-${locale}`}
              title={scenes.problem.title}
              subtitle={scenes.problem.subtitle}
            >
              <SceneProblem t={scenes.problem} />
            </DemoScene>
          )}
          {sceneIndex === 1 && (
            <DemoScene
              key="solution"
              sceneKey={`1-${locale}`}
              title={scenes.solution.title}
              subtitle={scenes.solution.subtitle}
            >
              <SceneSolution t={scenes.solution} />
            </DemoScene>
          )}
          {sceneIndex === 2 && (
            <DemoScene key="how-it-works" sceneKey={`2-${locale}`} title={scenes.howItWorks.title}>
              <SceneHowItWorks t={scenes.howItWorks} />
            </DemoScene>
          )}
          {sceneIndex === 3 && (
            <DemoScene key="features" sceneKey={`3-${locale}`} title={scenes.features.title}>
              <SceneFeatures t={scenes.features} playing={playing} />
            </DemoScene>
          )}
          {sceneIndex === 4 && (
            <DemoScene key="benefits" sceneKey={`4-${locale}`} title={scenes.benefits.title}>
              <SceneBenefits t={scenes.benefits} />
            </DemoScene>
          )}
          {sceneIndex === 5 && (
            <DemoScene
              key="cta"
              sceneKey={`5-${locale}`}
              title={scenes.cta.title}
              subtitle={scenes.cta.subtitle}
            >
              <SceneCta t={scenes.cta} dict={dict} locale={locale} />
            </DemoScene>
          )}
        </AnimatePresence>
      </div>

      {sceneIndex < SCENE_COUNT - 1 && <DemoSubtitle text={currentNarration} sceneKey={`${sceneIndex}-${locale}`} />}

      <DemoNarration
        ref={narrationRef}
        text={currentNarration}
        locale={locale}
        rate={rate}
        muted={muted}
        onEnd={handleSceneEnd}
      />

      <DemoControls
        dict={dict}
        playing={playing}
        onTogglePlay={handleTogglePlay}
        onReplay={handleReplay}
        onSkipIntro={handleSkipIntro}
        skipIntroDisabled={sceneIndex >= FEATURES_SCENE_INDEX}
        muted={muted}
        onToggleMute={handleToggleMute}
        rate={rate}
        onCycleRate={handleCycleRate}
        fullscreen={fullscreen}
        onToggleFullscreen={onToggleFullscreen}
        segmentCount={SCENE_COUNT}
        currentIndex={sceneIndex}
        currentProgress={progress}
        onJump={goToScene}
        musicMuted={music.musicMuted}
        onToggleMusicMute={music.toggleMusicMute}
        musicVolume={music.volume}
        onMusicVolumeChange={music.setVolume}
        onReturnHome={handleReturnHome}
      />
    </div>
  );
}
