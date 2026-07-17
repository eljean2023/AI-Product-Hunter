import type { LucideIcon } from "lucide-react";

export function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon?: LucideIcon;
  title: string;
  description?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
      {Icon && (
        <div className="mb-1 flex h-11 w-11 items-center justify-center rounded-xl border border-orange-500/20 bg-orange-500/5 dark:border-orange-500/15 dark:bg-orange-500/10">
          <Icon className="h-5 w-5 text-orange-500/70 dark:text-orange-400/80" />
        </div>
      )}
      <p className="text-sm font-medium text-stone-700 dark:text-stone-300">{title}</p>
      {description && <p className="max-w-sm text-sm text-stone-500">{description}</p>}
    </div>
  );
}
