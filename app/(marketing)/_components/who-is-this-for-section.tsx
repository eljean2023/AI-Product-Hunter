import { Briefcase, Building2, Home, Store } from "lucide-react";
import type { LanguageDictionary } from "../../../utils/languages";
import { Card } from "../../../components/ui/card";

const AUDIENCE_ICONS = [Building2, Home, Briefcase, Store];

export function WhoIsThisForSection({ dict }: { dict: LanguageDictionary }) {
  return (
    <section className="mx-auto max-w-6xl px-6 py-[3.75rem]">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
          {dict.marketing.whoIsThisFor.title}
        </h2>
        <p className="mt-3 text-slate-600 dark:text-slate-400">{dict.marketing.whoIsThisFor.subtitle}</p>
      </div>

      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {dict.marketing.whoIsThisFor.items.map((item, index) => {
          const Icon = AUDIENCE_ICONS[index];
          return (
            <Card key={item.title} className="text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10">
                <Icon className="h-5 w-5 text-emerald-500" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-100">{item.title}</h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{item.description}</p>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
