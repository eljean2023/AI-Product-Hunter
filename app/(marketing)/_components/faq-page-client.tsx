"use client";

import { getDictionary, type Locale } from "../../../utils/languages";
import type { Theme } from "../../../lib/theme/cookie";
import { usePublicLocale } from "../../../lib/locale/usePublicLocale";
import { MarketingHeader } from "./marketing-header";
import { FaqSection } from "./faq-section";
import { FooterSection } from "./footer-section";

export function FaqPageClient({
  theme,
  initialLocale,
  wasExplicitLocale,
}: {
  theme: Theme;
  initialLocale: Locale;
  wasExplicitLocale: boolean;
}) {
  const [locale, setLocale] = usePublicLocale(initialLocale, wasExplicitLocale);
  const dict = getDictionary(locale);

  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <MarketingHeader locale={locale} onLocaleChange={setLocale} dict={dict} theme={theme} />
      <FaqSection dict={dict} />
      <FooterSection dict={dict} />
    </div>
  );
}
