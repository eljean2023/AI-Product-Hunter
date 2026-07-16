import type { ReactNode } from "react";
import { AccordionItem } from "../../../components/ui/accordion";

export function DashboardSection({
  icon,
  sectionLabel,
  subtitle,
  badge,
  defaultOpen = false,
  children,
}: {
  icon: string;
  sectionLabel: string;
  subtitle?: string;
  badge?: ReactNode;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  return (
    <AccordionItem
      defaultOpen={defaultOpen}
      title={
        <span className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-slate-50">
          <span aria-hidden="true">{icon}</span>
          {sectionLabel}
          {badge}
        </span>
      }
    >
      <div className="space-y-4 pt-2">
        {subtitle && <p className="text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>}
        {children}
      </div>
    </AccordionItem>
  );
}
