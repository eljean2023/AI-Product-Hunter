"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Search, Star } from "lucide-react";
import { getCategoryLabels } from "./template-category-labels";
import type { TemplateWithAuthors } from "../../../../lib/marketing/templates";
import type { LanguageDictionary } from "../../../../utils/languages";

const LANGUAGE_FLAGS: Record<string, string> = { en: "🇺🇸", es: "🇪🇸" };

export function TemplateSelector({
  templates,
  onSelect,
  dict,
}: {
  templates: TemplateWithAuthors[];
  onSelect: (template: TemplateWithAuthors) => void;
  dict: LanguageDictionary;
}) {
  const t = dict.marketingCenter.templateSelector;
  const categoryLabels = getCategoryLabels(dict);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return templates;
    return templates.filter((template) => template.name.toLowerCase().includes(query));
  }, [templates, search]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center justify-between rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition-colors duration-200 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300 dark:hover:bg-slate-900"
      >
        <span>{templates.length === 0 ? t.noTemplates : t.insertPlaceholder}</span>
        <ChevronDown className="h-4 w-4 text-slate-400" />
      </button>

      {open && templates.length > 0 && (
        <div className="absolute z-20 mt-1.5 w-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-slate-950">
          <div className="relative border-b border-slate-100 p-2 dark:border-slate-900">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              autoFocus
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full rounded-md border-none bg-slate-50 py-1.5 pl-7 pr-2 text-xs text-slate-900 outline-none dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="max-h-64 overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <p className="px-3 py-2 text-xs text-slate-500">{t.noMatches}</p>
            ) : (
              filtered.map((template) => (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => {
                    onSelect(template);
                    setOpen(false);
                    setSearch("");
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900"
                >
                  {template.isFavorite && <Star className="h-3 w-3 shrink-0 fill-amber-400 text-amber-400" />}
                  <span>{LANGUAGE_FLAGS[template.language] ?? "🌐"}</span>
                  <span className="flex-1 truncate font-medium">{template.name}</span>
                  <span className="shrink-0 text-[10px] uppercase text-slate-400">
                    {categoryLabels[template.category as keyof typeof categoryLabels]}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
