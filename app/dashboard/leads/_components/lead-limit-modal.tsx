"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Lock, X } from "lucide-react";

// Auto-shown once per page visit when the company has hit its plan's lead cap — mirrors the
// styling of LockedFeatureModal (app/dashboard/_components/locked-feature-modal.tsx) so the
// two "upgrade to unlock" moments feel like one system, but with its own copy since this one
// is about a usage limit, not a feature gate.
export function LeadLimitModal({ limit }: { limit: number }) {
  const [open, setOpen] = useState(true);
  // Mirrors the mounted-flag pattern in ToastProvider — `typeof document` checked directly
  // in render diverges between the server pass (no `document`) and the client's first
  // pass, causing a hydration mismatch. Gating on an effect-set flag keeps them in sync.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!open || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setOpen(false)} />
      <div className="relative w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-emerald-500/10 dark:bg-slate-950">
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close"
          className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10">
          <Lock className="h-5 w-5 text-amber-600 dark:text-amber-400" />
        </div>

        <p className="mt-4 text-sm font-semibold text-slate-900 dark:text-slate-50">
          You have reached your Starter plan limit ({limit} leads).
        </p>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Upgrade to Professional for unlimited leads.</p>

        <div className="mt-5">
          <Link
            href="/dashboard/billing"
            className="block w-full rounded-lg bg-emerald-500 px-3 py-2 text-center text-sm font-medium text-white hover:bg-emerald-600"
          >
            View Plans
          </Link>
        </div>
      </div>
    </div>,
    document.body,
  );
}
