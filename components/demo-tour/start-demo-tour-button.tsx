"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import type { LanguageDictionary, Locale } from "../../utils/languages";
import { GuidedDemoMode } from "./guided-demo-mode";

interface StartDemoTourButtonProps {
  locale: Locale;
  dict: LanguageDictionary;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  firstLeadId: string | null;
  basePath?: string;
  autoOpen?: boolean;
  label?: string;
}

export function StartDemoTourButton({
  locale,
  dict,
  isAdmin,
  isSuperAdmin,
  firstLeadId,
  basePath = "/dashboard",
  autoOpen = false,
  label,
}: StartDemoTourButtonProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (autoOpen) setOpen(true);
  }, [autoOpen]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-400 px-3 py-1.5 text-xs font-semibold text-slate-950 shadow-[0_0_16px_rgba(16,185,129,0.45)] transition-all duration-200 hover:scale-[1.03] hover:shadow-[0_0_22px_rgba(16,185,129,0.65)]"
      >
        <Sparkles className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">{label ?? dict.demoTour.startButton}</span>
      </button>

      <GuidedDemoMode
        open={open}
        onClose={() => setOpen(false)}
        locale={locale}
        dict={dict}
        isAdmin={isAdmin}
        isSuperAdmin={isSuperAdmin}
        firstLeadId={firstLeadId}
        basePath={basePath}
      />
    </>
  );
}
