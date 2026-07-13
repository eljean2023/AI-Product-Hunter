import { requireAdminOrTrialView } from "../../../lib/auth/session";
import { getLocale } from "../../../lib/locale/cookie";
import { getDictionary } from "../../../utils/languages";
import { prisma } from "../../../lib/prisma";
import { getTeamSeatUsage } from "../../../lib/subscriptions/team";
import { getRecentActivity, getTeamMemberLastActivity } from "../../../lib/leads/queries";
import { TeamMembersSettings, type TeamMemberRow } from "../settings/_components/team-members-settings";
import { TeamUsageMeter } from "./_components/team-usage-meter";
import { RecentActivityTable } from "../_components/recent-activity-table";
import { Card } from "../../../components/ui/card";

export default async function TeamPage() {
  const { session, isTrialLimited } = await requireAdminOrTrialView();
  const companyId = session.user.companyId;
  const locale = await getLocale();
  const dict = getDictionary(locale);

  const [teamMembers, usage, owner, recentActivity, lastActivity] = await Promise.all([
    prisma.teamMember.findMany({ where: { companyId }, orderBy: { invitedAt: "desc" } }),
    getTeamSeatUsage(companyId),
    prisma.user.findFirst({ where: { companyId, deactivatedAt: null }, orderBy: { createdAt: "asc" }, select: { id: true } }),
    getRecentActivity(companyId, 20),
    getTeamMemberLastActivity(companyId),
  ]);

  const dateFormatter = new Intl.DateTimeFormat(locale === "es" ? "es-ES" : "en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  const lastActiveByUserId = Object.fromEntries(
    lastActivity.map((entry) => [entry.userId, dateFormatter.format(entry.lastActiveAt)]),
  );

  const teamMemberRows: TeamMemberRow[] = teamMembers.map((member) => ({
    id: member.id,
    email: member.email,
    role: member.role,
    status: member.status,
    userId: member.userId,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">{dict.teamSettings.title}</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{dict.teamSettings.subtitle}</p>
      </div>

      <div data-tour-id="tour-team-management" className="space-y-6">
        <Card>
          <TeamUsageMeter dict={dict} usage={usage} />
        </Card>

        <TeamMembersSettings
          dict={dict}
          members={teamMemberRows}
          ownerUserId={owner?.id ?? null}
          currentUserId={session.user.id}
          lastActiveByUserId={lastActiveByUserId}
          locked={isTrialLimited}
        />
      </div>

      <div>
        <p className="mb-3 text-sm text-slate-600 dark:text-slate-400">{dict.teamSettings.activitySubtitle}</p>
        <RecentActivityTable
          items={recentActivity}
          title={dict.teamSettings.activityTitle}
          emptyLabel={dict.teamSettings.activityEmptyState}
          locale={locale}
        />
      </div>
    </div>
  );
}
