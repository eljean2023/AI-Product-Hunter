"use client";

interface DemoSubtitleProps {
  text: string;
  sceneKey: number | string;
}

export function DemoSubtitle({ text, sceneKey }: DemoSubtitleProps) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-24 z-[105] flex justify-center px-4 sm:bottom-28">
      <div
        key={sceneKey}
        className="animate-fade-in-up pointer-events-none max-w-2xl rounded-2xl border border-emerald-500/20 bg-slate-950/75 px-5 py-4 text-center shadow-2xl backdrop-blur-md"
      >
        <p className="break-words text-[20px] font-medium leading-snug text-white sm:text-[24px]">{text}</p>
      </div>
    </div>
  );
}
