import { getTheme } from "../../lib/theme/cookie";
import { resolveInitialLocale } from "../../lib/locale/detectLocale";
import { auth } from "../../lib/auth/auth";
import { prisma } from "../../lib/prisma";
import { resolveRequestCurrency } from "../../lib/currency/detectCurrency";
import { findLocalizedPrice } from "../../lib/pricing/findLocalizedPrice";
import { MarketingPageClient } from "./_components/marketing-page-client";

export default async function MarketingPage() {
  const theme = await getTheme();
  const { locale: initialLocale, wasExplicit } = await resolveInitialLocale();
  const session = await auth();

  const [plans, currency] = await Promise.all([
    prisma.subscriptionPlan.findMany({
      where: { code: { in: ["STARTER", "PROFESSIONAL"] } },
      include: { prices: true },
    }),
    resolveRequestCurrency(undefined),
  ]);
  const livePrices = Object.fromEntries(
    plans.map((plan) => {
      const localized = findLocalizedPrice(plan.prices, currency);
      return [
        plan.code,
        localized
          ? { amount: Number(localized.monthlyPrice), currency: localized.currency }
          : { amount: Number(plan.monthlyPrice), currency: plan.currency },
      ];
    }),
  );
  // Only threaded through to checkout/register links when it resolved to something other
  // than the base USD default, so existing USD links are byte-for-byte unchanged.
  const checkoutCurrency = currency !== "USD" ? currency : null;

  return (
    <MarketingPageClient
      theme={theme}
      initialLocale={initialLocale}
      wasExplicitLocale={wasExplicit}
      isLoggedIn={Boolean(session?.user)}
      livePrices={livePrices}
      checkoutCurrency={checkoutCurrency}
    />
  );
}
