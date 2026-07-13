import { UserCheck, UserCog, UserMinus, UsersRound } from "lucide-react";
import { requireAdminOrTrialView } from "../../../lib/auth/session";
import { getLocale } from "../../../lib/locale/cookie";
import { getDictionary } from "../../../utils/languages";
import { prisma } from "../../../lib/prisma";
import { getTeamSeatUsage } from "../../../lib/subscriptions/team";
import { getRecentActivity, getTeamMemberLastActivity } from "../../../lib/leads/queries";
import { formatInTimeZone } from "../../../lib/datetime/timezone";
import { TeamMembersSettings, type TeamMemberRow } from "../settings/_components/team-members-settings";
import { TeamUsageMeter } from "./_components/team-usage-meter";
import { RecentActivityTable } from "../_components/recent-activity-table";
import { StatCard } from "../_components/stat-card";
import { Card } from "../../../components/ui/card";

export default async function TeamPage() {
  const { session, isTrialLimited } = await requireAdminOrTrialView();
  const companyId = session.user.companyId;
  const locale = await getLocale();
  const dict = getDictionary(locale);

  const [teamMembers, usage, owner, recentActivity, lastActivity, company] = await Promise.all([
    prisma.teamMember.findMany({
      where: { companyId },
      orderBy: { invitedAt: "desc" },
      include: { user: { select: { mustChangePassword: true } } },
    }),
    getTeamSeatUsage(companyId),
    prisma.user.findFirst({ where: { companyId, deactivatedAt: null }, orderBy: { createdAt: "asc" }, select: { id: true } }),
    getRecentActivity(companyId, 20),
    getTeamMemberLastActivity(companyId),
    prisma.company.findUnique({ where: { id: companyId }, select: { timezone: true } }),
  ]);
  const companyTimezone = company?.timezone ?? "UTC";

  const lastActiveByUserId = Object.fromEntries(
    lastActivity.map((entry) => [
      entry.userId,
      formatInTimeZone(entry.lastActiveAt, companyTimezone, locale, { dateStyle: "medium", timeStyle: "short" }),
    ]),
  );

  const teamMemberRows: TeamMemberRow[] = teamMembers.map((member) => ({
    id: member.id,
    email: member.email,
    role: member.role,
    status: member.status,
    userId: member.userId,
    mustChangePassword: member.user?.mustChangePassword ?? false,
  }));

  const totalMembers = teamMemberRows.length;
  const deactivatedMembers = teamMemberRows.filter((m) => m.status === "REMOVED").length;
  const pendingPasswordChange = teamMemberRows.filter((m) => m.status === "ACTIVE" && m.mustChangePassword).length;
  const activeMembers = totalMembers - deactivatedMembers - pendingPasswordChange;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">{dict.teamSettings.title}</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{dict.teamSettings.subtitle}</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label={dict.teamSettings.summaryTotalMembers} value={totalMembers} icon={UsersRound} />
        <StatCard label={dict.teamSettings.summaryActiveMembers} value={activeMembers} icon={UserCheck} accent />
        <StatCard label={dict.teamSettings.summaryPendingPasswordChange} value={pendingPasswordChange} icon={UserCog} />
        <StatCard label={dict.teamSettings.summaryDeactivatedMembers} value={deactivatedMembers} icon={UserMinus} />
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
          timeZone={companyTimezone}
        />
      </div>
    </div>
  );
}
