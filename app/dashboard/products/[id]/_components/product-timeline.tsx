import { formatInTimeZone } from "../../../../../lib/datetime/timezone";
import type { LanguageDictionary, Locale } from "../../../../../utils/languages";

export interface TimelineEntry {
  id: string;
  message: string;
  createdAt: Date;
}

export function ProductTimeline({
  entries,
  dict,
  locale,
  timeZone,
}: {
  entries: TimelineEntry[];
  dict: LanguageDictionary;
  locale: Locale;
  timeZone: string;
}) {
  if (entries.length === 0) {
    return <p className="text-sm text-slate-400 dark:text-slate-600">{dict.productDetail.timelineEmpty}</p>;
  }

  return (
    <ol className="space-y-4 border-l border-slate-200 pl-4 dark:border-slate-800">
      {entries.map((entry) => (
        <li key={entry.id} className="relative">
          <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full border-2 border-slate-50 bg-emerald-500 dark:border-slate-950" />
          <p className="text-sm text-slate-800 dark:text-slate-200">{entry.message}</p>
          <p className="mt-0.5 text-xs text-slate-500">
            {formatInTimeZone(entry.createdAt, timeZone, locale, { dateStyle: "medium", timeStyle: "short" })}
          </p>
        </li>
      ))}
    </ol>
  );
}
