import Link from "next/link";
import { Phone, Mail, MessageCircle, Users, MonitorPlay, FileText, MoreHorizontal, type LucideIcon } from "lucide-react";
import { Card } from "../../../components/ui/card";
import { formatInTimeZone } from "../../../lib/datetime/timezone";
import type { TodaysFollowUpItem } from "../../../lib/leads/queries";
import type { LanguageDictionary, Locale } from "../../../utils/languages";

export const NEXT_ACTION_ICON: Record<string, LucideIcon> = {
  CALL: Phone,
  EMAIL: Mail,
  WHATSAPP: MessageCircle,
  MEETING: Users,
  DEMO: MonitorPlay,
  PROPOSAL: FileText,
  OTHER: MoreHorizontal,
};

export function TodaysFollowUps({
  items,
  dict,
  locale,
  timeZone,
  basePath = "/dashboard",
}: {
  items: TodaysFollowUpItem[];
  dict: LanguageDictionary;
  locale: Locale;
  // Company.timezone — every timestamp on this card renders in the company's zone, not
  // whichever zone the server process happens to be running in.
  timeZone: string;
  basePath?: string;
}) {
  return (
    <Card>
      <h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-200">{dict.followUp.todaysFollowUpsTitle}</h3>
      {items.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-400 dark:text-slate-600">{dict.followUp.todaysFollowUpsEmpty}</p>
      ) : (
        <ul className="divide-y divide-slate-200 dark:divide-slate-800">
          {items.map((item) => {
            const Icon = (item.nextAction && NEXT_ACTION_ICON[item.nextAction]) || MoreHorizontal;
            const actionLabel = item.nextAction
              ? dict.followUp.nextActionOptions[item.nextAction as keyof typeof dict.followUp.nextActionOptions]
              : null;
            return (
              <li key={item.id} className="flex items-center justify-between gap-3 py-3">
                <Link
                  href={`${basePath}/leads/${item.id}`}
                  className="flex items-center gap-2.5 text-sm font-medium text-slate-800 hover:text-emerald-500 dark:text-slate-200 dark:hover:text-emerald-300"
                >
                  <Icon className="h-4 w-4 shrink-0 text-slate-400" />
                  {actionLabel ? `${actionLabel} ${item.name}` : item.name}
                </Link>
                <span className="shrink-0 text-xs text-slate-500">
                  {formatInTimeZone(item.followUpAt, timeZone, locale, { timeStyle: "short" })}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
