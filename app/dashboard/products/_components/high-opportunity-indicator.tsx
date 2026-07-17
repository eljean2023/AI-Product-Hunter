import Link from "next/link";
import type { LanguageDictionary } from "../../../../utils/languages";

export function HighOpportunityIndicator({ count, dict }: { count: number; dict: LanguageDictionary }) {
  const message = dict.products.highOpportunityFilter.attentionMessage.replace("{count}", String(count));

  return (
    <Link
      href="/dashboard/products?priority=high"
      title={message}
      aria-label={message}
      className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm font-medium text-emerald-700 transition-colors duration-200 hover:bg-emerald-500/20 dark:text-emerald-300"
    >
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500">
        <span className="text-xs font-bold leading-none text-red-600">{count}</span>
      </span>
      {dict.products.highOpportunityFilter.label}
    </Link>
  );
}
