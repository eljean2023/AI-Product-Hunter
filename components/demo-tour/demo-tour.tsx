"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Check, ChevronLeft, ChevronRight, SkipForward, X } from "lucide-react";
import { cn } from "../../lib/cn";
import type { LanguageDictionary, Locale } from "../../utils/languages";
import { DemoProgress } from "./demo-progress";
import { DemoVoice } from "./demo-voice";
import { DemoSubtitle } from "./demo-subtitle";
import { DemoPortal } from "./demo-portal";

interface DemoTourStepConfig {
  title: string;
  body: string;
  route: string | null;
  targetId: string | null;
}

function buildSteps(
  dict: LanguageDictionary,
  isAdmin: boolean,
  isSuperAdmin: boolean,
  firstLeadId: string | null,
  basePath: string,
): DemoTourStepConfig[] {
  const t = dict.demoTour;
  const leadRoute = firstLeadId ? `${basePath}/leads/${firstLeadId}` : null;

  return [
    { title: t.welcomeTitle, body: t.welcomeBody, route: null, targetId: null },
    {
      title: t.steps.leadInboundCapture.title,
      body: t.steps.leadInboundCapture.body,
      route: `${basePath}/leads`,
      targetId: "tour-lead-inbound-capture",
    },
    {
      title: t.steps.aiLeadScoring.title,
      body: t.steps.aiLeadScoring.body,
      route: basePath,
      targetId: "tour-ai-lead-scoring",
    },
    {
      title: t.steps.buyingIntentAnalysis.title,
      body: t.steps.buyingIntentAnalysis.body,
      route: leadRoute,
      targetId: leadRoute ? "tour-buying-intent" : null,
    },
    {
      title: t.steps.recommendedActionsLog.title,
      body: t.steps.recommendedActionsLog.body,
      route: leadRoute,
      targetId: leadRoute ? "tour-recommended-actions" : null,
    },
    {
      title: t.steps.teamManagement.title,
      body: t.steps.teamManagement.body,
      route: isAdmin ? `${basePath}/settings` : null,
      targetId: isAdmin ? "tour-team-management" : null,
    },
    {
      title: t.steps.omnichannelNotifications.title,
      body: t.steps.omnichannelNotifications.body,
      route: isAdmin ? `${basePath}/settings` : null,
      targetId: isAdmin ? "tour-omnichannel-notifications" : null,
    },
    {
      title: t.steps.auditLogs.title,
      body: t.steps.auditLogs.body,
      route: basePath,
      targetId: "tour-audit-logs",
    },
    {
      title: t.steps.apiIntegrations.title,
      body: t.steps.apiIntegrations.body,
      route: isAdmin ? `${basePath}/settings` : null,
      targetId: isAdmin ? "tour-api-integrations" : null,
    },
    ...(isSuperAdmin
      ? [
          {
            title: t.steps.companies.title,
            body: t.steps.companies.body,
            route: `${basePath}/super-admin`,
            targetId: "tour-companies",
          },
        ]
      : []),
  ];
}

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

const TARGET_SEARCH_TIMEOUT_MS = 2500;
const TARGET_SEARCH_INTERVAL_MS = 120;
const CARD_WIDTH = 360;
const CARD_ESTIMATED_HEIGHT = 260;

function measureTarget(targetId: string): SpotlightRect | null {
  const el = document.querySelector<HTMLElement>(`[data-tour-id="${targetId}"]`);
  if (!el) return null;
  const rect = el.getBoundingClientRect();
  return { top: rect.top, left: rect.left, width: rect.width, height: rect.height };
}

function getCardPosition(spotlight: SpotlightRect): { top: number; left: number } {
  const viewportH = window.innerHeight;
  const viewportW = window.innerWidth;
  const preferredTop = spotlight.top + spotlight.height + 24;
  const top =
    preferredTop + CARD_ESTIMATED_HEIGHT > viewportH
      ? Math.max(16, spotlight.top - CARD_ESTIMATED_HEIGHT - 24)
      : preferredTop;
  const left = Math.min(Math.max(16, spotlight.left), viewportW - CARD_WIDTH - 16);
  return { top, left };
}

interface DemoTourProps {
  open: boolean;
  onClose: () => void;
  onComplete?: () => void;
  locale: Locale;
  dict: LanguageDictionary;
  isAdmin: boolean;
  isSuperAdmin?: boolean;
  firstLeadId: string | null;
  basePath?: string;
}

export function DemoTour({
  open,
  onClose,
  onComplete,
  locale,
  dict,
  isAdmin,
  isSuperAdmin = false,
  firstLeadId,
  basePath = "/dashboard",
}: DemoTourProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [stepIndex, setStepIndex] = useState(0);
  const [isFinal, setIsFinal] = useState(false);
  const [spotlight, setSpotlight] = useState<SpotlightRect | null>(null);
  const searchAttemptRef = useRef(0);

  const steps = buildSteps(dict, isAdmin, isSuperAdmin, firstLeadId, basePath);
  const totalSteps = steps.length;
  const currentStep = isFinal ? null : steps[stepIndex];

  useEffect(() => {
    if (open) {
      setStepIndex(0);
      setIsFinal(false);
      setSpotlight(null);
    }
  }, [open]);

  useEffect(() => {
    if (!open || isFinal || !currentStep) return;
    const attemptId = ++searchAttemptRef.current;

    if (!currentStep.targetId) {
      setSpotlight(null);
      return;
    }

    if (currentStep.route && currentStep.route !== pathname) {
      router.push(currentStep.route);
      return;
    }

    const targetId = currentStep.targetId;
    setSpotlight(null);
    let elapsed = 0;
    const interval = window.setInterval(() => {
      if (searchAttemptRef.current !== attemptId) {
        window.clearInterval(interval);
        return;
      }
      const rect = measureTarget(targetId);
      if (rect) {
        window.clearInterval(interval);
        document.querySelector(`[data-tour-id="${targetId}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
        window.setTimeout(() => {
          if (searchAttemptRef.current === attemptId) setSpotlight(measureTarget(targetId));
        }, 260);
        return;
      }
      elapsed += TARGET_SEARCH_INTERVAL_MS;
      if (elapsed >= TARGET_SEARCH_TIMEOUT_MS) {
        window.clearInterval(interval);
        if (searchAttemptRef.current === attemptId) setSpotlight(null);
      }
    }, TARGET_SEARCH_INTERVAL_MS);

    return () => window.clearInterval(interval);
  }, [open, isFinal, currentStep, pathname, router]);

  useEffect(() => {
    if (!open || !currentStep?.targetId || !spotlight) return;
    const targetId = currentStep.targetId;
    function reposition() {
      const rect = measureTarget(targetId);
      if (rect) setSpotlight(rect);
    }
    window.addEventListener("resize", reposition);
    window.addEventListener("scroll", reposition, true);
    return () => {
      window.removeEventListener("resize", reposition);
      window.removeEventListener("scroll", reposition, true);
    };
  }, [open, currentStep, spotlight]);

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

  const goNext = useCallback(() => {
    if (isFinal) {
      (onComplete ?? onClose)();
      return;
    }
    if (stepIndex >= totalSteps - 1) {
      setIsFinal(true);
      setSpotlight(null);
      return;
    }
    setStepIndex((prev) => prev + 1);
  }, [isFinal, onComplete, onClose, stepIndex, totalSteps]);

  const goPrevious = useCallback(() => {
    if (isFinal) {
      setIsFinal(false);
      return;
    }
    setStepIndex((prev) => Math.max(0, prev - 1));
  }, [isFinal]);

  if (!open) return null;

  const t = dict.demoTour;
  const stepNumber = Math.min(stepIndex + 1, totalSteps);
  const titleText = isFinal ? t.finalTitle : (currentStep?.title ?? "");
  const narrationText = isFinal ? t.finalBody : (currentStep?.body ?? "");
  const isLastRealStep = stepIndex === totalSteps - 1;
  const isWelcome = stepIndex === 0 && !isFinal;
  const cardPosition = spotlight && typeof window !== "undefined" ? getCardPosition(spotlight) : null;
  const cardMaxWidth = isWelcome ? 460 : CARD_WIDTH;

  return (
    <DemoPortal>
      <div className="fixed inset-0 z-[80]">
        {spotlight ? (
          <>
            <div
              className="absolute inset-x-0 top-0 bg-slate-900/30 backdrop-blur-xl transition-all duration-500 ease-out"
              style={{ height: Math.max(0, spotlight.top - 8) }}
            />
            <div
              className="absolute inset-x-0 bottom-0 bg-slate-900/30 backdrop-blur-xl transition-all duration-500 ease-out"
              style={{ top: spotlight.top + spotlight.height + 8 }}
            />
            <div
              className="absolute bg-slate-900/30 backdrop-blur-xl transition-all duration-500 ease-out"
              style={{
                top: spotlight.top - 8,
                height: spotlight.height + 16,
                left: 0,
                width: Math.max(0, spotlight.left - 8),
              }}
            />
            <div
              className="absolute bg-slate-900/30 backdrop-blur-xl transition-all duration-500 ease-out"
              style={{
                top: spotlight.top - 8,
                height: spotlight.height + 16,
                left: spotlight.left + spotlight.width + 8,
                right: 0,
              }}
            />
            <div
              className="animate-demo-spotlight-glow pointer-events-none absolute rounded-2xl border-2 border-emerald-400 transition-all duration-500 ease-out"
              style={{
                top: spotlight.top - 8,
                left: spotlight.left - 8,
                width: spotlight.width + 16,
                height: spotlight.height + 16,
              }}
            />
          </>
        ) : (
          <div className="absolute inset-0 bg-slate-900/30 backdrop-blur-xl" />
        )}
      </div>

      <div
        className={cn(
          "fixed z-[95] w-[calc(100vw-2rem)] transition-all duration-500 ease-out",
          cardPosition ? "" : "left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2",
        )}
        style={{
          maxWidth: cardMaxWidth,
          ...(cardPosition ? { top: cardPosition.top, left: cardPosition.left } : {}),
        }}
      >
        <div className="animate-fade-in-up rounded-2xl border border-emerald-500/20 bg-slate-900/95 p-5 shadow-2xl shadow-emerald-500/10 backdrop-blur-xl">
          <div className="mb-3 flex items-start justify-between gap-3">
            <h3 className="text-base font-semibold text-white">{titleText}</h3>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.skipButton}
              className="shrink-0 rounded-full p-1 text-slate-400 transition-colors duration-200 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {isWelcome && (
            <ul className="mb-4 max-h-64 space-y-1.5 overflow-y-auto pr-1 text-xs text-slate-300">
              {t.welcomeMatrix.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}

          {!isFinal && (
            <div className="mb-4">
              <DemoProgress current={stepNumber} total={totalSteps} stepWord={t.stepWord} ofWord={t.ofWord} />
            </div>
          )}

          <div className="mb-4">
            <DemoVoice
              text={narrationText}
              locale={locale}
              playLabel={t.playLabel}
              pauseLabel={t.pauseLabel}
              muteLabel={t.muteLabel}
              unmuteLabel={t.unmuteLabel}
              restartLabel={t.restartLabel}
            />
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={goPrevious}
              disabled={stepIndex === 0 && !isFinal}
              className={cn(
                "flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors duration-200 hover:bg-slate-800",
                stepIndex === 0 && !isFinal && "cursor-not-allowed opacity-40",
              )}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              {t.previousButton}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-400 transition-colors duration-200 hover:text-white"
            >
              <SkipForward className="h-3.5 w-3.5" />
              {t.skipButton}
            </button>

            <button
              type="button"
              onClick={goNext}
              className="flex items-center gap-1 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-400 px-3 py-1.5 text-xs font-semibold text-slate-950 shadow-[0_0_14px_rgba(16,185,129,0.45)] transition-all duration-200 hover:brightness-110"
            >
              {isFinal || isLastRealStep ? t.finishButton : t.nextButton}
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      <DemoSubtitle text={narrationText} stepKey={isFinal ? totalSteps + 1 : stepIndex} />
    </DemoPortal>
  );
}
