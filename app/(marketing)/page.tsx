import { getTheme } from "../../lib/theme/cookie";
import { auth } from "../../lib/auth/auth";
import { MarketingPageClient } from "./_components/marketing-page-client";

export default async function MarketingPage() {
  const theme = await getTheme();
  const session = await auth();
  return <MarketingPageClient theme={theme} isLoggedIn={Boolean(session?.user)} />;
}
