import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { requireSession } from "../../../../lib/auth/session";

export default async function BillingReturnPage() {
  await requireSession();

  return (
    <div className="mx-auto max-w-md space-y-4 py-12 text-center">
      <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
      <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-50">Thanks — your subscription is being activated</h1>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        PayPal is finalizing your subscription. This usually takes a few seconds; your plan will update automatically once it's confirmed.
      </p>
      <Link href="/dashboard/billing" className="inline-block text-sm font-medium text-emerald-600 hover:text-emerald-700 dark:text-emerald-300">
        Back to billing
      </Link>
    </div>
  );
}
