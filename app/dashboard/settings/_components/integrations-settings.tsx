import Link from "next/link";
import { Plug } from "lucide-react";
import { Card } from "../../../../components/ui/card";
import { Badge } from "../../../../components/ui/badge";
import { INTEGRATION_PROVIDERS } from "../../../../lib/integrations/providers";
import type { LanguageDictionary } from "../../../../utils/languages";

export function IntegrationsSettings({
  dict,
  showComingSoon,
}: {
  dict: LanguageDictionary;
  showComingSoon: boolean;
}) {
  const copy = dict.integrations;
  // ADMIN and DEMO only see providers with a working connection path — unfinished ("Coming
  // Soon") providers stay visible to Super Admins only, so Settings looks production-ready
  // for customers instead of advertising unbuilt features.
  const visibleProviders = showComingSoon
    ? INTEGRATION_PROVIDERS
    : INTEGRATION_PROVIDERS.filter((provider) => provider.hasWorkingPath);

  return (
    <Card className="space-y-4">
      <div className="flex items-start gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/40">
          <Plug className="h-5 w-5 text-slate-500 dark:text-slate-400" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{copy.title}</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{copy.subtitle}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {visibleProviders.map((provider) => {
          const providerCopy = copy[provider.id];
          return (
            <div
              key={provider.id}
              className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800"
            >
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{providerCopy.name}</p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-500">{providerCopy.description}</p>
              </div>
              {provider.hasWorkingPath ? (
                <Link
                  href="/dashboard/settings#lead-ingestion"
                  className="shrink-0 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300"
                >
                  {"viewWebhookLink" in providerCopy ? providerCopy.viewWebhookLink : copy.connectButton}
                </Link>
              ) : (
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <Badge variant="neutral">{copy.comingSoonBadge}</Badge>
                  <button
                    type="button"
                    disabled
                    className="cursor-not-allowed rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-400 dark:border-slate-800 dark:text-slate-600"
                  >
                    {copy.connectButton}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
