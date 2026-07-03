import { PlayCircle } from "lucide-react";
import type { LanguageDictionary } from "../../../utils/languages";

const DEMO_VIDEO_URL = process.env.NEXT_PUBLIC_DEMO_VIDEO_URL;

export function VideoDemoSection({ dict }: { dict: LanguageDictionary }) {
  return (
    <section id="demo" className="mx-auto max-w-sm px-6 py-16">
      <div className="relative aspect-[9/16] overflow-hidden rounded-3xl border border-emerald-500/10 bg-gradient-to-b from-slate-900 to-neutral-950 shadow-2xl">
        {DEMO_VIDEO_URL ? (
          <video src={DEMO_VIDEO_URL} controls playsInline className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10">
              <PlayCircle className="h-8 w-8 text-emerald-400" />
            </div>
            <p className="px-6 text-sm font-medium text-slate-300">{dict.marketing.hero.demoComingSoon}</p>
          </div>
        )}
      </div>
    </section>
  );
}
