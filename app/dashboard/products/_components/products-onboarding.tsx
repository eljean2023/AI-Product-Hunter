import { Search } from "lucide-react";
import { Card } from "../../../../components/ui/card";
import type { LanguageDictionary } from "../../../../utils/languages";
import { AnalyzeProductModal } from "./analyze-product-modal";

export function ProductsOnboarding({ dict, locked }: { dict: LanguageDictionary; locked: boolean }) {
  const copy = dict.productsOnboarding;

  return (
    <Card className="space-y-6">
      <div>
        <p className="text-sm font-semibold text-stone-900 dark:text-stone-50">{copy.title}</p>
        <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">{copy.subtitle}</p>
      </div>

      <div className="flex flex-col items-start gap-3 rounded-xl border border-stone-200 p-4 dark:border-stone-800 sm:max-w-xs">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-orange-500/30 bg-orange-500/10">
          <Search className="h-4 w-4 text-orange-600 dark:text-orange-400" />
        </div>
        <div>
          <p className="text-sm font-medium text-stone-900 dark:text-stone-100">{copy.analyzeFirst.title}</p>
          <p className="mt-1 text-xs text-stone-500 dark:text-stone-500">{copy.analyzeFirst.description}</p>
        </div>
        <AnalyzeProductModal dict={dict} locked={locked} />
      </div>
    </Card>
  );
}
