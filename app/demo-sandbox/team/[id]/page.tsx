import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Flame,
  Handshake,
  LogIn,
  NotebookPen,
  Percent,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { getLocale } from "../../../../lib/locale/cookie";
import { getDictionary } from "../../../../utils/languages";
import { MOCK_TEAM_MEMBERS, MOCK_TEAM_OWNER_USER_ID, getMockTeamMemberDetail } from "../../../../lib/demo-sandbox/mock-data";
import { MOCK_COMPANY_TIMEZONE } from "../../../../lib/demo-sandbox/constants";
import { formatInTimeZone } from "../../../../lib/datetime/timezone";
import { Card } from "../../../../components/ui/card";
import { Badge } from "../../../../components/ui/badge";
import { StatCard } from "../../../dashboard/_components/stat-card";
import { RecentActivityTable } from "../../../dashboard/_components/recent-activity-table";

export default async function DemoSandboxTeamMemberDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const locale = await getLocale();
  const dict = getDictionary(locale);

  const member = MOCK_TEAM_MEMBERS.find((m) => m.id === id);
  if (!member) notFound();

  const detail = getMockTeamMemberDetail(member.id);

  const statusLabel = member.status === "REMOVED"
    ? dict.teamSettings.statusDeactivated
    : member.mustChangePassword
      ? dict.teamSettings.statusPendingPasswordChange
      : dict.teamSettings.statusActive;
  const statusVariant = member.status === "REMOVED" ? "neutral" : member.mustChangePassword ? "warning" : "success";
  const roleLabel =
    member.userId === MOCK_TEAM_OWNER_USER_ID
      ? dict.teamSettings.roleOwner
      : member.role === "ADMIN"
        ? dict.teamSettings.roleAdmin
        : dict.teamSettings.roleUser;

  return (
    <div className="space-y-6">
      <Link
        href="/demo-sandbox/team"
        className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-emerald-500 dark:text-slate-400 dark:hover:text-emerald-300"
      >
        <ArrowLeft className="h-4 w-4" />
        {dict.teamMemberDetail.backLink}
      </Link>

      <Card className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">{member.email}</h1>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="info">{roleLabel}</Badge>
          <Badge variant={statusVariant}>{statusLabel}</Badge>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <StatCard label={dict.teamMemberDetail.statsLeadsUpdated} value={detail.leadsUpdated} icon={RefreshCw} />
        <StatCard label={dict.teamMemberDetail.statsNotesAdded} value={detail.notesAdded} icon={NotebookPen} />
        <StatCard label={dict.teamMemberDetail.statsSalesStatusChanges} value={detail.salesStatusChanges} icon={ClipboardList} />
        <StatCard label={dict.teamMemberDetail.statsFollowUpsScheduled} value={detail.followUpsScheduled} icon={CalendarClock} />
        <StatCard
          label={dict.teamMemberDetail.statsLastLogin}
          value={
            detail.lastLogin
              ? formatInTimeZone(detail.lastLogin, MOCK_COMPANY_TIMEZONE, locale, { dateStyle: "medium", timeStyle: "short" })
              : dict.teamMemberDetail.never
          }
          icon={LogIn}
        />
        <StatCard
          label={dict.teamMemberDetail.statsLastActivity}
          value={
            detail.activity[0]
              ? formatInTimeZone(detail.activity[0].createdAt, MOCK_COMPANY_TIMEZONE, locale, { dateStyle: "medium", timeStyle: "short" })
              : dict.teamMemberDetail.never
          }
          icon={CalendarClock}
        />
      </div>

      <Card className="space-y-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{dict.teamMemberDetail.futureReadyTitle}</h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-500">{dict.teamMemberDetail.futureReadyNotice}</p>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard label={dict.teamMemberDetail.statsAssignedLeads} value={detail.assignedLeads} icon={ClipboardList} />
          <StatCard label={dict.teamMemberDetail.statsHotLeads} value={detail.hotLeads} icon={Flame} accent />
          <StatCard label={dict.teamMemberDetail.statsNegotiating} value={detail.negotiating} icon={Handshake} />
          <StatCard label={dict.teamMemberDetail.statsWonLeads} value={detail.wonLeads} icon={CheckCircle2} />
          <StatCard label={dict.teamMemberDetail.statsLostLeads} value={detail.lostLeads} icon={XCircle} />
          <StatCard label={dict.teamMemberDetail.statsFollowUpsDue} value={detail.followUpsDue} icon={CalendarClock} />
          <StatCard label={dict.teamMemberDetail.statsConversionRate} value={`${detail.conversionRate}%`} icon={Percent} />
        </div>
      </Card>

      <RecentActivityTable
        items={detail.activity}
        title={dict.teamMemberDetail.activityTitle}
        emptyLabel={dict.teamMemberDetail.activityEmptyState}
        locale={locale}
        timeZone={MOCK_COMPANY_TIMEZONE}
      />
    </div>
  );
}
