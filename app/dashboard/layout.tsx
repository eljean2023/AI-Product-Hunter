import type { ReactNode } from "react";
import { requireSession } from "../../lib/auth/session";
import { getLocale } from "../../lib/locale/cookie";
import { getTheme } from "../../lib/theme/cookie";
import { getDictionary } from "../../utils/languages";
import { prisma } from "../../lib/prisma";
import { DashboardShell } from "./_components/dashboard-shell";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const session = await requireSession();
  const locale = await getLocale();
  const theme = await getTheme();
  const dict = getDictionary(locale);

  const company = await prisma.company.findUnique({
    where: { id: session.user.companyId },
    select: { name: true },
  });

  return (
    <DashboardShell
      locale={locale}
      theme={theme}
      dict={dict}
      userName={session.user.name}
      companyName={company?.name ?? ""}
      userRole={session.user.role}
    >
      {children}
    </DashboardShell>
  );
}
