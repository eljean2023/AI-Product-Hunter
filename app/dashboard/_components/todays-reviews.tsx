import Link from "next/link";
import { ClipboardList } from "lucide-react";
import { Card } from "../../../components/ui/card";
import { formatInTimeZone } from "../../../lib/datetime/timezone";
import type { TodaysReviewItem } from "../../../lib/products/queries";
import type { LanguageDictionary, Locale } from "../../../utils/languages";

export function TodaysReviews({
  items,
  dict,
  locale,
  timeZone,
  basePath = "/dashboard",
}: {
  items: TodaysReviewItem[];
  dict: LanguageDictionary;
  locale: Locale;
  // Company.timezone — every timestamp on this card renders in the company's zone, not
  // whichever zone the server process happens to be running in.
  timeZone: string;
  basePath?: string;
}) {
  return (
    <Card>
      <h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-200">{dict.evaluation.todaysReviewsTitle}</h3>
      {items.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-400 dark:text-slate-600">{dict.evaluation.todaysReviewsEmpty}</p>
      ) : (
        <ul className="divide-y divide-slate-200 dark:divide-slate-800">
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-3 py-3">
              <Link
                href={`${basePath}/products/${item.id}`}
                className="flex items-center gap-2.5 text-sm font-medium text-slate-800 hover:text-emerald-500 dark:text-slate-200 dark:hover:text-emerald-300"
              >
                <ClipboardList className="h-4 w-4 shrink-0 text-slate-400" />
                {item.nextStep ? `${item.nextStep} — ${item.name}` : item.name}
              </Link>
              <span className="shrink-0 text-xs text-slate-500">
                {formatInTimeZone(item.reviewAt, timeZone, locale, { timeStyle: "short" })}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
