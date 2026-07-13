import type { ReactNode } from "react";
import { Bot, ChevronDown, Lightbulb, TriangleAlert, Workflow, type LucideIcon } from "lucide-react";
import { AccordionItem } from "../ui/accordion";
import { cn } from "../../lib/cn";
import type { AIGuideContent, AIGuideLabels } from "./types";

type BlockTone = "sky" | "emerald" | "amber" | "slate";

const CHIP_TONE_CLASSES: Record<BlockTone, string> = {
  sky: "border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-400",
  emerald: "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  amber: "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  slate: "border-slate-300 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300",
};

const BOX_TONE_CLASSES: Record<BlockTone, string> = {
  sky: "border-sky-500/20 bg-sky-500/5",
  emerald: "border-emerald-500/20 bg-emerald-500/5",
  amber: "border-amber-500/20 bg-amber-500/5",
  slate: "border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/40",
};

function GuideHeader({ labels }: { labels: AIGuideLabels }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10">
        <Bot className="h-4 w-4 text-emerald-500" />
      </div>
      <div>
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{labels.title}</p>
        <p className="text-xs font-normal text-slate-500 dark:text-slate-500">{labels.collapsedHint}</p>
      </div>
    </div>
  );
}

function GuideBlock({ icon: Icon, tone, label, children }: { icon: LucideIcon; tone: BlockTone; label: string; children: ReactNode }) {
  return (
    <div className={cn("flex gap-3 rounded-xl border p-3", BOX_TONE_CLASSES[tone])}>
      <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border", CHIP_TONE_CLASSES[tone])}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="flex-1 space-y-1.5">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</p>
        {children}
      </div>
    </div>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-1 pl-4 text-sm text-slate-700 dark:text-slate-300">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

function WorkflowSteps({ steps }: { steps: string[] }) {
  return (
    <ol className="space-y-1">
      {steps.map((step, index) => (
        <li key={step}>
          <div className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-200 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {index + 1}
            </span>
            {step}
          </div>
          {index < steps.length - 1 && <ChevronDown className="ml-2 h-3.5 w-3.5 text-slate-300 dark:text-slate-700" />}
        </li>
      ))}
    </ol>
  );
}

// The one reusable "teach the user right here" panel — every major dashboard page renders
// this once, right under its title, passing only its own translated content. Built on top of
// components/ui/accordion.tsx's AccordionItem so the expand/collapse interaction (animation,
// aria-expanded, collapsed-by-default) is inherited rather than reimplemented.
export function AIGuide({ labels, content, className }: { labels: AIGuideLabels; content: AIGuideContent; className?: string }) {
  return (
    <AccordionItem title={<GuideHeader labels={labels} />} defaultOpen={false} className={className}>
      <div className="space-y-3">
        <GuideBlock icon={Bot} tone="sky" label={labels.explanationLabel}>
          <p className="text-sm text-slate-700 dark:text-slate-300">{content.explanation}</p>
        </GuideBlock>

        {content.bestPractices && content.bestPractices.length > 0 && (
          <GuideBlock icon={Lightbulb} tone="emerald" label={labels.bestPracticeLabel}>
            <BulletList items={content.bestPractices} />
          </GuideBlock>
        )}

        {content.important && content.important.length > 0 && (
          <GuideBlock icon={TriangleAlert} tone="amber" label={labels.importantLabel}>
            <BulletList items={content.important} />
          </GuideBlock>
        )}

        {content.workflow && content.workflow.length > 0 && (
          <GuideBlock icon={Workflow} tone="slate" label={labels.workflowLabel}>
            <WorkflowSteps steps={content.workflow} />
          </GuideBlock>
        )}
      </div>
    </AccordionItem>
  );
}
