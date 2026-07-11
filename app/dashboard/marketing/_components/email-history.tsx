import { Card } from "../../../../components/ui/card";
import { Badge, type BadgeVariant } from "../../../../components/ui/badge";
import type { EmailLogsPageResult, EmailLogRow } from "../../../../lib/marketing/templates";
import { formatDateTime } from "../../../../lib/marketing/format-date";
import { DeleteEmailLogButton } from "./delete-email-log-button";
import { EmailHistoryPagination } from "./email-history-pagination";

const STATUS_DISPLAY: Record<string, { label: string; variant: BadgeVariant; className?: string }> = {
  PENDING: { label: "Pending", variant: "neutral" },
  SENT: { label: "Sent", variant: "info" },
  DELIVERED: { label: "Delivered ✅", variant: "success" },
  OPENED: {
    label: "Opened 👁️",
    variant: "success",
    className: "border-teal-500/30 bg-teal-500/10 text-teal-700 dark:text-teal-300",
  },
  CLICKED: {
    label: "Clicked 🖱️",
    variant: "success",
    className: "border-indigo-500/30 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300",
  },
  BOUNCED: {
    label: "Bounced ⚠️",
    variant: "warning",
    className: "border-orange-500/30 bg-orange-500/10 text-orange-700 dark:text-orange-300",
  },
  FAILED: {
    label: "Failed ❌",
    variant: "warning",
    className: "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300",
  },
};

function DateCell({ date }: { date: Date | null }) {
  return <td className="whitespace-nowrap py-2 pr-4 text-slate-500">{date ? formatDateTime(date) : "—"}</td>;
}

function StatusBadge({ status }: { status: EmailLogRow["status"] }) {
  const display = STATUS_DISPLAY[status] ?? STATUS_DISPLAY.PENDING;
  return (
    <Badge variant={display.variant} className={display.className}>
      {display.label}
    </Badge>
  );
}

export function EmailHistory({
  result,
  searchParams,
}: {
  result: EmailLogsPageResult;
  searchParams: Record<string, string | undefined>;
}) {
  return (
    <Card>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">Email History</h3>
        <span className="text-xs text-slate-500 dark:text-slate-400">{result.totalCount} total</span>
      </div>

      {result.logs.length === 0 ? (
        <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">No emails sent yet.</p>
      ) : (
        <>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800 dark:text-slate-500">
                  <th className="py-2 pr-4 font-medium">Recipient</th>
                  <th className="py-2 pr-4 font-medium">Subject</th>
                  <th className="py-2 pr-4 font-medium">Status</th>
                  <th className="py-2 pr-4 font-medium">Sent</th>
                  <th className="py-2 pr-4 font-medium">Delivered</th>
                  <th className="py-2 pr-4 font-medium">Opened</th>
                  <th className="py-2 pr-4 font-medium">Clicked</th>
                  <th className="py-2 pr-0 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {result.logs.map((log) => (
                  <tr key={log.id} className="border-b border-slate-100 last:border-0 dark:border-slate-900">
                    <td className="py-2 pr-4 text-slate-600 dark:text-slate-400">{log.recipient}</td>
                    <td className="max-w-[14rem] truncate py-2 pr-4 text-slate-600 dark:text-slate-400" title={log.subject}>
                      {log.subject}
                      {log.templateName && <span className="ml-1.5 text-xs text-slate-400">({log.templateName})</span>}
                    </td>
                    <td className="py-2 pr-4">
                      <StatusBadge status={log.status} />
                    </td>
                    <DateCell date={log.sentAt} />
                    <DateCell date={log.deliveredAt} />
                    <DateCell date={log.openedAt} />
                    <DateCell date={log.clickedAt} />
                    <td className="py-2 pr-0 text-right">
                      <DeleteEmailLogButton logId={log.id} recipient={log.recipient} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {result.totalPages > 1 && (
            <div className="mt-4">
              <EmailHistoryPagination page={result.page} totalPages={result.totalPages} searchParams={searchParams} />
            </div>
          )}
        </>
      )}
    </Card>
  );
}
