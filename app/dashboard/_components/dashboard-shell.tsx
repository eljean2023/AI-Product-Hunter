"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Bot, LayoutDashboard, Settings, Users } from "lucide-react";
import type { LanguageDictionary, Locale } from "../../../utils/languages";
import type { Theme } from "../../../lib/theme/cookie";
import { DashboardLocaleToggle } from "./dashboard-locale-toggle";
import { ThemeToggle } from "../../../components/theme-toggle";
import { signOutAction } from "../../../lib/auth/actions";
import { cn } from "../../../lib/cn";

interface DashboardShellProps {
  locale: Locale;
  theme: Theme;
  dict: LanguageDictionary;
  userName: string;
  companyName: string;
  children: ReactNode;
}

export function DashboardShell({ locale, theme, dict, userName, companyName, children }: DashboardShellProps) {
  const pathname = usePathname();

  const navItems = [
    { href: "/dashboard", label: dict.nav.overview, icon: LayoutDashboard },
    { href: "/dashboard/leads", label: dict.nav.leads, icon: Users },
    { href: "/dashboard/settings", label: dict.nav.settings, icon: Settings },
  ];

  // Analytics ships in Phase 2 — shown so the sidebar reflects the full product,
  // but not yet linked anywhere.
  const comingSoonItems = [{ label: dict.nav.analytics, icon: BarChart3 }];

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white p-6 lg:flex lg:flex-col dark:border-slate-800 dark:bg-slate-900/40">
        <Link href="/" className="flex items-center gap-2">
          <Bot className="h-6 w-6 text-emerald-400" />
          <span className="text-base font-semibold tracking-tight text-slate-900 dark:text-slate-50">{dict.nav.appName}</span>
        </Link>

        <nav className="mt-10 flex flex-1 flex-col gap-1">
          {navItems.map((item) => {
            const isActive = item.href === "/dashboard" ? pathname === item.href : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-200",
                  isActive
                    ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-200",
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}

          {comingSoonItems.map((item) => (
            <span
              key={item.label}
              className="flex cursor-not-allowed items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-400 dark:text-slate-600"
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </span>
          ))}
        </nav>

        <form action={signOutAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors duration-200 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-200"
          >
            {dict.nav.signOut}
          </button>
        </form>
      </aside>

      <div className="flex min-h-screen flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white/60 px-6 py-4 dark:border-slate-800 dark:bg-slate-900/20">
          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{companyName}</p>
            <p className="text-xs text-slate-500">{userName}</p>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle theme={theme} />
            <DashboardLocaleToggle locale={locale} />
          </div>
        </header>

        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
