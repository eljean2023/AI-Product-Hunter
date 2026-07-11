import { Card } from "../../../../components/ui/card";
import { Badge } from "../../../../components/ui/badge";
import type { RecentActivityResult } from "../../../../lib/marketing/templates";
import { formatDateTime } from "../../../../lib/marketing/format-date";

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

      <Card className="mt-4">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">Latest sends</h3>
        {activity.latestLogs.length === 0 ? (
          <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">No emails sent yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800 dark:text-slate-500">
                  <th className="py-2 pr-4 font-medium">Recipient</th>
                  <th className="py-2 pr-4 font-medium">Subject</th>
                  <th className="py-2 pr-4 font-medium">Template</th>
                  <th className="py-2 pr-4 font-medium">Status</th>
                  <th className="py-2 pr-0 font-medium">Sent</th>
                </tr>
              </thead>
              <tbody>
                {activity.latestLogs.map((log) => (
                  <tr key={log.id} className="border-b border-slate-100 last:border-0 dark:border-slate-900">
                    <td className="py-2 pr-4 text-slate-600 dark:text-slate-400">{log.recipient}</td>
                    <td className="max-w-[16rem] truncate py-2 pr-4 text-slate-600 dark:text-slate-400">{log.subject}</td>
                    <td className="py-2 pr-4 text-slate-500 dark:text-slate-500">{log.templateName ?? "—"}</td>
                    <td className="py-2 pr-4">
                      <Badge
                        variant={log.status === "SENT" ? "success" : log.status === "PENDING" ? "neutral" : "warning"}
                        className={
                          log.status === "FAILED" ? "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300" : undefined
                        }
                      >
                        {log.status}
                      </Badge>
                    </td>
                    <td className="py-2 pr-0 text-slate-500">{log.sentAt ? formatDateTime(log.sentAt) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </section>
  );
}
