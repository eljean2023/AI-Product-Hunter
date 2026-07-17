import { Search } from "lucide-react";
import { Card } from "../../../../components/ui/card";
import type { LanguageDictionary } from "../../../../utils/languages";
import { AnalyzeProductModal } from "./analyze-product-modal";

export function ProductsOnboarding({ dict, locked }: { dict: LanguageDictionary; locked: boolean }) {
  const copy = dict.productsOnboarding;

  return (
    <Card className="space-y-6">
      <div>
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">{copy.title}</p>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{copy.subtitle}</p>
      </div>

      <div className="flex flex-col items-start gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800 sm:max-w-xs">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/40">
          <Search className="h-4 w-4 text-slate-500 dark:text-slate-400" />
        </div>
        <div>
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{copy.analyzeFirst.title}</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-500">{copy.analyzeFirst.description}</p>
        </div>
        <AnalyzeProductModal dict={dict} locked={locked} />
      </div>
    </Card>
  );
}
