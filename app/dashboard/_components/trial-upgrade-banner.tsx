import Link from "next/link";

// Hardcoded English copy (not dict.*) — net-new trial messaging, following the same
// precedent already used for the "Subscriptions" nav label in dashboard-shell.tsx, to avoid
// touching utils/languages.ts.
export function TrialUpgradeBanner({ isTrialLimited }: { isTrialLimited: boolean }) {
  if (!isTrialLimited) return null;

  return (
    <div className="mb-6 flex flex-col gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-emerald-800 dark:text-emerald-300">
        Your trial is active. Unlock real leads, analytics and automations by upgrading to Starter.
      </p>
      <div className="flex shrink-0 gap-2">
        <Link
          href="/dashboard/billing"
          className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-600"
        >
          Upgrade to Starter
        </Link>
        <Link
          href="/dashboard?tour=1"
          className="rounded-lg border border-emerald-500/40 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-300"
        >
          Watch Product Demo
        </Link>
      </div>
    </div>
  );
}
