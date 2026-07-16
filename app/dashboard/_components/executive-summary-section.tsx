import type { ReactNode } from "react";

export function ExecutiveSummarySection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50">{title}</h2>
      {children}
    </section>
  );
}
