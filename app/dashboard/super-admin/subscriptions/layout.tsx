import type { ReactNode } from "react";
import { requireSuperAdmin } from "../../../../lib/auth/session";
import { SubscriptionsTabNav } from "./_components/subscriptions-tab-nav";

// Hardcoded English labels throughout Subscription Management — this section must not
// touch utils/languages.ts (the tri-language dictionary is off-limits per instructions).
export default async function SubscriptionsLayout({ children }: { children: ReactNode }) {
  await requireSuperAdmin();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">Subscription Management</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Plans, customers, and revenue across every tenant.</p>
      </div>
      <SubscriptionsTabNav />
      {children}
    </div>
  );
}
