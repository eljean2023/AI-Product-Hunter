"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Menu, Package, Rocket, Settings, ShieldCheck, Sparkles, UsersRound, X } from "lucide-react";
import type { LanguageDictionary, Locale } from "../../../utils/languages";
import type { Theme } from "../../../lib/theme/cookie";
import { Logo } from "../../../components/brand/logo";
import { DashboardLocaleToggle } from "../../dashboard/_components/dashboard-locale-toggle";
import { ThemeToggle } from "../../../components/theme-toggle";
import { StartDemoTourButton } from "../../../components/demo-tour/start-demo-tour-button";
import { cn } from "../../../lib/cn";
import { MOCK_COMPANY_NAME, MOCK_FIRST_PRODUCT_ID, MOCK_USER_NAME } from "../../../lib/demo-sandbox/constants";

const SANDBOX_BASE_PATH = "/demo-sandbox";

interface SandboxDashboardShellProps {
  locale: Locale;
  theme: Theme;
  dict: LanguageDictionary;
  children: ReactNode;
}

export function SandboxDashboardShell({ locale, theme, dict, children }: SandboxDashboardShellProps) {
  const pathname = usePathname();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const navItems = [
    { href: SANDBOX_BASE_PATH, label: dict.nav.overview, icon: Compass },
    { href: `${SANDBOX_BASE_PATH}/products`, label: dict.nav.products, icon: Package },
    { href: `${SANDBOX_BASE_PATH}/super-admin`, label: dict.nav.superAdmin, icon: ShieldCheck },
    { href: `${SANDBOX_BASE_PATH}/team`, label: dict.teamSettings.title, icon: UsersRound },
    { href: `${SANDBOX_BASE_PATH}/settings`, label: dict.nav.settings, icon: Settings },
  ];

  function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
    return (
      <nav className="mt-10 flex flex-1 flex-col gap-1">
        {navItems.map((item) => {
          const isActive = item.href === SANDBOX_BASE_PATH ? pathname === item.href : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-200",
                isActive
                  ? "bg-orange-500/15 text-orange-300"
                  : "text-stone-400 hover:bg-stone-800/60 hover:text-stone-100",
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-white text-stone-900 dark:bg-stone-950 dark:text-stone-100">
      <div className="flex items-center justify-center gap-3 bg-orange-600 px-4 py-2 text-center text-xs font-medium text-white sm:text-sm">
        <Sparkles className="h-4 w-4 shrink-0" />
        <span>{dict.demoSandbox.banner}</span>
        <Link
          href="/register"
          className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 font-semibold transition-colors duration-200 hover:bg-white/25"
        >
          <Rocket className="h-3.5 w-3.5" />
          {dict.demoSandbox.bannerCta}
        </Link>
      </div>

      <div className="flex flex-1">
        {/* Desktop sidebar — permanently charcoal-dark, matching the real dashboard shell */}
        <aside className="hidden w-64 shrink-0 bg-stone-900 p-6 lg:flex lg:flex-col">
          <Link href="/" className="flex items-center">
            <Logo variant="full" tone="light" />
          </Link>

          <NavLinks />

          <Link
            href="/"
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-stone-400 transition-colors duration-200 hover:bg-stone-800/60 hover:text-stone-100"
          >
            {dict.demoSandbox.exitDemo}
          </Link>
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

              <Link
                href="/"
                onClick={() => setMobileNavOpen(false)}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-stone-400 transition-colors duration-200 hover:bg-stone-800/60 hover:text-stone-100"
              >
                {dict.demoSandbox.exitDemo}
              </Link>
            </aside>
          </div>
        )}

        <div className="flex min-h-full flex-1 flex-col">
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
                <p className="truncate text-sm font-medium text-slate-700 dark:text-slate-200">{MOCK_COMPANY_NAME}</p>
                <p className="truncate text-xs text-slate-500">{MOCK_USER_NAME}</p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <StartDemoTourButton
                locale={locale}
                dict={dict}
                isAdmin
                isSuperAdmin
                firstLeadId={MOCK_FIRST_PRODUCT_ID}
                basePath={SANDBOX_BASE_PATH}
                autoOpen
              />
              <ThemeToggle theme={theme} />
              <DashboardLocaleToggle locale={locale} />
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6">{children}</main>
        </div>
      </div>
    </div>
  );
}
