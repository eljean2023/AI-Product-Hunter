import { Card } from "../../../components/ui/card";
import { formatInTimeZone } from "../../../lib/datetime/timezone";
import type { RecentActivityItem } from "../../../lib/products/queries";
import type { Locale } from "../../../utils/languages";

export function RecentActivityTable({
  items,
  title,
  emptyLabel,
  locale,
  timeZone,
}: {
  items: RecentActivityItem[];
  title: string;
  emptyLabel: string;
  locale: Locale;
  // Company.timezone — defaults to UTC for the one caller (super-admin's cross-tenant feed)
  // that spans multiple companies at once and has no single timezone to anchor to.
  timeZone?: string;
}) {
  return (
    <Card>
      <h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-200">{title}</h3>
      {items.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-400 dark:text-slate-600">{emptyLabel}</p>
      ) : (
        <div className="max-h-[420px] overflow-y-auto overflow-x-auto">
          <table className="w-full text-left text-sm">
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="whitespace-nowrap py-3 pr-4 text-slate-500">
                    {formatInTimeZone(item.createdAt, timeZone ?? "UTC", locale, { dateStyle: "medium", timeStyle: "short" })}
                  </td>
                  <td className="py-3 pr-4 text-slate-800 dark:text-slate-200">{item.message}</td>
                  <td className="whitespace-nowrap py-3 text-right text-slate-500">
                    {item.userName ?? item.productName ?? "—"}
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
