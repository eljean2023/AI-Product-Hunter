"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { useDebouncedValue } from "../../../../lib/hooks/use-debounced-value";
import type { LanguageDictionary } from "../../../../utils/languages";
import { SALES_STATUS_OPTIONS } from "../../../../lib/leads/constants";

const STATUS_OPTIONS = ["PENDIENTE", "CALIFICADO", "CITA_AGENDADA"] as const;
const SEARCH_DEBOUNCE_MS = 350;

export interface AssignableMemberOption {
  id: string;
  name: string;
}

export function LeadsFilters({
  dict,
  industries,
  members,
  currentUserId,
}: {
  dict: LanguageDictionary;
  industries: string[];
  // Omitted entirely for a non-admin caller — their view is always "my leads," so a filter
  // with only one meaningful state would just be confusing chrome.
  members?: AssignableMemberOption[];
  currentUserId?: string;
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

  const statusLabels: Record<(typeof STATUS_OPTIONS)[number], string> = {
    PENDIENTE: dict.status.pending,
    CALIFICADO: dict.status.qualified,
    CITA_AGENDADA: dict.status.appointmentScheduled,
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={dict.leads.searchPlaceholder}
          className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder-slate-500"
        />
      </div>

      <select
        aria-label={dict.leads.filters.statusLabel}
        defaultValue={searchParams.get("status") ?? ""}
        onChange={(e) => updateParam("status", e.target.value)}
        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100"
      >
        <option value="">{dict.leads.filters.allStatuses}</option>
        {STATUS_OPTIONS.map((status) => (
          <option key={status} value={status}>
            {statusLabels[status]}
          </option>
        ))}
      </select>

      <select
        aria-label={dict.leads.filters.industryLabel}
        defaultValue={searchParams.get("industry") ?? ""}
        onChange={(e) => updateParam("industry", e.target.value)}
        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100"
      >
        <option value="">{dict.leads.filters.allIndustries}</option>
        {industries.map((industry) => (
          <option key={industry} value={industry}>
            {industry}
          </option>
        ))}
      </select>

      <select
        aria-label={dict.leads.filters.salesStatusLabel}
        defaultValue={searchParams.get("salesStatus") ?? ""}
        onChange={(e) => updateParam("salesStatus", e.target.value)}
        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100"
      >
        <option value="">{dict.leads.filters.allSalesStatuses}</option>
        {SALES_STATUS_OPTIONS.map((option) => (
          <option key={option} value={option}>
            {dict.followUp.salesStatusOptions[option]}
          </option>
        ))}
      </select>

      {members && (
        <select
          aria-label={dict.leads.filters.assigneeLabel}
          defaultValue={searchParams.get("assignee") ?? ""}
          onChange={(e) => updateParam("assignee", e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100"
        >
          <option value="">{dict.leads.filters.assigneeAllLeads}</option>
          {currentUserId && <option value={currentUserId}>{dict.leads.filters.assigneeMyLeads}</option>}
          <option value="unassigned">{dict.leads.filters.assigneeUnassigned}</option>
          {members.map((member) => (
            <option key={member.id} value={member.id}>
              {member.name}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}
