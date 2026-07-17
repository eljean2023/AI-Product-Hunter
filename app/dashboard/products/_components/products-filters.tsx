"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { useDebouncedValue } from "../../../../lib/hooks/use-debounced-value";
import type { LanguageDictionary } from "../../../../utils/languages";
import { EVALUATION_STATUS_OPTIONS } from "../../../../lib/products/constants";

const SEARCH_DEBOUNCE_MS = 350;

const fieldClass =
  "rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 outline-none transition-colors duration-200 focus:border-orange-500/50 focus:ring-1 focus:ring-orange-500/30 dark:border-stone-800 dark:bg-stone-950/60 dark:text-stone-100";

type SortOption = "score" | "newest" | "name";

const SORT_PARAMS: Record<SortOption, { sort: string; direction: string }> = {
  score: { sort: "opportunityScore", direction: "desc" },
  newest: { sort: "createdAt", direction: "desc" },
  name: { sort: "name", direction: "asc" },
};

function currentSortOption(sort: string | null): SortOption {
  if (sort === "name") return "name";
  if (sort === "createdAt") return "newest";
  return "score";
}

export function ProductsFilters({
  dict,
  categories,
}: {
  dict: LanguageDictionary;
  categories: string[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const debouncedSearch = useDebouncedValue(search, SEARCH_DEBOUNCE_MS);

  useEffect(() => {
    const currentSearch = searchParams.get("search") ?? "";
    if (debouncedSearch === currentSearch) return;

    const params = new URLSearchParams(searchParams);
    if (debouncedSearch) params.set("search", debouncedSearch);
    else params.delete("search");
    params.set("page", "1");

    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value);
    else params.delete(key);
    params.set("page", "1");

    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  }

  function updateSort(value: string) {
    const mapping = SORT_PARAMS[value as SortOption];
    const params = new URLSearchParams(searchParams);
    params.set("sort", mapping.sort);
    params.set("direction", mapping.direction);
    params.set("page", "1");

    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={dict.products.searchPlaceholder}
          className={`${fieldClass} w-full py-2 pl-9 pr-3 placeholder-stone-400 dark:placeholder-stone-500`}
        />
      </div>

      <select
        aria-label={dict.products.filters.evaluationStatusLabel}
        defaultValue={searchParams.get("evaluationStatus") ?? ""}
        onChange={(e) => updateParam("evaluationStatus", e.target.value)}
        className={fieldClass}
      >
        <option value="">{dict.products.filters.allEvaluationStatuses}</option>
        {EVALUATION_STATUS_OPTIONS.map((option) => (
          <option key={option} value={option}>
            {dict.evaluation.evaluationStatusOptions[option]}
          </option>
        ))}
      </select>

      <select
        aria-label={dict.products.filters.categoryLabel}
        defaultValue={searchParams.get("category") ?? ""}
        onChange={(e) => updateParam("category", e.target.value)}
        className={fieldClass}
      >
        <option value="">{dict.products.filters.allCategories}</option>
        {categories.map((category) => (
          <option key={category} value={category}>
            {category}
          </option>
        ))}
      </select>

      <select
        aria-label={dict.products.sort.label}
        defaultValue={currentSortOption(searchParams.get("sort"))}
        onChange={(e) => updateSort(e.target.value)}
        className={fieldClass}
      >
        <option value="score">{dict.products.sort.score}</option>
        <option value="newest">{dict.products.sort.newest}</option>
        <option value="name">{dict.products.sort.name}</option>
      </select>
    </div>
  );
}
