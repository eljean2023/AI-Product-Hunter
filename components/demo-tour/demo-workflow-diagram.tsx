"use client";

interface DemoWorkflowDiagramProps {
  steps: {
    leadArrives: string;
    aiAnalyzes: string;
    leadScored: string;
    actionGenerated: string;
    teamNotified: string;
    appointmentScheduled: string;
    leadConverts: string;
  };
}

const ORDER = [
  "leadArrives",
  "aiAnalyzes",
  "leadScored",
  "actionGenerated",
  "teamNotified",
  "appointmentScheduled",
  "leadConverts",
] as const;

export function DemoWorkflowDiagram({ steps }: DemoWorkflowDiagramProps) {
  return (
    <div className="mx-auto flex max-w-sm flex-col items-stretch text-left">
      {ORDER.map((key, index) => (
        <div
          key={key}
          className="animate-demo-stagger-pop flex items-center gap-3"
          style={{ animationDelay: `${index * 140}ms` }}
        >
          <div className="flex flex-col items-center">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-400 text-xs font-bold text-slate-950">
              {index + 1}
            </div>
            {index < ORDER.length - 1 && <div className="h-6 w-px bg-emerald-500/30" />}
          </div>
          <span className="pb-6 text-sm font-medium text-slate-100 sm:text-base">{steps[key]}</span>
        </div>
      ))}
    </div>
  );
}
