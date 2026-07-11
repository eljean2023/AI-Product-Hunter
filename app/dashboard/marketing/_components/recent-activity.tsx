import { Card } from "../../../../components/ui/card";
import { Badge } from "../../../../components/ui/badge";
import type { RecentActivityResult } from "../../../../lib/marketing/templates";

export function RecentActivity({ activity }: { activity: RecentActivityResult }) {
  return (
    <section>
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Recent Activity</h2>

      <div className="grid gap-4 sm:grid-cols-3">
        {activity.buckets.map((bucket) => (
          <Card key={bucket.label}>
            <p className="text-sm font-medium text-slate-900 dark:text-slate-50">{bucket.label}</p>
            <div className="mt-3 flex items-center gap-4 text-sm">
              <span className="text-emerald-600 dark:text-emerald-400">{bucket.sent} sent</span>
              <span className="text-red-600 dark:text-red-400">{bucket.failed} failed</span>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{bucket.recipients} recipient(s)</p>
            {bucket.templatesUsed.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {bucket.templatesUsed.map((name) => (
                  <Badge key={name} variant="info">
                    {name}
                  </Badge>
                ))}
              </div>
            )}
          </Card>
        ))}
      </div>
    </section>
  );
}
