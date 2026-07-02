import { Card } from "../../../components/ui/card";
import type { RecentActivityItem } from "../../../lib/leads/queries";
import type { Locale } from "../../../utils/languages";

function formatActivityDate(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === "es" ? "es-ES" : "en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function RecentActivityTable({
  items,
  title,
  emptyLabel,
  locale,
}: {
  items: RecentActivityItem[];
  title: string;
  emptyLabel: string;
  locale: Locale;
}) {
  return (
    <Card>
      <h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-200">{title}</h3>
      {items.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-400 dark:text-slate-600">{emptyLabel}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="whitespace-nowrap py-3 pr-4 text-slate-500">
                    {formatActivityDate(item.createdAt, locale)}
                  </td>
                  <td className="py-3 pr-4 text-slate-800 dark:text-slate-200">{item.message}</td>
                  <td className="whitespace-nowrap py-3 text-right text-slate-500">
                    {item.userName ?? item.leadName ?? "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
