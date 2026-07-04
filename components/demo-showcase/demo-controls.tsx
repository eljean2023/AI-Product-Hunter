"use client";

import { Clock, Home, Maximize, Minimize, Music, Pause, Play, RotateCcw, SkipForward, Volume2, VolumeX } from "lucide-react";
import { cn } from "../../lib/cn";
import type { LanguageDictionary } from "../../utils/languages";
import { DemoProgress } from "./demo-progress";

const SPEED_STEPS = [0.75, 1, 1.25, 1.5];

interface DemoControlsProps {
  dict: LanguageDictionary;
  playing: boolean;
  onTogglePlay: () => void;
  onReplay: () => void;
  onSkipIntro: () => void;
  skipIntroDisabled: boolean;
  muted: boolean;
  onToggleMute: () => void;
  rate: number;
  onCycleRate: () => void;
  fullscreen: boolean;
  onToggleFullscreen: () => void;
  segmentCount: number;
  currentIndex: number;
  currentProgress: number;
  onJump: (index: number) => void;
  musicMuted: boolean;
  onToggleMusicMute: () => void;
  musicVolume: number;
  onMusicVolumeChange: (volume: number) => void;
  onReturnHome: () => void;
}

export function DemoControls({
  dict,
  playing,
  onTogglePlay,
  onReplay,
  onSkipIntro,
  skipIntroDisabled,
  muted,
  onToggleMute,
  rate,
  onCycleRate,
  fullscreen,
  onToggleFullscreen,
  segmentCount,
  currentIndex,
  currentProgress,
  onJump,
  musicMuted,
  onToggleMusicMute,
  musicVolume,
  onMusicVolumeChange,
  onReturnHome,
}: DemoControlsProps) {
  const t = dict.watchDemo;

  return (
    <div className="absolute inset-x-0 bottom-0 z-[110] bg-gradient-to-t from-slate-950/95 via-slate-950/80 to-transparent px-4 pb-3 pt-8 sm:px-6">
      <DemoProgress
        segmentCount={segmentCount}
        currentIndex={currentIndex}
        currentProgress={currentProgress}
        onJump={onJump}
      />

      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={playing ? t.pauseLabel : t.playLabel}
            title={playing ? t.pauseLabel : t.playLabel}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-emerald-500/30 text-emerald-300 transition-colors duration-200 hover:bg-emerald-500/10"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={onReplay}
            aria-label={t.replayLabel}
            title={t.replayLabel}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-emerald-500/30 text-emerald-300 transition-colors duration-200 hover:bg-emerald-500/10"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onSkipIntro}
            disabled={skipIntroDisabled}
            aria-label={t.skipIntroLabel}
            title={t.skipIntroLabel}
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-full border border-emerald-500/30 text-emerald-300 transition-colors duration-200 hover:bg-emerald-500/10",
              skipIntroDisabled && "cursor-not-allowed opacity-40",
            )}
          >
            <SkipForward className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? t.unmuteLabel : t.muteLabel}
            title={muted ? t.unmuteLabel : t.muteLabel}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-emerald-500/30 text-emerald-300 transition-colors duration-200 hover:bg-emerald-500/10"
          >
            {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={onToggleMusicMute}
            aria-label={musicMuted ? t.musicUnmuteLabel : t.musicMuteLabel}
            title={musicMuted ? t.musicUnmuteLabel : t.musicMuteLabel}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-emerald-500/30 text-emerald-300 transition-colors duration-200 hover:bg-emerald-500/10"
          >
            {musicMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Music className="h-3.5 w-3.5" />}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={musicVolume}
            onChange={(event) => onMusicVolumeChange(Number(event.target.value))}
            aria-label={t.musicVolumeLabel}
            title={t.musicVolumeLabel}
            className="hidden h-1 w-16 cursor-pointer accent-emerald-400 sm:inline-block"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <span className="hidden items-center gap-1 text-xs font-medium text-slate-400 md:inline-flex">
            <Clock className="h-3 w-3" />
            {t.estimatedTimeLabel}
          </span>
          <span className="hidden text-xs font-medium text-slate-400 sm:inline">
            {t.sceneWord} {currentIndex + 1} {t.ofWord} {segmentCount}
          </span>
          <button
            type="button"
            onClick={onCycleRate}
            aria-label={t.speedLabel}
            title={t.speedLabel}
            className="flex h-8 min-w-8 items-center justify-center rounded-full border border-emerald-500/30 px-2 text-xs font-semibold text-emerald-300 transition-colors duration-200 hover:bg-emerald-500/10"
          >
            {rate}x
          </button>
          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label={fullscreen ? t.fullscreenExitLabel : t.fullscreenEnterLabel}
            title={fullscreen ? t.fullscreenExitLabel : t.fullscreenEnterLabel}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-emerald-500/30 text-emerald-300 transition-colors duration-200 hover:bg-emerald-500/10"
          >
            {fullscreen ? <Minimize className="h-3.5 w-3.5" /> : <Maximize className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      <div className="mt-2 flex justify-center">
        <button
          type="button"
          onClick={onReturnHome}
          className="flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors duration-200 hover:text-emerald-300"
        >
          <Home className="h-3 w-3" />
          {t.returnHomeLabel}
        </button>
      </div>
    </div>
  );
}

export { SPEED_STEPS };
