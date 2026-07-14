import { getTheme } from "../../../lib/theme/cookie";
import { resolveInitialLocale } from "../../../lib/locale/detectLocale";
import { FaqPageClient } from "../_components/faq-page-client";

export default async function FaqPage() {
  const theme = await getTheme();
  const { locale: initialLocale, wasExplicit } = await resolveInitialLocale();

  return <FaqPageClient theme={theme} initialLocale={initialLocale} wasExplicitLocale={wasExplicit} />;
}
