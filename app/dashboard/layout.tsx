import type { ReactNode } from "react";
import { requireSession } from "../../lib/auth/session";
import { getLocale } from "../../lib/locale/cookie";
import { getTheme } from "../../lib/theme/cookie";
import { getDictionary } from "../../utils/languages";
import { prisma } from "../../lib/prisma";
import { ensureGracePeriodExpired, ensureTrialExpired } from "../../lib/subscriptions/lifecycle";
import { getCompanyFeatureFlags } from "../../lib/subscriptions/features";
import { getTrialDaysRemaining } from "../../lib/subscriptions/trial";
import { DashboardShell } from "./_components/dashboard-shell";
import { SessionSync } from "./_components/session-sync";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const session = await requireSession();

  // getLocale/getTheme are plain cookie reads with no dependency on the DB calls below - free to
  // run fully concurrently with the whole reconcile-then-read chain instead of blocking it.
  const localeThemePromise = Promise.all([getLocale(), getTheme()]);

  const dbWork = (async () => {
    // ensureGracePeriodExpired only acts on CANCELED/PAST_DUE rows, ensureTrialExpired only on
    // TRIAL rows - a company's subscriptionStatus can't be both at once, so these never race on
    // the same write and are safe to run in parallel.
    try {
      await Promise.all([
        ensureGracePeriodExpired(session.user.companyId),
        ensureTrialExpired(session.user.companyId),
      ]);
    } catch (err) {
      // Non-critical background reconciliation (collapses an expired grace period / trial to
      // FREE). A transient DB hiccup here should never take down the whole dashboard shell —
      // the same check just runs again on the next request.
      console.error("[dashboard] subscription reconciliation failed, continuing without it:", err);
    }

    // Both reads below must come AFTER the reconciliation above (they need to see any
    // just-written EXPIRED/FREE status), but are independent of each other's result, so they run
    // in parallel with one another.
    const [company, flags] = await Promise.all([
      prisma.company
        .findUnique({
          where: { id: session.user.companyId },
          select: { name: true, subscriptionStatus: true, trialEndsAt: true },
        })
        .catch((err) => {
          // This shell wraps every /dashboard/* page (including billing) — a transient read
          // failure right after sign-in/sign-out shouldn't crash the whole segment. Render with
          // safe fallbacks instead; the page-level content underneath still loads normally.
          console.error("[dashboard] Failed to load company data for shell, using fallbacks:", err);
          return null;
        }),
      getCompanyFeatureFlags(session.user.companyId),
    ]);
    return { company, flags };
  })();

  const [[locale, theme], { company, flags }] = await Promise.all([localeThemePromise, dbWork]);

  const dict = getDictionary(locale);
  const isTrialLimited = !flags.productDiscovery;
  const trialDaysRemaining = company ? getTrialDaysRemaining(company) : null;

  return (
    <>
      <SessionSync userId={session.user.id} />
      <DashboardShell
        locale={locale}
        theme={theme}
        dict={dict}
        userName={session.user.name}
        companyName={company?.name ?? ""}
        userRole={session.user.role}
        isTrialLimited={isTrialLimited}
        trialDaysRemaining={trialDaysRemaining}
      >
        {children}
      </DashboardShell>
    </>
  );
}
