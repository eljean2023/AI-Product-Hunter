"use client";

import { getDictionary, type Locale } from "../../../utils/languages";
import type { Theme } from "../../../lib/theme/cookie";
import { usePublicLocale } from "../../../lib/locale/usePublicLocale";
import { MarketingHeader } from "./marketing-header";
import { HeroSection } from "./hero-section";
import { FeaturesSection } from "./features-section";
import { DashboardPreviewSection } from "./dashboard-preview-section";
import { OpportunityScoreSection } from "./opportunity-score-section";
import { ProductDiscoveryWorkflowSection } from "./product-discovery-workflow-section";
import { PricingSection } from "./pricing-section";
import { FaqSection } from "./faq-section";
import { FinalCtaSection } from "./final-cta-section";
import { FooterSection } from "./footer-section";

interface LivePlanPrice {
  amount: number;
  currency: string;
}

export function MarketingPageClient({
  theme,
  initialLocale,
  wasExplicitLocale,
  isLoggedIn,
  livePrices,
  checkoutCurrency,
}: {
  theme: Theme;
  initialLocale: Locale;
  wasExplicitLocale: boolean;
  isLoggedIn: boolean;
  livePrices: Record<string, LivePlanPrice>;
  checkoutCurrency?: string | null;
}) {
  const [locale, setLocale] = usePublicLocale(initialLocale, wasExplicitLocale);
  const dict = getDictionary(locale);

  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <MarketingHeader
        locale={locale}
        onLocaleChange={setLocale}
        dict={dict}
        theme={theme}
      />
      <HeroSection dict={dict} />
      <FeaturesSection dict={dict} />
      <DashboardPreviewSection dict={dict} />
      <OpportunityScoreSection dict={dict} />
      <ProductDiscoveryWorkflowSection dict={dict} />
      <PricingSection dict={dict} isLoggedIn={isLoggedIn} locale={locale} livePrices={livePrices} checkoutCurrency={checkoutCurrency} />
      <FaqSection dict={dict} />
      <FinalCtaSection dict={dict} />
      <FooterSection dict={dict} />
    </div>
  );
}
