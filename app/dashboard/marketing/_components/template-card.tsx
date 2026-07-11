"use client";

import { Copy, Pencil, Star } from "lucide-react";
import { Card } from "../../../../components/ui/card";
import { Badge } from "../../../../components/ui/badge";
import { duplicateTemplateAction, toggleFavoriteTemplateAction } from "../actions";
import { DeleteTemplateButton } from "./delete-template-button";
import { CATEGORY_LABELS } from "./template-category-labels";
import type { TemplateWithAuthors } from "../../../../lib/marketing/templates";
import { formatDate } from "../../../../lib/marketing/format-date";

const LANGUAGE_FLAGS: Record<string, string> = { en: "🇺🇸", es: "🇪🇸" };

export function TemplateCard({
  template,
  onUse,
  onEdit,
}: {
  template: TemplateWithAuthors;
  onUse: (template: TemplateWithAuthors) => void;
  onEdit: (template: TemplateWithAuthors) => void;
}) {
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">{template.name}</p>
        <form action={toggleFavoriteTemplateAction}>
          <input type="hidden" name="templateId" value={template.id} />
          <input type="hidden" name="nextFavorite" value={(!template.isFavorite).toString()} />
          <button
            type="submit"
            aria-label={template.isFavorite ? "Unpin favorite" : "Pin as favorite"}
            className="rounded-md p-0.5 text-slate-400 transition-colors hover:text-amber-500"
          >
            <Star className={`h-4 w-4 ${template.isFavorite ? "fill-amber-400 text-amber-400" : ""}`} />
          </button>
        </form>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <Badge variant="info">{CATEGORY_LABELS[template.category as keyof typeof CATEGORY_LABELS]}</Badge>
        <Badge variant="neutral">
          {LANGUAGE_FLAGS[template.language] ?? "🌐"} {template.language.toUpperCase()}
        </Badge>
        <Badge variant="success">Editable</Badge>
      </div>

      <p className="line-clamp-2 text-xs text-slate-500 dark:text-slate-400">{template.subject}</p>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-500">
        <span>Used {template.timesUsed}×</span>
        <span>Sent {template.emailsSent}</span>
        <span>Last used {template.lastUsedAt ? formatDate(template.lastUsedAt) : "Never"}</span>
      </div>
      <p className="text-xs text-slate-400 dark:text-slate-600">
        Created by {template.createdBy?.name ?? "—"} · Updated {formatDate(template.updatedAt)}
      </p>

      <div className="mt-1 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onUse(template)}
          className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-600"
        >
          Use
        </button>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(template)}
            aria-label="Edit template"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <form action={duplicateTemplateAction}>
            <input type="hidden" name="templateId" value={template.id} />
            <button
              type="submit"
              aria-label="Duplicate template"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
          </form>
          <DeleteTemplateButton templateId={template.id} />
        </div>
      </div>
    </Card>
  );
}
