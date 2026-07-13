import { getLocale } from "../../../lib/locale/cookie";
import { getDictionary } from "../../../utils/languages";
import {
  MOCK_TEAM_MEMBERS,
  MOCK_TEAM_OWNER_USER_ID,
  MOCK_TEAM_SEAT_USAGE,
  MOCK_LAST_ACTIVE_BY_USER_ID,
  getMockRecentActivity,
} from "../../../lib/demo-sandbox/mock-data";
import { TeamMembersSettings } from "../../dashboard/settings/_components/team-members-settings";
import { TeamUsageMeter } from "../../dashboard/team/_components/team-usage-meter";
import { RecentActivityTable } from "../../dashboard/_components/recent-activity-table";
import { Card } from "../../../components/ui/card";
import { MOCK_COMPANY_TIMEZONE } from "../../../lib/demo-sandbox/constants";

export default async function DemoSandboxTeamPage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">{dict.teamSettings.title}</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{dict.teamSettings.subtitle}</p>
      </div>

      <div data-tour-id="tour-team-management" className="space-y-6">
        <Card>
          <TeamUsageMeter dict={dict} usage={MOCK_TEAM_SEAT_USAGE} />
        </Card>

        <TeamMembersSettings
          dict={dict}
          members={MOCK_TEAM_MEMBERS}
          ownerUserId={MOCK_TEAM_OWNER_USER_ID}
          currentUserId={MOCK_TEAM_OWNER_USER_ID}
          lastActiveByUserId={MOCK_LAST_ACTIVE_BY_USER_ID}
          detailsBasePath="/demo-sandbox/team"
          sandboxMode
        />
      </div>

      <div>
        <p className="mb-3 text-sm text-slate-600 dark:text-slate-400">{dict.teamSettings.activitySubtitle}</p>
        <RecentActivityTable
          items={getMockRecentActivity(20)}
          title={dict.teamSettings.activityTitle}
          emptyLabel={dict.teamSettings.activityEmptyState}
          locale={locale}
          timeZone={MOCK_COMPANY_TIMEZONE}
        />
      </div>
    </div>
  );
}
