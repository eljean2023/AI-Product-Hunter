"use client";

import { useEffect, useState } from "react";
import type { LanguageDictionary, Locale } from "../../utils/languages";
import { DemoTour } from "./demo-tour";
import { DemoSlide } from "./demo-slide";
import { DemoCapabilityGrid } from "./demo-capability-grid";
import { DemoWorkflowDiagram } from "./demo-workflow-diagram";
import { DemoCtaButtons } from "./demo-cta-buttons";
import { DemoAmbientMusic } from "./demo-ambient-music";

type Phase = "problem" | "solution" | "how-it-works" | "tour" | "benefits" | "cta";

const PHASE_ORDER: Phase[] = ["problem", "solution", "how-it-works", "tour", "benefits", "cta"];

interface GuidedDemoModeProps {
  open: boolean;
  onClose: () => void;
  locale: Locale;
  dict: LanguageDictionary;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  firstLeadId: string | null;
  basePath?: string;
}

export function GuidedDemoMode({
  open,
  onClose,
  locale,
  dict,
  isAdmin,
  isSuperAdmin,
  firstLeadId,
  basePath = "/dashboard",
}: GuidedDemoModeProps) {
  const [phase, setPhase] = useState<Phase>("problem");
  const t = dict.demoTour;

  useEffect(() => {
    if (open) setPhase("problem");
  }, [open]);

  useEffect(() => {
    if (!open || phase === "tour") return;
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
  }, [open, phase, onClose]);

  if (!open) return null;

  const phaseNumber = PHASE_ORDER.indexOf(phase) + 1;
  const totalPhases = PHASE_ORDER.length;
  const goToPhase = (target: Phase) => () => setPhase(target);

  function renderPhase() {
    switch (phase) {
      case "problem":
        return (
          <DemoSlide
            phaseKey={1}
            title={t.intro.problem.title}
            subtitle={t.intro.problem.subtitle}
            narration={t.intro.problem.narration}
            locale={locale}
            dict={dict}
            overallCurrent={phaseNumber}
            overallTotal={totalPhases}
            onNext={goToPhase("solution")}
            onClose={onClose}
            isFirst
          />
        );
      case "solution":
        return (
          <DemoSlide
            phaseKey={2}
            title={t.intro.solution.title}
            subtitle={t.intro.solution.subtitle}
            narration={t.intro.solution.narration}
            locale={locale}
            dict={dict}
            overallCurrent={phaseNumber}
            overallTotal={totalPhases}
            onNext={goToPhase("how-it-works")}
            onBack={goToPhase("problem")}
            onClose={onClose}
          >
            <DemoCapabilityGrid capabilities={t.intro.solution.capabilities} />
          </DemoSlide>
        );
      case "how-it-works":
        return (
          <DemoSlide
            phaseKey={3}
            title={t.intro.howItWorks.title}
            narration={t.intro.howItWorks.narration}
            locale={locale}
            dict={dict}
            overallCurrent={phaseNumber}
            overallTotal={totalPhases}
            onNext={goToPhase("tour")}
            onBack={goToPhase("solution")}
            onClose={onClose}
            dwellMs={16000}
          >
            <DemoWorkflowDiagram steps={t.intro.howItWorks.steps} />
          </DemoSlide>
        );
      case "tour":
        return (
          <DemoTour
            open
            onClose={onClose}
            onComplete={goToPhase("benefits")}
            locale={locale}
            dict={dict}
            isAdmin={isAdmin}
            isSuperAdmin={isSuperAdmin}
            firstLeadId={firstLeadId}
            basePath={basePath}
          />
        );
      case "benefits":
        return (
          <DemoSlide
            phaseKey={5}
            title={t.benefits.title}
            narration={t.benefits.narration}
            locale={locale}
            dict={dict}
            overallCurrent={phaseNumber}
            overallTotal={totalPhases}
            bullets={t.benefits.items}
            onNext={goToPhase("cta")}
            onClose={onClose}
            dwellMs={16000}
          />
        );
      case "cta":
        return (
          <DemoSlide
            phaseKey={6}
            title={t.cta.title}
            subtitle={t.cta.subtitle}
            narration={t.cta.narration}
            locale={locale}
            dict={dict}
            overallCurrent={phaseNumber}
            overallTotal={totalPhases}
            onBack={goToPhase("benefits")}
            onClose={onClose}
            isLast
          >
            <DemoCtaButtons
              requestDemoLabel={t.cta.requestDemo}
              contactSalesLabel={t.cta.contactSales}
              startTrialLabel={t.cta.startTrial}
              backToHomeLabel={t.cta.backToHome}
            />
          </DemoSlide>
        );
      default:
        return null;
    }
  }

  return (
    <>
      {renderPhase()}
      <DemoAmbientMusic
        active={open}
        muteLabel={t.musicMuteLabel}
        unmuteLabel={t.musicUnmuteLabel}
      />
    </>
  );
}
