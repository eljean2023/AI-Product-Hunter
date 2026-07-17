import Link from "next/link";
import type { LanguageDictionary } from "../../../../utils/languages";

export function HighOpportunityIndicator({ count, dict }: { count: number; dict: LanguageDictionary }) {
  const message = dict.products.highOpportunityFilter.attentionMessage.replace("{count}", String(count));

  return (
    <Link
      href="/dashboard/products?priority=high"
      title={message}
      aria-label={message}
      className="inline-flex items-center gap-2 rounded-lg border border-orange-400/40 bg-gradient-to-r from-amber-500/15 to-orange-500/15 px-3 py-2 text-sm font-medium text-orange-700 transition-colors duration-200 hover:from-amber-500/25 hover:to-orange-500/25 dark:text-orange-300"
    >
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-orange-600">
        <span className="text-xs font-bold leading-none text-white">{count}</span>
      </span>
      {dict.products.highOpportunityFilter.label}
    </Link>
  );
}
