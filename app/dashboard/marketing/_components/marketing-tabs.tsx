"use client";

import { useState, type ReactNode } from "react";
import { cn } from "../../../../lib/cn";

export interface MarketingTab {
  id: string;
  label: string;
  content: ReactNode;
}

export function MarketingTabs({ tabs }: { tabs: MarketingTab[] }) {
  const [activeId, setActiveId] = useState(tabs[0]?.id);
  const activeTab = tabs.find((tab) => tab.id === activeId) ?? tabs[0];

  return (
    <div className="space-y-6">
      <div role="tablist" className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-px dark:border-slate-800">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={tab.id === activeTab?.id}
            onClick={() => setActiveId(tab.id)}
            className={cn(
              "rounded-t-lg px-4 py-2 text-sm font-medium transition-colors duration-200",
              tab.id === activeTab?.id
                ? "border border-b-0 border-slate-200 bg-white text-emerald-600 dark:border-slate-800 dark:bg-slate-950/80 dark:text-emerald-400"
                : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab?.content}
    </div>
  );
}
