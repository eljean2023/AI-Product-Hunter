"use client";

import { createPortal } from "react-dom";
import Link from "next/link";
import { Lock, X } from "lucide-react";

interface LockedFeatureModalProps {
  open: boolean;
  onClose: () => void;
}

// Shared "Upgrade to Starter" modal shown whenever a TRIAL/DEMO account attempts a premium
// action (team invites, API keys, notification channels). Hardcoded English copy — net-new
// trial UX, not part of utils/languages.ts.
export function LockedFeatureModal({ open, onClose }: LockedFeatureModalProps) {
  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-emerald-500/10 dark:bg-slate-950">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10">
          <Lock className="h-5 w-5 text-amber-600 dark:text-amber-400" />
        </div>

        <p className="mt-4 text-sm font-semibold text-slate-900 dark:text-slate-50">
          Upgrade to Starter to unlock this feature.
        </p>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          This action isn&apos;t available on the trial plan. Upgrade to unlock real leads, notifications, team access, and API keys.
        </p>

        <div className="mt-5 flex gap-2">
          <Link
            href="/dashboard/billing"
            className="flex-1 rounded-lg bg-emerald-500 px-3 py-2 text-center text-sm font-medium text-white hover:bg-emerald-600"
          >
            Upgrade to Starter
          </Link>
          <Link
            href="/dashboard?tour=1"
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-center text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-900"
          >
            Watch Product Demo
          </Link>
        </div>
      </div>
    </div>,
    document.body,
  );
}
