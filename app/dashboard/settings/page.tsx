import { Bell, KeyRound, Smartphone } from "lucide-react";
import { requireAdminOrTrialView } from "../../../lib/auth/session";
import { getLocale } from "../../../lib/locale/cookie";
import { getDictionary } from "../../../utils/languages";
import { prisma } from "../../../lib/prisma";
import { NotificationChannel } from "../../../generated/prisma/client";
import { AIGuide } from "../../../components/ai-guide/ai-guide";
import { PageHeader } from "../_components/page-header";
import { NotificationSettingsForm } from "./_components/notification-settings-form";
import { ApiKeysSettings, type ApiKeyRow } from "./_components/api-keys-settings";
import { MobileAppSettings } from "./_components/mobile-app-settings";
import { SettingsSection } from "./_components/settings-section";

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

  const [admin, configs, apiKeys] = await Promise.all([
    prisma.user.findFirst({ where: { companyId, role: "ADMIN" }, orderBy: { createdAt: "asc" } }),
    prisma.notificationChannelConfig.findMany({ where: { companyId } }),
    prisma.apiKey.findMany({ where: { companyId }, orderBy: { createdAt: "desc" } }),
  ]);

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
      <PageHeader eyebrow={dict.nav.sectionCompany} title={dict.settingsPage.pageTitle} subtitle={dict.settingsPage.pageSubtitle} />

      <AIGuide labels={dict.aiGuide.common} content={dict.aiGuide.settings} />

      <div data-tour-id="tour-omnichannel-notifications">
        <SettingsSection icon={<Bell className="h-4 w-4" />} sectionLabel={dict.settingsPage.notificationsSectionLabel} subtitle={dict.settingsPage.subtitle}>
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

      {canAccessQr && (
        <div data-tour-id="tour-mobile-app">
          <SettingsSection icon={<Smartphone className="h-4 w-4" />} sectionLabel={dict.mobileApp.settingsSectionTitle}>
            <MobileAppSettings dict={dict} locale={locale} />
          </SettingsSection>
        </div>
      )}

      <div data-tour-id="tour-api-integrations">
        <SettingsSection icon={<KeyRound className="h-4 w-4" />} sectionLabel={dict.settingsPage.apiAccessSectionTitle} subtitle={dict.settingsPage.apiAccessSectionSubtitle}>
          <ApiKeysSettings dict={dict} keys={apiKeyRows} locked={isTrialLimited} />
        </SettingsSection>
      </div>
    </div>
  );
}
