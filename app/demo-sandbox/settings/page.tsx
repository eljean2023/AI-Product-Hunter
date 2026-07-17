import { Bell } from "lucide-react";
import { getLocale } from "../../../lib/locale/cookie";
import { getDictionary } from "../../../utils/languages";
import { MOCK_API_KEYS, MOCK_NOTIFICATION_SETTINGS } from "../../../lib/demo-sandbox/mock-data";
import { NotificationSettingsForm } from "../../dashboard/settings/_components/notification-settings-form";
import { ApiKeysSettings } from "../../dashboard/settings/_components/api-keys-settings";
import { SettingsSection } from "../../dashboard/settings/_components/settings-section";
import { PageHeader } from "../../dashboard/_components/page-header";
import { Card } from "../../../components/ui/card";

export default async function DemoSandboxSettingsPage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={dict.nav.sectionCompany} title={dict.settingsPage.title} subtitle={dict.settingsPage.subtitle} />

      <div data-tour-id="tour-omnichannel-notifications">
        <SettingsSection icon={<Bell className="h-4 w-4" />} sectionLabel={dict.settingsPage.notificationsSectionLabel} subtitle={dict.settingsPage.subtitle}>
          <NotificationSettingsForm dict={dict} {...MOCK_NOTIFICATION_SETTINGS} sandboxMode />
        </SettingsSection>
      </div>

      <div data-tour-id="tour-api-integrations">
        <Card>
          <ApiKeysSettings dict={dict} keys={MOCK_API_KEYS} sandboxMode />
        </Card>
      </div>
    </div>
  );
}
