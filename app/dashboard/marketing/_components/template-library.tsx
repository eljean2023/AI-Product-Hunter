"use client";

import { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { TemplateCard } from "./template-card";
import { TemplateFormModal, type TemplateFormInitial } from "./template-form-modal";
import { getCategoryLabels } from "./template-category-labels";
import { TEMPLATE_CATEGORIES, type TemplateCategoryValue } from "../../../../lib/marketing/template.schemas";
import type { TemplateWithAuthors } from "../../../../lib/marketing/templates";
import type { LanguageDictionary } from "../../../../utils/languages";

export function TemplateLibrary({
  templates,
  onUse,
  dict,
}: {
  templates: TemplateWithAuthors[];
  onUse: (template: TemplateWithAuthors) => void;
  dict: LanguageDictionary;
}) {
  const t = dict.marketingCenter.templateLibrary;
  const categoryLabels = getCategoryLabels(dict);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<TemplateCategoryValue | "ALL">("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<TemplateFormInitial | null>(null);

  // Server order already puts favorites first (see getTemplatesForViewer) — filtering here
  // preserves that order instead of re-sorting.
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return templates.filter((template) => {
      if (categoryFilter !== "ALL" && template.category !== categoryFilter) return false;
      if (!query) return true;
      return template.name.toLowerCase().includes(query) || template.subject.toLowerCase().includes(query);
    });
  }, [templates, search, categoryFilter]);

  function openCreate() {
    setEditing(null);
    setModalOpen(true);
  }

  function openEdit(template: TemplateWithAuthors) {
    setEditing({
      id: template.id,
      name: template.name,
      subject: template.subject,
      message: template.message,
      language: template.language as TemplateFormInitial["language"],
      category: template.category as TemplateCategoryValue,
    });
    setModalOpen(true);
  }

  return (
    <section>
      <TemplateFormModal open={modalOpen} onClose={() => setModalOpen(false)} initial={editing} dict={dict} />

      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{t.sectionTitle}</h2>
        <button
          type="button"
          onClick={openCreate}
          className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-600"
        >
          <Plus className="h-3.5 w-3.5" />
          {t.newTemplateButton}
        </button>
      </div>

      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder-slate-500"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(event) => setCategoryFilter(event.target.value as TemplateCategoryValue | "ALL")}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100"
        >
          <option value="ALL">{t.allCategoriesOption}</option>
          {TEMPLATE_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {categoryLabels[category]}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
          {templates.length === 0 ? t.emptyNoTemplates : t.emptyNoMatches}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((template) => (
            <TemplateCard key={template.id} template={template} onUse={onUse} onEdit={openEdit} dict={dict} />
          ))}
        </div>
      )}
    </section>
  );
}
