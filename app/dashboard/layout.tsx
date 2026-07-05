import type { ReactNode } from "react";
import { requireSession } from "../../lib/auth/session";
import { getLocale } from "../../lib/locale/cookie";
import { getTheme } from "../../lib/theme/cookie";
import { getDictionary } from "../../utils/languages";
import { prisma } from "../../lib/prisma";
import type { SubscriptionStatus } from "../../generated/prisma/client";
import { ensureGracePeriodExpired, ensureTrialExpired } from "../../lib/subscriptions/lifecycle";
import { getCompanyFeatureFlags } from "../../lib/subscriptions/features";
import { getTrialDaysRemaining } from "../../lib/subscriptions/trial";
import { DashboardShell } from "./_components/dashboard-shell";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const session = await requireSession();

  try {
    await ensureGracePeriodExpired(session.user.companyId);
    await ensureTrialExpired(session.user.companyId);
  } catch (err) {
    // Non-critical background reconciliation (collapses an expired grace period / trial to
    // FREE). A transient DB hiccup here should never take down the whole dashboard shell —
    // the same check just runs again on the next request.
    console.error("[dashboard] subscription reconciliation failed, continuing without it:", err);
  }

  const locale = await getLocale();
  const theme = await getTheme();
  const dict = getDictionary(locale);

  let company: { name: string; subscriptionStatus: SubscriptionStatus; trialEndsAt: Date | null } | null = null;
  try {
    company = await prisma.company.findUnique({
      where: { id: session.user.companyId },
      select: { name: true, subscriptionStatus: true, trialEndsAt: true },
    });
  } catch (err) {
    // This shell wraps every /dashboard/* page (including billing) — a transient read
    // failure right after sign-in/sign-out shouldn't crash the whole segment. Render with
    // safe fallbacks instead; the page-level content underneath still loads normally.
    console.error("[dashboard] Failed to load company data for shell, using fallbacks:", err);
  }

  const flags = await getCompanyFeatureFlags(session.user.companyId);
  const isTrialLimited = !flags.leadManagement;
  const trialDaysRemaining = company ? getTrialDaysRemaining(company) : null;

  return (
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
  );
}
