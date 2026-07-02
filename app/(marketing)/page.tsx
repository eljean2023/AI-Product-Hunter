import { getTheme } from "../../lib/theme/cookie";
import { MarketingPageClient } from "./_components/marketing-page-client";

export default async function MarketingPage() {
  const theme = await getTheme();
  return <MarketingPageClient theme={theme} />;
}
