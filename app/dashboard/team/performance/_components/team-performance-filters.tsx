"use client";

import { useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { TEAM_ACTIVITY_TYPES } from "../../../../../lib/products/constants";
import type { LanguageDictionary } from "../../../../../utils/languages";
import { activityTypeLabel } from "./team-activity-timeline";

export type PerformanceRange = "today" | "yesterday" | "week" | "month" | "custom";

export interface PerformanceMemberOption {
  id: string;
  name: string;
}

export function TeamPerformanceFilters({
  dict,
  members,
  range,
}: {
  dict: LanguageDictionary;
  members: PerformanceMemberOption[];
  range: PerformanceRange;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value);
    else params.delete(key);
    if (key !== "page") params.set("page", "1");

    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
      <select
        aria-label={dict.teamPerformance.filterRangeLabel}
        defaultValue={range}
        onChange={(e) => updateParam("range", e.target.value)}
        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100"
      >
        <option value="today">{dict.teamPerformance.filterRangeToday}</option>
        <option value="yesterday">{dict.teamPerformance.filterRangeYesterday}</option>
        <option value="week">{dict.teamPerformance.filterRangeWeek}</option>
        <option value="month">{dict.teamPerformance.filterRangeMonth}</option>
        <option value="custom">{dict.teamPerformance.filterRangeCustom}</option>
      </select>

      {range === "custom" && (
        <>
          <input
            type="date"
            aria-label={dict.teamPerformance.filterFromLabel}
            defaultValue={searchParams.get("from") ?? ""}
            onChange={(e) => updateParam("from", e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100"
          />
          <input
            type="date"
            aria-label={dict.teamPerformance.filterToLabel}
            defaultValue={searchParams.get("to") ?? ""}
            onChange={(e) => updateParam("to", e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100"
          />
        </>
      )}

      <select
        aria-label={dict.teamPerformance.filterMemberLabel}
        defaultValue={searchParams.get("member") ?? ""}
        onChange={(e) => updateParam("member", e.target.value)}
        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100"
      >
        <option value="">{dict.teamPerformance.filterMemberAll}</option>
        {members.map((member) => (
          <option key={member.id} value={member.id}>
            {member.name}
          </option>
        ))}
      </select>

      <select
        aria-label={dict.teamPerformance.filterTypeLabel}
        defaultValue={searchParams.get("type") ?? ""}
        onChange={(e) => updateParam("type", e.target.value)}
        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100"
      >
        <option value="">{dict.teamPerformance.filterTypeAll}</option>
        {TEAM_ACTIVITY_TYPES.map((type) => (
          <option key={type} value={type}>
            {activityTypeLabel(type, dict)}
          </option>
        ))}
      </select>
    </div>
  );
}
