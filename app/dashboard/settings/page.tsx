import { requireAdminOrTrialView } from "../../../lib/auth/session";
import { getLocale } from "../../../lib/locale/cookie";
import { getDictionary } from "../../../utils/languages";
import { prisma } from "../../../lib/prisma";
import { NotificationChannel } from "../../../generated/prisma/client";
import { AIGuide } from "../../../components/ai-guide/ai-guide";
import { NotificationSettingsForm } from "./_components/notification-settings-form";
import { ApiKeysSettings, type ApiKeyRow } from "./_components/api-keys-settings";
import { LeadIngestionSettings } from "./_components/lead-ingestion-settings";
import { MobileAppSettings } from "./_components/mobile-app-settings";
import { SettingsSection } from "./_components/settings-section";
import { getOrCreateLeadChannels } from "../../../lib/leads/channels";

export default async function SettingsPage() {
  const { session, isTrialLimited } = await requireAdminOrTrialView();
  const isAdminRole = session.user.role === "ADMIN" || session.user.role === "SUPER_ADMIN";
  // QR/mobile-app access: Super Admins and paying customers (ADMIN, granted on first paid
  // subscription — see stripe/webhookHandlers.ts) always get it. DEMO accounts get it too,
  // and unlike the rest of this page it's never subject to isTrialLimited — the QR code is
  // meant to stay available through the whole demo period, subscribed or not, so prospects
  // can experience the full product before paying.
  const canAccessQr = isAdminRole || session.user.role === "DEMO";
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const companyId = session.user.companyId;

  const [admin, configs, apiKeys, leadChannels] = await Promise.all([
    prisma.user.findFirst({ where: { companyId, role: "ADMIN" }, orderBy: { createdAt: "asc" } }),
    prisma.notificationChannelConfig.findMany({ where: { companyId } }),
    prisma.apiKey.findMany({ where: { companyId }, orderBy: { createdAt: "desc" } }),
    getOrCreateLeadChannels(companyId),
  ]);

  // No hardcoded localhost fallback: if neither env var is configured (e.g. preview
  // deployments), the client resolves the origin itself via window.location.origin
  // so generated examples never show localhost in production.
  const configuredBaseUrl = process.env.NEXT_PUBLIC_APP_URL ?? process.env.NEXTAUTH_URL ?? null;
  const apiPath = "/api/v1/sales/assistant";
  const embedFormPath = `/api/public/leads/${leadChannels.embedForm.token}`;
  const webhookPath = `/api/public/leads/${leadChannels.webhook.token}`;

  const dateFormatter = new Intl.DateTimeFormat(locale === "es" ? "es-ES" : "en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  const apiKeyRows: ApiKeyRow[] = apiKeys.map((key) => ({
    id: key.id,
    name: key.name,
    keyPrefix: key.keyPrefix,
    createdAtLabel: dateFormatter.format(key.createdAt),
    lastUsedLabel: key.lastUsedAt ? dateFormatter.format(key.lastUsedAt) : dict.apiKeysSettings.neverUsed,
    isRevoked: key.revokedAt !== null,
  }));

  const slackConfig = configs.find((config) => config.channel === NotificationChannel.SLACK);
  const webhookConfig = configs.find((config) => config.channel === NotificationChannel.WEBHOOK);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">{dict.settingsPage.pageTitle}</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{dict.settingsPage.pageSubtitle}</p>
      </div>

      <AIGuide labels={dict.aiGuide.common} content={dict.aiGuide.settings} />

      <div data-tour-id="tour-omnichannel-notifications">
        <SettingsSection icon="🔔" title={dict.settingsPage.title} subtitle={dict.settingsPage.subtitle}>
          <NotificationSettingsForm
            dict={dict}
            adminEmail={admin?.email ?? session.user.email}
            slackEnabled={slackConfig?.isEnabled ?? false}
            slackUrl={(slackConfig?.config as { url?: string } | null)?.url ?? ""}
            webhookEnabled={webhookConfig?.isEnabled ?? false}
            webhookUrl={(webhookConfig?.config as { url?: string } | null)?.url ?? ""}
            locked={isTrialLimited}
          />
        </SettingsSection>
      </div>

      <div data-tour-id="tour-api-integrations">
        <SettingsSection
          icon="🔑"
          title={dict.settingsPage.apiAccessSectionTitle}
          subtitle={dict.settingsPage.apiAccessSectionSubtitle}
        >
          <ApiKeysSettings dict={dict} keys={apiKeyRows} locked={isTrialLimited} />

          <div className="border-t border-slate-200 pt-6 dark:border-slate-800">
            <LeadIngestionSettings dict={dict} baseUrl={configuredBaseUrl} apiPath={apiPath} />
          </div>
        </SettingsSection>
      </div>

      {canAccessQr && (
        <div data-tour-id="tour-mobile-app">
          <SettingsSection icon="📱" title={dict.mobileApp.settingsSectionTitle} subtitle={dict.mobileApp.settingsSectionSubtitle}>
            <MobileAppSettings dict={dict} locale={locale} />
          </SettingsSection>
        </div>
      )}
    </div>
  );
}
