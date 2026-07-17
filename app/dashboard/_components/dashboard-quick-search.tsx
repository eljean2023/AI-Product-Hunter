"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import type { LanguageDictionary } from "../../../utils/languages";

// The primary way into Product Explorer from the dashboard home "command center" — a direct
// path to search rather than making the user go find the search box on another page first.
export function DashboardQuickSearch({ dict }: { dict: LanguageDictionary }) {
  const router = useRouter();
  const [value, setValue] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (value.trim()) params.set("search", value.trim());
    const query = params.toString();
    router.push(`/dashboard/products${query ? `?${query}` : ""}`);
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <form onSubmit={handleSubmit} className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={dict.dashboardHome.quickSearchPlaceholder}
          className="w-full rounded-lg border border-stone-200 bg-white py-2.5 pl-9 pr-3 text-sm text-stone-900 placeholder-stone-400 outline-none transition-colors duration-200 focus:border-orange-500/50 focus:ring-1 focus:ring-orange-500/30 dark:border-stone-800 dark:bg-stone-950/60 dark:text-stone-100 dark:placeholder-stone-500"
        />
      </form>
      <Link
        href="/dashboard/products"
        className="flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-600 px-4 py-2.5 text-sm font-medium text-white transition-opacity duration-200 hover:opacity-90"
      >
        {dict.dashboardHome.exploreButton}
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}
