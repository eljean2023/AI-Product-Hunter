import { Mail } from "lucide-react";
import { Card } from "../../../../components/ui/card";
import { EmptyState } from "../../../../components/ui/empty-state";
import { Badge, type BadgeVariant } from "../../../../components/ui/badge";
import type { EmailLogsPageResult, EmailLogRow } from "../../../../lib/marketing/templates";
import { formatDateTime } from "../../../../lib/marketing/format-date";
import { DeleteEmailLogButton } from "./delete-email-log-button";
import { EmailHistoryPagination } from "./email-history-pagination";
import type { LanguageDictionary } from "../../../../utils/languages";

function buildStatusDisplay(
  dict: LanguageDictionary,
): Record<string, { label: string; variant: BadgeVariant; className?: string }> {
  const t = dict.marketingCenter.emailHistory.statusLabels;
  return {
    PENDING: { label: t.pending, variant: "neutral" },
    SENT: { label: t.sent, variant: "info" },
    DELIVERED: { label: t.delivered, variant: "success" },
    OPENED: {
      label: t.opened,
      variant: "success",
      className: "border-teal-500/30 bg-teal-500/10 text-teal-700 dark:text-teal-300",
    },
    CLICKED: {
      label: t.clicked,
      variant: "success",
      className: "border-indigo-500/30 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300",
    },
    BOUNCED: {
      label: t.bounced,
      variant: "warning",
      className: "border-orange-500/30 bg-orange-500/10 text-orange-700 dark:text-orange-300",
    },
    FAILED: {
      label: t.failed,
      variant: "warning",
      className: "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300",
    },
  };
}

function DateCell({ date }: { date: Date | null }) {
  return <td className="whitespace-nowrap py-2 pr-4 text-slate-500">{date ? formatDateTime(date) : "—"}</td>;
}

function StatusBadge({ status, dict }: { status: EmailLogRow["status"]; dict: LanguageDictionary }) {
  const statusDisplay = buildStatusDisplay(dict);
  const display = statusDisplay[status] ?? statusDisplay.PENDING;
  return (
    <Badge variant={display.variant} className={display.className}>
      {display.label}
    </Badge>
  );
}

export function EmailHistory({
  result,
  searchParams,
  dict,
}: {
  result: EmailLogsPageResult;
  searchParams: Record<string, string | undefined>;
  dict: LanguageDictionary;
}) {
  const t = dict.marketingCenter.emailHistory;
  return (
    <Card>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">{t.title}</h3>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {t.totalCountLabel.replace("{count}", String(result.totalCount))}
        </span>
      </div>

      {result.logs.length === 0 ? (
        <EmptyState icon={Mail} title={t.empty} />
      ) : (
        <>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800 dark:text-slate-500">
                  <th className="py-2 pr-4 font-medium">{t.columns.recipient}</th>
                  <th className="py-2 pr-4 font-medium">{t.columns.subject}</th>
                  <th className="py-2 pr-4 font-medium">{t.columns.status}</th>
                  <th className="py-2 pr-4 font-medium">{t.columns.sent}</th>
                  <th className="py-2 pr-4 font-medium">{t.columns.delivered}</th>
                  <th className="py-2 pr-4 font-medium">{t.columns.opened}</th>
                  <th className="py-2 pr-4 font-medium">{t.columns.clicked}</th>
                  <th className="py-2 pr-0 text-right font-medium">{t.columns.actions}</th>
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
                      <StatusBadge status={log.status} dict={dict} />
                    </td>
                    <DateCell date={log.sentAt} />
                    <DateCell date={log.deliveredAt} />
                    <DateCell date={log.openedAt} />
                    <DateCell date={log.clickedAt} />
                    <td className="py-2 pr-0 text-right">
                      <DeleteEmailLogButton logId={log.id} recipient={log.recipient} dict={dict} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {result.totalPages > 1 && (
            <div className="mt-4">
              <EmailHistoryPagination page={result.page} totalPages={result.totalPages} searchParams={searchParams} dict={dict} />
            </div>
          )}
        </>
      )}
    </Card>
  );
}
