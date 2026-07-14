import { Building2, Hash, Mail, MessagesSquare, Workflow } from "lucide-react";
import type { LanguageDictionary } from "../../../utils/languages";
import { Card } from "../../../components/ui/card";
import { Badge } from "../../../components/ui/badge";

const INTEGRATION_ICONS = [Hash, Workflow, Building2, MessagesSquare, Mail];

export function IntegrationsSection({ dict }: { dict: LanguageDictionary }) {
  return (
    <section className="border-y border-slate-200 bg-white/60 py-[3.75rem] dark:border-slate-900 dark:bg-slate-900/20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">{dict.marketing.integrations.title}</h2>
          <p className="mt-3 text-slate-600 dark:text-slate-400">{dict.marketing.integrations.subtitle}</p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {dict.marketing.integrations.items.map((item, index) => {
            const Icon = INTEGRATION_ICONS[index % INTEGRATION_ICONS.length];
            return (
              <Card key={item.name} className="flex flex-col items-center gap-3 p-5 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/40">
                  <Icon className="h-5 w-5 text-slate-500 dark:text-slate-400" />
                </div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{item.name}</h3>
                <p className="text-xs text-slate-500">{item.description}</p>
                <Badge variant="neutral">{dict.marketing.integrations.comingSoonLabel}</Badge>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
