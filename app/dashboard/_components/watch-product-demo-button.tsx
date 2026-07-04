"use client";

import { useState } from "react";
import { PlayCircle } from "lucide-react";
import { getDictionary, type Locale } from "../../../utils/languages";
import { DemoModal } from "../../../components/demo-showcase/demo-modal";

// Renders the exact same animated demo video used on the public landing page
// (components/demo-showcase) — the dashboard must not have its own copy of this experience.
// Locale here is local UI state, mirroring how the landing page's WatchDemoButton handles it,
// independent of the dashboard's persisted (cookie-based) locale.
export function WatchProductDemoButton({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState(false);
  const [demoLocale, setDemoLocale] = useState<Locale>(locale);
  const demoDict = getDictionary(demoLocale);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors duration-200 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800/60"
      >
        <PlayCircle className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Watch Product Demo</span>
      </button>

      <DemoModal open={open} onClose={() => setOpen(false)} dict={demoDict} locale={demoLocale} onLocaleChange={setDemoLocale} />
    </>
  );
}
