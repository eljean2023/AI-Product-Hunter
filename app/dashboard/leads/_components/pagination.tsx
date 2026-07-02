import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buildLeadsHref } from "../../../../lib/leads/url";
import type { LanguageDictionary } from "../../../../utils/languages";

export function Pagination({
  page,
  totalPages,
  dict,
  searchParams,
}: {
  page: number;
  totalPages: number;
  dict: LanguageDictionary;
  searchParams: Record<string, string | undefined>;
}) {
  const hasPrevious = page > 1;
  const hasNext = page < totalPages;

  return (
    <div className="flex items-center justify-between">
      <p className="text-sm text-slate-500">
        {dict.leads.pagination.pageOf.replace("{current}", String(page)).replace("{total}", String(totalPages))}
      </p>
      <div className="flex items-center gap-2">
        <Link
          href={buildLeadsHref(searchParams, { page: String(Math.max(1, page - 1)) })}
          aria-disabled={!hasPrevious}
          className={`flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-1.5 text-sm text-slate-300 transition-colors duration-200 ${
            hasPrevious ? "hover:border-slate-600 hover:bg-slate-900" : "pointer-events-none opacity-40"
          }`}
        >
          <ChevronLeft className="h-4 w-4" />
          {dict.leads.pagination.previous}
        </Link>
        <Link
          href={buildLeadsHref(searchParams, { page: String(page + 1) })}
          aria-disabled={!hasNext}
          className={`flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-1.5 text-sm text-slate-300 transition-colors duration-200 ${
            hasNext ? "hover:border-slate-600 hover:bg-slate-900" : "pointer-events-none opacity-40"
          }`}
        >
          {dict.leads.pagination.next}
          <ChevronRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
