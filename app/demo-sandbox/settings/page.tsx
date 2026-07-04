import { getLocale } from "../../../lib/locale/cookie";
import { getDictionary } from "../../../utils/languages";
import { MOCK_API_KEYS, MOCK_NOTIFICATION_SETTINGS, MOCK_TEAM_MEMBERS } from "../../../lib/demo-sandbox/mock-data";
import { NotificationSettingsForm } from "../../dashboard/settings/_components/notification-settings-form";
import { ApiKeysSettings } from "../../dashboard/settings/_components/api-keys-settings";
import { TeamMembersSettings } from "../../dashboard/settings/_components/team-members-settings";

export default async function DemoSandboxSettingsPage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">{dict.settingsPage.title}</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{dict.settingsPage.subtitle}</p>
      </div>

      <div data-tour-id="tour-omnichannel-notifications">
        <NotificationSettingsForm dict={dict} {...MOCK_NOTIFICATION_SETTINGS} sandboxMode />
      </div>

      <div data-tour-id="tour-team-management">
        <TeamMembersSettings dict={dict} members={MOCK_TEAM_MEMBERS} sandboxMode />
      </div>

      <div data-tour-id="tour-api-integrations">
        <ApiKeysSettings dict={dict} keys={MOCK_API_KEYS} sandboxMode />
      </div>
    </div>
  );
}
