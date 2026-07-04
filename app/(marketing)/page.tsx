import { getTheme } from "../../lib/theme/cookie";
import { auth } from "../../lib/auth/auth";
import { prisma } from "../../lib/prisma";
import { MarketingPageClient } from "./_components/marketing-page-client";

export default async function MarketingPage() {
  const theme = await getTheme();
  const session = await auth();

  const plans = await prisma.subscriptionPlan.findMany({
    where: { code: { in: ["STARTER", "PROFESSIONAL"] } },
  });
  const livePrices = Object.fromEntries(
    plans.map((plan) => [plan.code, { amount: Number(plan.monthlyPrice), currency: plan.currency }]),
  );

  return <MarketingPageClient theme={theme} isLoggedIn={Boolean(session?.user)} livePrices={livePrices} />;
}
