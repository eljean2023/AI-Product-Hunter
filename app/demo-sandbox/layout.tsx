import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getLocale } from "../../lib/locale/cookie";
import { getTheme } from "../../lib/theme/cookie";
import { getDictionary } from "../../utils/languages";
import { SandboxDashboardShell } from "./_components/sandbox-dashboard-shell";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function DemoSandboxLayout({ children }: { children: ReactNode }) {
  const locale = await getLocale();
  const theme = await getTheme();
  const dict = getDictionary(locale);

  return (
    <SandboxDashboardShell locale={locale} theme={theme} dict={dict}>
      {children}
    </SandboxDashboardShell>
  );
}
