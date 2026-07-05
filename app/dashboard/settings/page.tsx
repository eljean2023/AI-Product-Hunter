import { requireAdminOrTrialView } from "../../../lib/auth/session";
import { getLocale } from "../../../lib/locale/cookie";
import { getDictionary } from "../../../utils/languages";
import { prisma } from "../../../lib/prisma";
import { NotificationChannel } from "../../../generated/prisma/client";
import { getCompanyFeatureFlags } from "../../../lib/subscriptions/features";
import { NotificationSettingsForm } from "./_components/notification-settings-form";
import { ApiKeysSettings, type ApiKeyRow } from "./_components/api-keys-settings";
import { TeamMembersSettings, type TeamMemberRow } from "./_components/team-members-settings";
import { LeadIngestionSettings } from "./_components/lead-ingestion-settings";
import { IntegrationsSettings } from "./_components/integrations-settings";
import { getOrCreateLeadChannels } from "../../../lib/leads/channels";

export default async function SettingsPage() {
  const { session, isTrialLimited } = await requireAdminOrTrialView();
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

  const baseUrl = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
  const apiEndpointUrl = `${baseUrl}/api/v1/sales/assistant`;
  const embedFormUrl = `${baseUrl}/api/public/leads/${leadChannels.embedForm.token}`;
  const webhookUrl = `${baseUrl}/api/public/leads/${leadChannels.webhook.token}`;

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
        apiEndpointUrl={apiEndpointUrl}
        embedFormUrl={embedFormUrl}
        webhookUrl={webhookUrl}
        locked={isTrialLimited}
      />

      <IntegrationsSettings dict={dict} />
    </div>
  );
}
