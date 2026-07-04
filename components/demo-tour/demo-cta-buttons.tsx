"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface DemoCtaButtonsProps {
  requestDemoLabel: string;
  contactSalesLabel: string;
  startTrialLabel: string;
  backToHomeLabel: string;
}

export function DemoCtaButtons({
  requestDemoLabel,
  contactSalesLabel,
  startTrialLabel,
  backToHomeLabel,
}: DemoCtaButtonsProps) {
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
        <Link
          href="/register"
          className="w-full rounded-lg bg-gradient-to-r from-emerald-500 to-teal-400 px-6 py-3 text-center text-sm font-semibold text-slate-950 shadow-[0_0_18px_rgba(16,185,129,0.5)] transition-all duration-200 hover:brightness-110 sm:w-auto"
        >
          {startTrialLabel}
        </Link>
        <Link
          href="/#lead-intake"
          className="w-full rounded-lg border border-emerald-500/30 px-6 py-3 text-center text-sm font-semibold text-emerald-300 transition-colors duration-200 hover:bg-emerald-500/10 sm:w-auto"
        >
          {requestDemoLabel}
        </Link>
        <Link
          href="/#lead-intake"
          className="w-full rounded-lg border border-slate-700 px-6 py-3 text-center text-sm font-semibold text-slate-300 transition-colors duration-200 hover:bg-slate-800 sm:w-auto"
        >
          {contactSalesLabel}
        </Link>
      </div>
      <Link
        href="/"
        className="flex items-center gap-1.5 text-sm font-medium text-slate-400 transition-colors duration-200 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        {backToHomeLabel}
      </Link>
    </div>
  );
}
