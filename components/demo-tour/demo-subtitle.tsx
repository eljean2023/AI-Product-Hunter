"use client";

interface DemoSubtitleProps {
  text: string;
  stepKey: number;
}

export function DemoSubtitle({ text, stepKey }: DemoSubtitleProps) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-[120] flex justify-center px-4 sm:bottom-24">
      <div
        key={stepKey}
        className="animate-fade-in-up pointer-events-auto max-w-2xl rounded-2xl border border-emerald-500/20 bg-slate-950/75 px-5 py-4 text-center shadow-2xl backdrop-blur-md"
      >
        <p className="break-words text-[20px] font-medium leading-snug text-white sm:text-[24px]">{text}</p>
      </div>
    </div>
  );
}
