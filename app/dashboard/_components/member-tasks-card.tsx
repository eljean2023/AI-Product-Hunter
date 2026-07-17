import Link from "next/link";
import { AlertCircle, ClipboardList } from "lucide-react";
import { Card } from "../../../components/ui/card";
import { Badge, type BadgeVariant } from "../../../components/ui/badge";
import { EmptyState } from "../../../components/ui/empty-state";
import { formatInTimeZone, startOfDayInTimeZone } from "../../../lib/datetime/timezone";
import type { MemberTaskItem } from "../../../lib/products/queries";
import type { LanguageDictionary, Locale } from "../../../utils/languages";

type TaskStatus = "overdue" | "today" | "tomorrow" | "upcoming";

const STATUS_VARIANT: Record<TaskStatus, BadgeVariant> = {
  overdue: "warning",
  today: "info",
  tomorrow: "neutral",
  upcoming: "neutral",
};

// Overdue = strictly past the exact due instant (matches getProductsNeedingAttention's overdue
// definition); Today/Tomorrow are calendar-day buckets in the COMPANY's local day, not the
// server's — same boundary technique as getTodaysReviews' query window.
function classifyTaskStatus(reviewAt: Date, now: Date, timeZone: string): TaskStatus {
  if (reviewAt.getTime() < now.getTime()) return "overdue";

  const todayStart = startOfDayInTimeZone(now, timeZone);
  const tomorrowStart = new Date(todayStart);
  tomorrowStart.setUTCDate(tomorrowStart.getUTCDate() + 1);
  const dayAfterStart = new Date(tomorrowStart);
  dayAfterStart.setUTCDate(dayAfterStart.getUTCDate() + 1);

  if (reviewAt.getTime() < tomorrowStart.getTime()) return "today";
  if (reviewAt.getTime() < dayAfterStart.getTime()) return "tomorrow";
  return "upcoming";
}

export function MemberTasksCard({
  tasks,
  dict,
  locale,
  timeZone,
}: {
  tasks: MemberTaskItem[];
  dict: LanguageDictionary;
  locale: Locale;
  timeZone: string;
}) {
  const t = dict.dashboardHome.myTasks;
  const now = new Date();
  const statusLabel: Record<TaskStatus, string> = {
    overdue: t.statusOverdue,
    today: t.statusToday,
    tomorrow: t.statusTomorrow,
    upcoming: t.statusUpcoming,
  };

  return (
    <Card>
      <h3 className="mb-1 text-sm font-semibold text-slate-800 dark:text-slate-200">{t.title}</h3>
      <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">{t.subtitle}</p>

      {tasks.length === 0 ? (
        <EmptyState icon={AlertCircle} title={t.empty} />
      ) : (
        <ul className="divide-y divide-slate-200 dark:divide-slate-800">
          {tasks.map((task) => {
            const status = classifyTaskStatus(task.reviewAt, now, timeZone);

            return (
              <li key={task.id} className="flex items-center justify-between gap-3 py-3">
                <Link href={`/dashboard/products/${task.id}`} className="flex min-w-0 items-center gap-2.5">
                  <ClipboardList className="h-4 w-4 shrink-0 text-slate-400" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-slate-800 hover:text-emerald-500 dark:text-slate-200 dark:hover:text-emerald-300">
                      {task.nextStep ? `${task.nextStep} — ${task.name}` : task.name}
                    </span>
                    <span className="block truncate text-xs text-slate-500 dark:text-slate-500">
                      {task.category} · {formatInTimeZone(task.reviewAt, timeZone, locale, { dateStyle: "medium", timeStyle: "short" })}
                    </span>
                  </span>
                </Link>
                <Badge variant={STATUS_VARIANT[status]} className="shrink-0">
                  {statusLabel[status]}
                </Badge>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
