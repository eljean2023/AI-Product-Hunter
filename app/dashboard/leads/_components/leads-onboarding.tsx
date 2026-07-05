import type { ReactNode } from "react";
import Link from "next/link";
import { UserPlus, FileSpreadsheet, Code2, Globe } from "lucide-react";
import { Card } from "../../../../components/ui/card";
import type { LanguageDictionary } from "../../../../utils/languages";
import { AddLeadModal } from "./add-lead-modal";
import { ImportCsvModal } from "./import-csv-modal";

export function LeadsOnboarding({ dict, locked }: { dict: LanguageDictionary; locked: boolean }) {
  const copy = dict.leadsOnboarding;

  return (
    <Card className="space-y-6">
      <div>
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">{copy.title}</p>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{copy.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <OnboardingCard icon={UserPlus} title={copy.addManually.title} description={copy.addManually.description}>
          <AddLeadModal dict={dict} locked={locked} />
        </OnboardingCard>

        <OnboardingCard icon={FileSpreadsheet} title={copy.importCsv.title} description={copy.importCsv.description}>
          <ImportCsvModal dict={dict} locked={locked} />
        </OnboardingCard>

        <OnboardingCard icon={Code2} title={copy.connectApi.title} description={copy.connectApi.description}>
          <Link
            href="/dashboard/settings#lead-ingestion"
            className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-300 dark:hover:bg-slate-900"
          >
            {copy.connectApi.cta}
          </Link>
        </OnboardingCard>

        <OnboardingCard icon={Globe} title={copy.embedForm.title} description={copy.embedForm.description}>
          <Link
            href="/dashboard/settings#lead-ingestion"
            className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-300 dark:hover:bg-slate-900"
          >
            {copy.embedForm.cta}
          </Link>
        </OnboardingCard>
      </div>
    </Card>
  );
}

function OnboardingCard({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: typeof UserPlus;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/40">
        <Icon className="h-4 w-4 text-slate-500 dark:text-slate-400" />
      </div>
      <div>
        <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{title}</p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-500">{description}</p>
      </div>
      {children}
    </div>
  );
}
