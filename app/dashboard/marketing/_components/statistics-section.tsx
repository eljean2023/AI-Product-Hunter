import { Card } from "../../../../components/ui/card";
import type { TemplateWithAuthors } from "../../../../lib/marketing/templates";
import { formatDateTime } from "../../../../lib/marketing/format-date";

export function StatisticsSection({ templates }: { templates: TemplateWithAuthors[] }) {
  return (
    <section>
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Statistics</h2>
      <Card>
        {templates.length === 0 ? (
          <p className="text-sm text-slate-600 dark:text-slate-400">No templates yet — create one to start tracking usage.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800 dark:text-slate-500">
                  <th className="py-2 pr-4 font-medium">Template</th>
                  <th className="py-2 pr-4 font-medium">Times Used</th>
                  <th className="py-2 pr-4 font-medium">Emails Sent</th>
                  <th className="py-2 pr-4 font-medium">Successes</th>
                  <th className="py-2 pr-4 font-medium">Failures</th>
                  <th className="py-2 pr-4 font-medium">Last Used</th>
                  <th className="py-2 pr-4 font-medium">Last Modified</th>
                  <th className="py-2 pr-0 font-medium">Created By</th>
                </tr>
              </thead>
              <tbody>
                {templates.map((template) => (
                  <tr key={template.id} className="border-b border-slate-100 last:border-0 dark:border-slate-900">
                    <td className="py-2 pr-4 text-slate-900 dark:text-slate-100">{template.name}</td>
                    <td className="py-2 pr-4 text-slate-600 dark:text-slate-400">{template.timesUsed}</td>
                    <td className="py-2 pr-4 text-slate-600 dark:text-slate-400">{template.emailsSent + template.emailsFailed}</td>
                    <td className="py-2 pr-4 text-emerald-600 dark:text-emerald-400">{template.emailsSent}</td>
                    <td className="py-2 pr-4 text-red-600 dark:text-red-400">{template.emailsFailed}</td>
                    <td className="py-2 pr-4 text-slate-500">{template.lastUsedAt ? formatDateTime(template.lastUsedAt) : "—"}</td>
                    <td className="py-2 pr-4 text-slate-500">{formatDateTime(template.updatedAt)}</td>
                    <td className="py-2 pr-0 text-slate-500">{template.createdBy?.name ?? "—"}</td>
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
