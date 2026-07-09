import { requireAdminOrTrialView } from "../../../lib/auth/session";
import { getLocale } from "../../../lib/locale/cookie";
import { getDictionary } from "../../../utils/languages";
import { prisma } from "../../../lib/prisma";
import { NotificationChannel } from "../../../generated/prisma/client";
import { getCompanyFeatureFlags } from "../../../lib/subscriptions/features";
import { isSmsPlatformConfigured, isWhatsAppPlatformConfigured } from "../../../lib/notifications/send";
import { NotificationSettingsForm } from "./_components/notification-settings-form";
import { ApiKeysSettings, type ApiKeyRow } from "./_components/api-keys-settings";
import { TeamMembersSettings, type TeamMemberRow } from "./_components/team-members-settings";
import { LeadIngestionSettings } from "./_components/lead-ingestion-settings";
import { IntegrationsSettings } from "./_components/integrations-settings";
import { MobileAppSettings } from "./_components/mobile-app-settings";
import { getOrCreateLeadChannels } from "../../../lib/leads/channels";

export default async function SettingsPage() {
  const { session, isTrialLimited } = await requireAdminOrTrialView();
  const isAdminRole = session.user.role === "ADMIN" || session.user.role === "SUPER_ADMIN";
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const companyId = session.user.companyId;

  const [admin, configs, apiKeys, teamMembers, featureFlags, leadChannels] = await Promise.all([
    prisma.user.findFirst({ where: { companyId, role: "ADMIN" }, orderBy: { createdAt: "asc" } }),
    prisma.notificationChannelConfig.findMany({ where: { companyId } }),
    prisma.apiKey.findMany({ where: { companyId }, orderBy: { createdAt: "desc" } }),
    prisma.teamMember.findMany({ where: { companyId }, orderBy: { invitedAt: "desc" } }),
    getCompanyFeatureFlags(companyId),
    getOrCreateLeadChannels(companyId),
  ]);

  // No hardcoded localhost fallback: if neither env var is configured (e.g. preview
  // deployments), the client resolves the origin itself via window.location.origin
  // so generated examples never show localhost in production.
  const configuredBaseUrl = process.env.NEXT_PUBLIC_APP_URL ?? process.env.NEXTAUTH_URL ?? null;
  const apiPath = "/api/v1/sales/assistant";
  const embedFormPath = `/api/public/leads/${leadChannels.embedForm.token}`;
  const webhookPath = `/api/public/leads/${leadChannels.webhook.token}`;

  const teamMemberRows: TeamMemberRow[] = teamMembers.map((member) => ({
    id: member.id,
    email: member.email,
    role: member.role,
    status: member.status,
  }));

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
  const whatsappConfig = configs.find((config) => config.channel === NotificationChannel.WHATSAPP);
  const smsConfig = configs.find((config) => config.channel === NotificationChannel.SMS);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">{dict.settingsPage.title}</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{dict.settingsPage.subtitle}</p>
      </div>

      <div data-tour-id="tour-omnichannel-notifications">
        <NotificationSettingsForm
          dict={dict}
          adminEmail={admin?.email ?? session.user.email}
          slackEnabled={slackConfig?.isEnabled ?? false}
          slackUrl={(slackConfig?.config as { url?: string } | null)?.url ?? ""}
          webhookEnabled={webhookConfig?.isEnabled ?? false}
          webhookUrl={(webhookConfig?.config as { url?: string } | null)?.url ?? ""}
          whatsappEnabled={whatsappConfig?.isEnabled ?? false}
          whatsappApiToken={(whatsappConfig?.config as { apiToken?: string } | null)?.apiToken ?? ""}
          whatsappPhoneNumber={(whatsappConfig?.config as { phoneNumber?: string } | null)?.phoneNumber ?? ""}
          smsEnabled={smsConfig?.isEnabled ?? false}
          smsPhoneNumber={(smsConfig?.config as { phoneNumber?: string } | null)?.phoneNumber ?? ""}
          smsFeatureEnabled={featureFlags.smsEnabled}
          whatsappFeatureEnabled={featureFlags.whatsappEnabled}
          smsPlatformConfigured={isSmsPlatformConfigured()}
          whatsappPlatformConfigured={isWhatsAppPlatformConfigured()}
          locked={isTrialLimited}
        />
      </div>

      <div data-tour-id="tour-team-management">
        <TeamMembersSettings dict={dict} members={teamMemberRows} locked={isTrialLimited} />
      </div>

      <div data-tour-id="tour-api-integrations">
        <ApiKeysSettings dict={dict} keys={apiKeyRows} locked={isTrialLimited} />
      </div>

      <LeadIngestionSettings
        dict={dict}
        baseUrl={configuredBaseUrl}
        apiPath={apiPath}
        embedFormPath={embedFormPath}
        webhookPath={webhookPath}
        locked={isTrialLimited}
      />

      <IntegrationsSettings dict={dict} />

      {isAdminRole && (
        <div data-tour-id="tour-mobile-app">
          <MobileAppSettings dict={dict} locale={locale} />
        </div>
      )}
    </div>
  );
}
