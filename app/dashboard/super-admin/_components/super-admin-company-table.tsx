import { Card } from "../../../../components/ui/card";
import type { LanguageDictionary } from "../../../../utils/languages";

export interface SuperAdminCompanyRow {
  id: string;
  name: string;
  userCount: number;
  productCount: number;
  createdAtLabel: string;
}

export function SuperAdminCompanyTable({
  dict,
  companies,
}: {
  dict: LanguageDictionary;
  companies: SuperAdminCompanyRow[];
}) {
  return (
    <Card>
      <h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-200">
        {dict.superAdminPage.companyTableTitle}
      </h3>
      {companies.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-500">{dict.superAdminPage.companyTableEmpty}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800 dark:text-slate-500">
                <th className="py-2 pr-4 font-medium">{dict.superAdminPage.companyTableName}</th>
                <th className="py-2 pr-4 font-medium">{dict.superAdminPage.companyTableUsers}</th>
                <th className="py-2 pr-4 font-medium">{dict.superAdminPage.companyTableLeads}</th>
                <th className="py-2 pr-0 font-medium">{dict.superAdminPage.companyTableCreated}</th>
              </tr>
            </thead>
            <tbody>
              {companies.map((company) => (
                <tr key={company.id} className="border-b border-slate-100 last:border-0 dark:border-slate-900">
                  <td className="py-2 pr-4 text-slate-800 dark:text-slate-200">{company.name}</td>
                  <td className="py-2 pr-4 text-slate-500">{company.userCount}</td>
                  <td className="py-2 pr-4 text-slate-500">{company.productCount}</td>
                  <td className="py-2 pr-0 text-slate-500">{company.createdAtLabel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
