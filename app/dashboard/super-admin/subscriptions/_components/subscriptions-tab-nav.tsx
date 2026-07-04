"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "../../../../../lib/cn";

const TABS = [
  { href: "/dashboard/super-admin/subscriptions/plans", label: "Plans" },
  { href: "/dashboard/super-admin/subscriptions/customers", label: "Customers" },
  { href: "/dashboard/super-admin/subscriptions/revenue", label: "Revenue Metrics" },
];

export function SubscriptionsTabNav() {
  const pathname = usePathname();

  return (
    <div className="flex gap-1 border-b border-slate-200 dark:border-slate-800">
      {TABS.map((tab) => {
        const isActive = pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              "border-b-2 px-4 py-2 text-sm font-medium transition-colors duration-200",
              isActive
                ? "border-emerald-500 text-emerald-700 dark:text-emerald-300"
                : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200",
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
