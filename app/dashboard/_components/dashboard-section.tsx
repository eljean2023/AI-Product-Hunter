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
  icon: ReactNode;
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
        <span className="flex items-center gap-2 text-base font-semibold text-stone-900 dark:text-stone-50">
          <span className="flex text-orange-600 dark:text-orange-400" aria-hidden="true">
            {icon}
          </span>
          {sectionLabel}
          {badge}
        </span>
      }
    >
      <div className="space-y-4 pt-2">
        {subtitle && <p className="text-sm text-stone-600 dark:text-stone-400">{subtitle}</p>}
        {children}
      </div>
    </AccordionItem>
  );
}
