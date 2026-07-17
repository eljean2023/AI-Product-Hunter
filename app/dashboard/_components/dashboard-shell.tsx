"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Compass, CreditCard, LineChart, Lock, Mail, Menu, Moon, Package, Search, Settings, ShieldCheck, Sun, TrendingUp, UsersRound, X, type LucideIcon } from "lucide-react";
import type { LanguageDictionary, Locale } from "../../../utils/languages";
import type { Theme } from "../../../lib/theme/cookie";
import { Logo } from "../../../components/brand/logo";
import { DashboardLocaleToggle } from "./dashboard-locale-toggle";
import { ThemeToggle } from "../../../components/theme-toggle";
import { setThemeAction } from "../../../lib/theme/actions";
import { signOutAction } from "../../../lib/auth/actions";
import { cn } from "../../../lib/cn";
import { CommandMenu, type CommandMenuItem } from "../../../components/command-menu";
import { PushRegistration } from "../../../components/push/push-registration";
import { ContactSupportModal } from "./contact-support-modal";
import { WatchProductDemoButton } from "./watch-product-demo-button";
import { TrialUpgradeBanner } from "./trial-upgrade-banner";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}
interface NavSection {
  heading: string;
  items: NavItem[];
}

interface DashboardShellProps {
  locale: Locale;
  theme: Theme;
  dict: LanguageDictionary;
  userName: string;
  companyName: string;
  userRole: string;
  isTrialLimited: boolean;
  trialDaysRemaining: number | null;
  children: ReactNode;
}

export function DashboardShell({
  locale,
  theme,
  dict,
  userName,
  companyName,
  userRole,
  isTrialLimited,
  trialDaysRemaining,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [commandMenuOpen, setCommandMenuOpen] = useState(false);
  const isSuperAdmin = userRole === "SUPER_ADMIN";
  // DEMO is a temporary pre-payment account state, not a distinct business role — while its
  // trial is active it gets exactly the same company-management access as ADMIN/SUPER_ADMIN
  // (enforced server-side by requireAdminOrTrialView()/requireAdminAction()); isTrialLimited
  // (company-wide, computed in dashboard/layout.tsx) is what downgrades it to the locked view
  // below once the trial ends without payment. A plain Member (USER) never qualifies here.
  const canManageCompany = userRole === "ADMIN" || userRole === "SUPER_ADMIN" || userRole === "DEMO";

  // Every role gets a way back to their own home page — Admin's is the company-wide
  // "Overview", a Member's is their personal "Dashboard" (a distinct page, not the admin one
  // with cards hidden — see app/dashboard/_components/member-dashboard.tsx).
  const workspaceItems: NavItem[] = canManageCompany
    ? [
        { href: "/dashboard", label: dict.nav.overview, icon: Compass },
        { href: "/dashboard/products", label: dict.nav.products, icon: Package },
      ]
    : [
        { href: "/dashboard", label: dict.nav.dashboard, icon: Compass },
        { href: "/dashboard/products", label: dict.nav.myProducts, icon: Package },
      ];

  // Owner/Admin (and DEMO mid-trial) only — a plain Member gets none of this, not even locked.
  const teamManagementItems: NavItem[] = canManageCompany
    ? [
        { href: "/dashboard/team", label: dict.teamSettings.title, icon: UsersRound },
        { href: "/dashboard/team/performance", label: dict.teamPerformance.navLink, icon: LineChart },
      ]
    : [];

  // Split out from the old single "Company" bucket — market/data tools get their own
  // "Intelligence" section instead of sitting next to Billing/Settings admin chores.
  const intelligenceItems: NavItem[] = canManageCompany
    ? [{ href: "/dashboard/analytics", label: dict.nav.analytics, icon: TrendingUp }]
    : [];

  const companyItems: NavItem[] = canManageCompany
    ? [
        { href: "/dashboard/marketing", label: dict.nav.marketingCenter, icon: Mail },
        // Hardcoded label (not dict.nav.*) — Billing had no sidebar entry before this and
        // adding it doesn't warrant touching the tri-language dictionary.
        { href: "/dashboard/billing", label: "Billing", icon: CreditCard },
        { href: "/dashboard/settings", label: dict.nav.settings, icon: Settings },
      ]
    : [];

  // Entirely separate from Company — SuperAdmin-only, never shown to an Owner/Admin.
  const platformAdminItems: NavItem[] = isSuperAdmin
    ? [
        { href: "/dashboard/super-admin", label: dict.nav.superAdmin, icon: ShieldCheck },
        // Hardcoded label, same reasoning as Billing above.
        { href: "/dashboard/super-admin/subscriptions", label: "Subscriptions", icon: CreditCard },
      ]
    : [];

  const sections: NavSection[] = [
    { heading: dict.nav.sectionWorkspace, items: workspaceItems },
    { heading: dict.nav.sectionIntelligence, items: intelligenceItems },
    { heading: dict.nav.sectionTeamManagement, items: teamManagementItems },
    { heading: dict.nav.sectionCompany, items: companyItems },
    { heading: dict.nav.sectionPlatformAdmin, items: platformAdminItems },
  ].filter((section) => section.items.length > 0);
  const navItems = sections.flatMap((section) => section.items);

  // Billing is never locked — it's how a DEMO company escapes an expired trial by paying, so
  // it must stay reachable regardless of isTrialLimited.
  const lockedNavHrefs = new Set(
    isTrialLimited
      ? ["/dashboard", "/dashboard/products", "/dashboard/analytics", "/dashboard/settings", "/dashboard/team", "/dashboard/marketing", "/dashboard/team/performance"]
      : [],
  );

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
      <nav className="mt-10 flex flex-1 flex-col gap-5">
        {sections.map((section) => (
          <div key={section.heading} className="flex flex-col gap-1">
            <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-stone-500">
              {section.heading}
            </p>
            {section.items.map((item) => {
              const isActive = item.href === "/dashboard" ? pathname === item.href : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={cn(
                    "relative flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-200",
                    isActive
                      ? "bg-orange-500/15 text-orange-300 before:absolute before:inset-y-1 before:left-[-13px] before:w-[3px] before:rounded-full before:bg-orange-400"
                      : "text-stone-400 hover:bg-stone-800/60 hover:text-stone-100",
                  )}
                >
                  <item.icon className={cn("h-4 w-4", isActive && "text-orange-400")} />
                  {item.label}
                  {lockedNavHrefs.has(item.href) && <Lock className="h-3 w-3 shrink-0 opacity-60" />}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
    );
  }

  return (
    <div className="flex min-h-screen bg-stone-50 text-stone-900 dark:bg-stone-950 dark:text-stone-100">
      <PushRegistration />
      <CommandMenu items={commandMenuItems} open={commandMenuOpen} onOpenChange={setCommandMenuOpen} />

      {/* Desktop sidebar — permanently charcoal-dark regardless of the app's own light/dark
          toggle below (that toggle only affects the content canvas to the right). This is the
          single biggest at-a-glance signal that this isn't the old CRM shell. */}
      <aside className="hidden w-64 shrink-0 bg-stone-900 p-6 lg:flex lg:flex-col">
        <Link href="/" className="flex items-center">
          <Logo variant="full" tone="light" />
        </Link>

        <NavLinks />

        <div className="mt-auto space-y-1 pt-4">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-stone-500">
            {dict.nav.sectionHelp}
          </p>
          <ContactSupportModal dict={dict} />
          <form action={signOutAction}>
            <button
              type="submit"
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-stone-400 transition-colors duration-200 hover:bg-stone-800/60 hover:text-stone-100"
            >
              {dict.nav.signOut}
            </button>
          </form>
        </div>
      </aside>

      {/* Mobile nav drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-stone-950/60 backdrop-blur-sm" onClick={() => setMobileNavOpen(false)} />
          <aside className="animate-fade-in-up absolute left-0 top-0 flex h-full w-72 max-w-[85vw] flex-col bg-stone-900 p-6">
            <div className="flex items-center justify-between">
              <Link href="/" className="flex items-center" onClick={() => setMobileNavOpen(false)}>
                <Logo variant="full" tone="light" />
              </Link>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close menu"
                className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <NavLinks onNavigate={() => setMobileNavOpen(false)} />

            <div className="mt-auto space-y-1 pt-4">
              <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                {dict.nav.sectionHelp}
              </p>
              <ContactSupportModal dict={dict} onNavigate={() => setMobileNavOpen(false)} />
              <form action={signOutAction}>
                <button
                  type="submit"
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-stone-400 transition-colors duration-200 hover:bg-stone-800/60 hover:text-stone-100"
                >
                  {dict.nav.signOut}
                </button>
              </form>
            </div>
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
            <ThemeToggle theme={theme} />
            <DashboardLocaleToggle locale={locale} />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <TrialUpgradeBanner isLocked={isTrialLimited} trialDaysRemaining={trialDaysRemaining} />
          {children}
        </main>
      </div>
    </div>
  );
}
