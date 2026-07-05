"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { BarChart3, Bot, CreditCard, LayoutDashboard, Lock, Menu, Moon, Search, Settings, ShieldCheck, Sun, Users, X } from "lucide-react";
import type { LanguageDictionary, Locale } from "../../../utils/languages";
import type { Theme } from "../../../lib/theme/cookie";
import { DashboardLocaleToggle } from "./dashboard-locale-toggle";
import { ThemeToggle } from "../../../components/theme-toggle";
import { setThemeAction } from "../../../lib/theme/actions";
import { signOutAction } from "../../../lib/auth/actions";
import { cn } from "../../../lib/cn";
import { CommandMenu, type CommandMenuItem } from "../../../components/command-menu";
import { PushRegistration } from "../../../components/push/push-registration";
import { StartDemoTourButton } from "../../../components/demo-tour/start-demo-tour-button";
import { WatchProductDemoButton } from "./watch-product-demo-button";
import { TrialUpgradeBanner } from "./trial-upgrade-banner";

interface DashboardShellProps {
  locale: Locale;
  theme: Theme;
  dict: LanguageDictionary;
  userName: string;
  companyName: string;
  userRole: string;
  firstLeadId: string | null;
  isTrialLimited: boolean;
  children: ReactNode;
}

export function DashboardShell({
  locale,
  theme,
  dict,
  userName,
  companyName,
  userRole,
  firstLeadId,
  isTrialLimited,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [commandMenuOpen, setCommandMenuOpen] = useState(false);
  const isAdmin = userRole === "ADMIN" || userRole === "SUPER_ADMIN";
  const isSuperAdmin = userRole === "SUPER_ADMIN";
  const autoOpenTour = searchParams.get("tour") === "1";

  const navItems = [
    { href: "/dashboard", label: dict.nav.overview, icon: LayoutDashboard },
    { href: "/dashboard/leads", label: dict.nav.leads, icon: Users },
    ...(isAdmin ? [{ href: "/dashboard/analytics", label: dict.nav.analytics, icon: BarChart3 }] : []),
    ...(isSuperAdmin ? [{ href: "/dashboard/super-admin", label: dict.nav.superAdmin, icon: ShieldCheck }] : []),
    // Hardcoded label (not dict.nav.*) — Subscription Management is net-new and must not
    // require touching utils/languages.ts (the tri-language dictionary).
    ...(isSuperAdmin ? [{ href: "/dashboard/super-admin/subscriptions", label: "Subscriptions", icon: CreditCard }] : []),
    // Hardcoded label, same reasoning — Billing had no sidebar entry before this.
    { href: "/dashboard/billing", label: "Billing", icon: CreditCard },
    { href: "/dashboard/settings", label: dict.nav.settings, icon: Settings },
  ];
  const lockedNavHrefs = new Set(
    isTrialLimited ? ["/dashboard", "/dashboard/leads", "/dashboard/analytics", "/dashboard/settings"] : [],
  );

  // Analytics is ADMIN-only (Phase 2) — non-admin accounts see it as a disabled
  // placeholder instead of a real link, matching the requireAdmin gate on the page itself.
  const comingSoonItems = isAdmin ? [] : [{ label: dict.nav.analytics, icon: BarChart3 }];

  const commandMenuItems: CommandMenuItem[] = [
    ...navItems.map((item) => ({
      id: item.href,
      label: item.label,
      icon: <item.icon className="h-4 w-4" />,
      action: () => router.push(item.href),
    })),
    {
      id: "toggle-theme",
      label: theme === "dark" ? dict.common.themeLight : dict.common.themeDark,
      hint: "Theme",
      icon: theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />,
      action: () => setThemeAction(theme === "dark" ? "light" : "dark", pathname),
    },
    {
      id: "sign-out",
      label: dict.nav.signOut,
      icon: <X className="h-4 w-4" />,
      action: () => {
        void signOutAction();
      },
    },
  ];

  function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
    return (
      <nav className="mt-10 flex flex-1 flex-col gap-1">
        {navItems.map((item) => {
          const isActive = item.href === "/dashboard" ? pathname === item.href : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-200",
                isActive
                  ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-200",
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
              {lockedNavHrefs.has(item.href) && <Lock className="h-3 w-3 shrink-0 opacity-60" />}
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
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <PushRegistration />
      <CommandMenu items={commandMenuItems} open={commandMenuOpen} onOpenChange={setCommandMenuOpen} />

      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white p-6 lg:flex lg:flex-col dark:border-emerald-500/10 dark:bg-slate-950/80 dark:shadow-2xl dark:backdrop-blur-2xl">
        <Link href="/" className="flex items-center gap-2">
          <Bot className="h-6 w-6 text-emerald-500" />
          <span className="text-base font-semibold tracking-tight text-slate-900 dark:text-slate-50">{dict.nav.appName}</span>
        </Link>

        <NavLinks />

        <form action={signOutAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors duration-200 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-200"
          >
            {dict.nav.signOut}
          </button>
        </form>
      </aside>

      {/* Mobile nav drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setMobileNavOpen(false)} />
          <aside className="animate-fade-in-up absolute left-0 top-0 flex h-full w-72 max-w-[85vw] flex-col border-r border-slate-200 bg-white p-6 dark:border-emerald-500/10 dark:bg-slate-950/80 dark:shadow-2xl dark:backdrop-blur-2xl">
            <div className="flex items-center justify-between">
              <Link href="/" className="flex items-center gap-2" onClick={() => setMobileNavOpen(false)}>
                <Bot className="h-6 w-6 text-emerald-500" />
                <span className="text-base font-semibold tracking-tight text-slate-900 dark:text-slate-50">{dict.nav.appName}</span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close menu"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <NavLinks onNavigate={() => setMobileNavOpen(false)} />

            <form action={signOutAction}>
              <button
                type="submit"
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors duration-200 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-200"
              >
                {dict.nav.signOut}
              </button>
            </form>
          </aside>
        </div>
      )}

      <div className="flex min-h-screen flex-1 flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white/60 px-4 py-4 backdrop-blur-md sm:px-6 dark:border-slate-800 dark:bg-slate-900/20">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open menu"
              className="shrink-0 rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800/60"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-700 dark:text-slate-200">{companyName}</p>
              <p className="truncate text-xs text-slate-500">{userName}</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setCommandMenuOpen(true)}
              className="hidden items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 sm:flex dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800/60"
            >
              <Search className="h-3.5 w-3.5" />
              Search
              <kbd className="rounded border border-slate-300 px-1 py-0.5 text-[10px] dark:border-slate-700">Ctrl K</kbd>
            </button>
            <button
              type="button"
              onClick={() => setCommandMenuOpen(true)}
              aria-label="Open command menu"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100 sm:hidden dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800/60"
            >
              <Search className="h-4 w-4" />
            </button>
            <WatchProductDemoButton locale={locale} />
            <StartDemoTourButton
              locale={locale}
              dict={dict}
              isAdmin={isAdmin}
              isSuperAdmin={isSuperAdmin}
              firstLeadId={firstLeadId}
              autoOpen={autoOpenTour}
              label="Product Tour"
              finishHref="/dashboard/billing"
            />
            <ThemeToggle theme={theme} />
            <DashboardLocaleToggle locale={locale} />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <TrialUpgradeBanner isTrialLimited={isTrialLimited} />
          {children}
        </main>
      </div>
    </div>
  );
}
