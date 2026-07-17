import Link from "next/link";

interface TrialUpgradeBannerProps {
  // Non-null while an active trial is counting down; drives the "N days left" copy.
  trialDaysRemaining: number | null;
  // True once premium features are locked (trial expired, or free/canceled-past-grace).
  isLocked: boolean;
}

// Hardcoded English copy (not dict.*) — net-new trial messaging, following the same
// precedent already used for the "Subscriptions" nav label in dashboard-shell.tsx, to avoid
// touching utils/languages.ts.
export function TrialUpgradeBanner({ trialDaysRemaining, isLocked }: TrialUpgradeBannerProps) {
  if (trialDaysRemaining === null && !isLocked) return null;

  const isActiveTrial = trialDaysRemaining !== null;

  return (
    <div
      className={
        isActiveTrial
          ? "mb-6 flex flex-col gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
          : "mb-6 flex flex-col gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
      }
    >
      <p className={isActiveTrial ? "text-sm text-emerald-800 dark:text-emerald-300" : "text-sm text-amber-800 dark:text-amber-300"}>
        {isActiveTrial
          ? `${trialDaysRemaining} day${trialDaysRemaining === 1 ? "" : "s"} left in your free trial — full access to all features, no credit card required, up to 100 products.`
          : "Your trial has ended. Subscribe to keep using premium features."}
      </p>
      <div className="flex shrink-0 gap-2">
        <Link
          href="/dashboard/billing"
          className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-600"
        >
          View Plans
        </Link>
      </div>
    </div>
  );
}
