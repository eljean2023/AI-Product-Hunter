import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buildProductsHref } from "../../../../lib/products/url";
import type { LanguageDictionary } from "../../../../utils/languages";

// Reuses buildProductsHref (it takes a basePath param, so it's not actually lead-specific) rather
// than duplicating the query-string-preserving Prev/Next logic from
// app/dashboard/leads/_components/pagination.tsx.
export function EmailHistoryPagination({
  page,
  totalPages,
  searchParams,
  dict,
}: {
  page: number;
  totalPages: number;
  searchParams: Record<string, string | undefined>;
  dict: LanguageDictionary;
}) {
  const t = dict.marketingCenter.emailHistory.pagination;
  const hasPrevious = page > 1;
  const hasNext = page < totalPages;

  return (
    <div className="flex items-center justify-between">
      <p className="text-sm text-slate-500">
        {t.pageOf.replace("{current}", String(page)).replace("{total}", String(totalPages))}
      </p>
      <div className="flex items-center gap-2">
        <Link
          href={buildProductsHref(searchParams, { page: String(Math.max(1, page - 1)) }, "/dashboard/marketing")}
          aria-disabled={!hasPrevious}
          className={`flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300 ${
            hasPrevious
              ? "hover:border-slate-300 hover:bg-slate-50 dark:hover:border-slate-600 dark:hover:bg-slate-900"
              : "pointer-events-none opacity-40"
          }`}
        >
          <ChevronLeft className="h-4 w-4" />
          {t.previous}
        </Link>
        <Link
          href={buildProductsHref(searchParams, { page: String(page + 1) }, "/dashboard/marketing")}
          aria-disabled={!hasNext}
          className={`flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300 ${
            hasNext
              ? "hover:border-slate-300 hover:bg-slate-50 dark:hover:border-slate-600 dark:hover:bg-slate-900"
              : "pointer-events-none opacity-40"
          }`}
        >
          {t.next}
          <ChevronRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
