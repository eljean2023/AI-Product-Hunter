import type { ReactNode } from "react";
import { AccordionItem } from "../../../../components/ui/accordion";

export function SettingsSection({
  icon,
  sectionLabel,
  subtitle,
  children,
}: {
  icon: ReactNode;
  sectionLabel: string;
  subtitle?: string;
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
        </span>
      }
    >
      <div className="space-y-6 pt-2">
        {subtitle && <p className="text-sm text-stone-600 dark:text-stone-400">{subtitle}</p>}
        {children}
      </div>
    </AccordionItem>
  );
}
