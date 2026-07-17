import type { ReactNode } from "react";
import { AccordionItem } from "../../../../../components/ui/accordion";

export function PerformanceSection({
  icon,
  sectionLabel,
  badge,
  children,
}: {
  icon: ReactNode;
  sectionLabel: string;
  badge?: ReactNode;
  children: ReactNode;
}) {
  return (
    <AccordionItem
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
      <div className="space-y-4 pt-2">{children}</div>
    </AccordionItem>
  );
}
