import type { ReactNode } from "react";
import { requireSession } from "../../lib/auth/session";
import { getLocale } from "../../lib/locale/cookie";
import { getTheme } from "../../lib/theme/cookie";
import { getDictionary } from "../../utils/languages";
import { prisma } from "../../lib/prisma";
import { ensureGracePeriodExpired } from "../../lib/subscriptions/lifecycle";
import { DashboardShell } from "./_components/dashboard-shell";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const session = await requireSession();

  try {
    await ensureGracePeriodExpired(session.user.companyId);
  } catch (err) {
    // Non-critical background reconciliation (collapses an expired grace period to FREE).
    // A transient DB hiccup here should never take down the whole dashboard shell — the
    // same check just runs again on the next request.
    console.error("[dashboard] ensureGracePeriodExpired failed, continuing without it:", err);
  }

  const locale = await getLocale();
  const theme = await getTheme();
  const dict = getDictionary(locale);

  const isTrialLimited = session.user.role === "DEMO";

  let company: { name: string } | null = null;
  try {
    company = await prisma.company.findUnique({
      where: { id: session.user.companyId },
      select: { name: true },
    });
  } catch (err) {
    // This shell wraps every /dashboard/* page (including billing) — a transient read
    // failure right after sign-in/sign-out shouldn't crash the whole segment. Render with
    // safe fallbacks instead; the page-level content underneath still loads normally.
    console.error("[dashboard] Failed to load company data for shell, using fallbacks:", err);
  }

  return (
    <DashboardShell
      locale={locale}
      theme={theme}
      dict={dict}
      userName={session.user.name}
      companyName={company?.name ?? ""}
      userRole={session.user.role}
      isTrialLimited={isTrialLimited}
    >
      {children}
    </DashboardShell>
  );
}
