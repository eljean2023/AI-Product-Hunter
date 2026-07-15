import type { ReactNode } from "react";
import { Card } from "../../../../components/ui/card";

export function SettingsSection({
  icon,
  title,
  subtitle,
  children,
}: {
  icon: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <Card className="space-y-6">
      <div className="flex items-start gap-3">
        <span className="text-xl leading-none" aria-hidden="true">
          {icon}
        </span>
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">{title}</h2>
          {subtitle && <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>}
        </div>
      </div>
      {children}
    </Card>
  );
}
