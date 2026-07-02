"use client";

import { useState } from "react";
import { getDictionary, type Locale } from "../../utils/languages";
import { MarketingHeader } from "./_components/marketing-header";
import { HeroSection } from "./_components/hero-section";
import { HowItWorksSection } from "./_components/how-it-works-section";
import { RoiSection } from "./_components/roi-section";
import { TestimonialsSection } from "./_components/testimonials-section";
import { PricingSection } from "./_components/pricing-section";
import { LeadIntakeSection } from "./_components/lead-intake-section";

export default function MarketingPage() {
  const [locale, setLocale] = useState<Locale>("en");
  const dict = getDictionary(locale);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <MarketingHeader locale={locale} onLocaleChange={setLocale} dict={dict} />
      <HeroSection dict={dict} />
      <HowItWorksSection dict={dict} />
      <RoiSection dict={dict} />
      <TestimonialsSection dict={dict} />
      <PricingSection dict={dict} />
      <LeadIntakeSection locale={locale} dict={dict} />
    </div>
  );
}
