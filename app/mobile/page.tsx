import { Bot, CheckCircle2 } from "lucide-react";
import { getLocale } from "../../lib/locale/cookie";
import { getDictionary } from "../../utils/languages";
import { getAppUrl } from "../../lib/url";
import { getMobileDistributionConfig } from "../../lib/mobile/distribution";
import { Card } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { QrCode } from "../../components/ui/qr-code";
import { MobileDownloadButton } from "../../components/ui/mobile-download-button";

export default async function MobilePage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const copy = dict.mobileApp;
  const config = getMobileDistributionConfig();
  const appUrl = getAppUrl();
  const pageUrl = `${appUrl}/mobile`;

  const dateFormatter = new Intl.DateTimeFormat(locale === "es" ? "es-ES" : locale === "fr" ? "fr-FR" : "en-US", {
    dateStyle: "long",
    timeZone: "UTC",
  });
  const lastUpdatedLabel = config.lastUpdated ? dateFormatter.format(new Date(config.lastUpdated)) : null;

  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto flex max-w-2xl flex-col gap-6 px-6 py-16">
        <div className="flex flex-col items-center text-center">
          <div className="flex items-center gap-2">
            <Bot className="h-8 w-8 text-emerald-500" />
            <span className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              {dict.nav.appName}
            </span>
          </div>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            {copy.pageTitle}
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{copy.pageDescription}</p>
        </div>

        <Card className="flex flex-col items-center gap-4 text-center">
          <div className="flex flex-wrap items-center justify-center gap-2">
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
            size="large"
          />

          <QrCode value={pageUrl} size={160} />
          <p className="text-xs text-slate-500 dark:text-slate-500">{copy.qrCaption}</p>
        </Card>

        <Card className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{copy.requirementsTitle}</h2>
          <ul className="space-y-2">
            {copy.requirements.map((requirement) => (
              <li key={requirement} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                {requirement}
              </li>
            ))}
          </ul>
        </Card>

        <Card className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{copy.installTitle}</h2>
          <ol className="space-y-2">
            {copy.installSteps.map((step, index) => (
              <li key={step} className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-400">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                  {index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </div>
  );
}
