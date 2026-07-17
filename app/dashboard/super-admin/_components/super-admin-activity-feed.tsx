import { Card } from "../../../../components/ui/card";
import type { GlobalRecentActivityItem } from "../../../../lib/products/queries";
import type { LanguageDictionary, Locale } from "../../../../utils/languages";

export function SuperAdminActivityFeed({
  dict,
  activity,
  locale,
}: {
  dict: LanguageDictionary;
  activity: GlobalRecentActivityItem[];
  locale: Locale;
}) {
  const dateFormatter = new Intl.DateTimeFormat(locale === "es" ? "es-ES" : "en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <Card>
      <h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-200">
        {dict.superAdminPage.activityFeedTitle}
      </h3>
      {activity.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-500">{dict.superAdminPage.activityFeedEmpty}</p>
      ) : (
        <ol className="space-y-4 border-l border-slate-200 pl-4 dark:border-slate-800">
          {activity.map((entry) => (
            <li key={entry.id} className="relative">
              <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full border-2 border-slate-50 bg-emerald-500 dark:border-slate-950" />
              <p className="text-sm text-slate-800 dark:text-slate-200">{entry.message}</p>
              <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                {entry.companyName && (
                  <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-1.5 py-0.5 text-emerald-700 dark:text-emerald-300">
                    {entry.companyName}
                  </span>
                )}
                {dateFormatter.format(entry.createdAt)}
              </p>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
