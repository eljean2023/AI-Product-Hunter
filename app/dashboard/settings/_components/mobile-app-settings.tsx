import { BellRing } from "lucide-react";
import { getAppUrl } from "../../../../lib/url";
import { getMobileDistributionConfig } from "../../../../lib/mobile/distribution";
import { Badge } from "../../../../components/ui/badge";
import { QrCode } from "../../../../components/ui/qr-code";
import { MobileDownloadButton } from "../../../../components/ui/mobile-download-button";
import type { LanguageDictionary, Locale } from "../../../../utils/languages";

export async function MobileAppSettings({ dict, locale }: { dict: LanguageDictionary; locale: Locale }) {
  const copy = dict.mobileApp;
  const config = getMobileDistributionConfig();
  const pageUrl = `${getAppUrl()}/mobile`;
  const dateFormatter = new Intl.DateTimeFormat(locale === "es" ? "es-ES" : locale === "fr" ? "fr-FR" : "en-US", {
    dateStyle: "long",
    timeZone: "UTC",
  });
  const lastUpdatedLabel = config.lastUpdated ? dateFormatter.format(new Date(config.lastUpdated)) : null;

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{copy.settingsSectionTitle}</h3>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{copy.settingsSectionSubtitle}</p>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
        <BellRing className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
        <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">{copy.highOpportunityCallout}</p>
      </div>

      <div className="flex flex-col items-start gap-4 rounded-xl border border-slate-200 p-4 dark:border-slate-800 sm:flex-row sm:items-center">
        <QrCode value={pageUrl} size={120} />

        <div className="flex flex-1 flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="success">
              {copy.versionLabel} {config.version}
            </Badge>
            {lastUpdatedLabel && (
              <Badge variant="neutral">
                {copy.lastUpdatedLabel}: {lastUpdatedLabel}
              </Badge>
            )}
          </div>

          <MobileDownloadButton
            url={config.android.url}
            label={copy.downloadButtonLabel}
            unavailableLabel={copy.downloadUnavailableLabel}
            className="self-start"
          />

          <ol className="space-y-1.5">
            {copy.installSteps.map((step, index) => (
              <li key={step} className="flex items-start gap-2 text-xs text-slate-500 dark:text-slate-500">
                <span className="shrink-0 font-medium text-emerald-700 dark:text-emerald-300">{index + 1}.</span>
                {step}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
