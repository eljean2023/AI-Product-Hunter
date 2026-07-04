"use client";

import { useState } from "react";
import { getDictionary, type Locale } from "../../../utils/languages";
import type { Theme } from "../../../lib/theme/cookie";
import { MarketingHeader } from "./marketing-header";
import { HeroSection } from "./hero-section";
import { DashboardPreviewSection } from "./dashboard-preview-section";
import { WhoIsThisForSection } from "./who-is-this-for-section";
import { AnimatedMetricsSection } from "./animated-metrics-section";
import { HowItWorksSection } from "./how-it-works-section";
import { RoiSection } from "./roi-section";
import { FeaturesSection } from "./features-section";
import { IntegrationsSection } from "./integrations-section";
import { TestimonialsSection } from "./testimonials-section";
import { PricingSection } from "./pricing-section";
import { FaqSection } from "./faq-section";
import { LeadIntakeSection } from "./lead-intake-section";
import { FinalCtaSection } from "./final-cta-section";
import { BookDemoModal } from "../../../components/marketing/book-demo-modal";
import { ContactSalesModal } from "../../../components/marketing/contact-sales-modal";

interface LivePlanPrice {
  amount: number;
  currency: string;
}

export function MarketingPageClient({
  theme,
  isLoggedIn,
  livePrices,
}: {
  theme: Theme;
  isLoggedIn: boolean;
  livePrices: Record<string, LivePlanPrice>;
}) {
  const [locale, setLocale] = useState<Locale>("en");
  const [bookDemoOpen, setBookDemoOpen] = useState(false);
  const [contactSalesOpen, setContactSalesOpen] = useState(false);
  const dict = getDictionary(locale);

  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <MarketingHeader
        locale={locale}
        onLocaleChange={setLocale}
        dict={dict}
        theme={theme}
        onOpenBookDemo={() => setBookDemoOpen(true)}
        onOpenContactSales={() => setContactSalesOpen(true)}
      />
      <HeroSection
        dict={dict}
        locale={locale}
        onLocaleChange={setLocale}
        onOpenBookDemo={() => setBookDemoOpen(true)}
      />
      <DashboardPreviewSection dict={dict} />
      <WhoIsThisForSection dict={dict} />
      <AnimatedMetricsSection dict={dict} />
      <HowItWorksSection dict={dict} />
      <RoiSection dict={dict} />
      <FeaturesSection dict={dict} />
      <IntegrationsSection dict={dict} />
      <TestimonialsSection dict={dict} />
      <PricingSection dict={dict} isLoggedIn={isLoggedIn} locale={locale} livePrices={livePrices} />
      <FaqSection dict={dict} />
      <LeadIntakeSection locale={locale} dict={dict} />
      <FinalCtaSection dict={dict} onOpenBookDemo={() => setBookDemoOpen(true)} />

      <BookDemoModal open={bookDemoOpen} onClose={() => setBookDemoOpen(false)} dict={dict} locale={locale} />
      <ContactSalesModal
        open={contactSalesOpen}
        onClose={() => setContactSalesOpen(false)}
        dict={dict}
        locale={locale}
      />
    </div>
  );
}
