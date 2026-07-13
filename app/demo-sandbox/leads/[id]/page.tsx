import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getLocale } from "../../../../lib/locale/cookie";
import { getDictionary } from "../../../../utils/languages";
import { getMockLeadById } from "../../../../lib/demo-sandbox/mock-data";
import { MOCK_COMPANY_TIMEZONE } from "../../../../lib/demo-sandbox/constants";
import { formatInTimeZone } from "../../../../lib/datetime/timezone";
import { HOT_LEAD_SCORE_THRESHOLD, QUALIFIED_THRESHOLD, APPOINTMENT_THRESHOLD } from "../../../../lib/leads/scoring";
import { Card } from "../../../../components/ui/card";
import { Badge, type BadgeVariant } from "../../../../components/ui/badge";
import { HotLeadBadge } from "../../../../components/ui/hot-lead-badge";
import { CopyButton } from "../../../../components/ui/copy-button";
import { LeadNotes } from "../../../dashboard/leads/[id]/_components/lead-notes";
import { LeadTimeline, type TimelineEntry } from "../../../dashboard/leads/[id]/_components/lead-timeline";
import { LeadStatusControl } from "../../../dashboard/leads/[id]/_components/lead-status-control";
import { DeleteLeadButton } from "../../../dashboard/leads/[id]/_components/delete-lead-button";
import { SalesWorkflowCard } from "../../../dashboard/leads/[id]/_components/sales-workflow-card";

const STATUS_VARIANT: Record<string, "neutral" | "success" | "info"> = {
  PENDIENTE: "neutral",
  CALIFICADO: "info",
  CITA_AGENDADA: "success",
};

function riskLevelForScore(score: number): { variant: BadgeVariant; key: "riskHigh" | "riskMedium" | "riskLow" } {
  if (score >= APPOINTMENT_THRESHOLD) return { variant: "warning", key: "riskHigh" };
  if (score >= QUALIFIED_THRESHOLD) return { variant: "info", key: "riskMedium" };
  return { variant: "neutral", key: "riskLow" };
}

export default async function DemoSandboxLeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const locale = await getLocale();
  const dict = getDictionary(locale);

  const lead = getMockLeadById(id);
  if (!lead) notFound();

  const statusLabel: Record<string, string> = {
    PENDIENTE: dict.status.pending,
    CALIFICADO: dict.status.qualified,
    CITA_AGENDADA: dict.status.appointmentScheduled,
  };

  const timelineEntries: TimelineEntry[] = [
    ...lead.scoreHistory.map((entry) => ({
      id: `score-${entry.id}`,
      message: `Score updated to ${entry.score} (${statusLabel[entry.status] ?? entry.status})`,
      createdAt: entry.createdAt,
    })),
    ...lead.activityLogs.map((entry) => ({
      id: `activity-${entry.id}`,
      message: entry.message,
      createdAt: entry.createdAt,
    })),
  ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  const intentLabel = lead.clientIntent
    ? (dict.leadDetail.intentLabels[lead.clientIntent as keyof typeof dict.leadDetail.intentLabels] ?? lead.clientIntent)
    : "—";
  const actionLabel = lead.recommendedAction
    ? (dict.leadDetail.actionLabels[lead.recommendedAction as keyof typeof dict.leadDetail.actionLabels] ??
      lead.recommendedAction)
    : "—";
  const risk = riskLevelForScore(lead.leadScore);

  return (
    <div className="space-y-6">
      <Link
        href="/demo-sandbox/leads"
        className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-emerald-500 dark:text-slate-400 dark:hover:text-emerald-300"
      >
        <ArrowLeft className="h-4 w-4" />
        {dict.leadDetail.backToLeads}
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">{lead.name}</h1>
          <p className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1">
              {lead.email}
              <CopyButton value={lead.email} label="Copy email" />
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              {lead.phone}
              <CopyButton value={lead.phone} label="Copy phone number" />
            </span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          {lead.leadScore >= HOT_LEAD_SCORE_THRESHOLD && <HotLeadBadge label={dict.common.hotLeadLabel} />}
          <LeadStatusControl leadId={lead.id} currentStatus={lead.status} dict={dict} sandboxMode />
          <Badge variant="neutral">{dict.leadDetail.assignedToUnassignedBadge}</Badge>
          <DeleteLeadButton leadId={lead.id} dict={dict} sandboxMode />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <h2 className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-200">{dict.leadDetail.leadInfoTitle}</h2>
          <dl className="space-y-2 text-sm">
            <InfoRow label={dict.form.nameLabel} value={lead.name} />
            <InfoRow label={dict.form.emailLabel} value={lead.email} />
            <InfoRow label={dict.form.phoneLabel} value={lead.phone} />
            <InfoRow label={dict.form.nicheLabel} value={lead.nicho} />
            <InfoRow
              label={dict.leads.columns.date}
              value={formatInTimeZone(lead.createdAt, MOCK_COMPANY_TIMEZONE, locale, { dateStyle: "medium", timeStyle: "short" })}
            />
          </dl>
        </Card>

        <Card>
          <h2 className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-200">{dict.leadDetail.companyInfoTitle}</h2>
          <dl className="space-y-2 text-sm">
            <InfoRow label={dict.form.companyNameLabel} value={lead.companyName ?? "—"} />
            <InfoRow label={dict.form.nicheLabel} value={lead.nicho} />
          </dl>
        </Card>

        <Card>
          <h2 className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-200">{dict.leadDetail.aiAnalysisTitle}</h2>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">{dict.dashboard.leadScoreLabel}</p>
              <p className="text-2xl font-semibold text-slate-900 dark:text-slate-50">{lead.leadScore}</p>
            </div>
            <Badge variant={risk.variant}>{dict.dashboard[risk.key]}</Badge>
          </div>

          <div data-tour-id="tour-buying-intent" className="mt-3 flex flex-wrap items-center gap-1.5">
            <Badge variant="info">{intentLabel}</Badge>
          </div>

          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between">
              <p className="text-xs uppercase tracking-wide text-slate-500">{dict.leadDetail.confidenceLabel}</p>
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {lead.confidenceScore != null ? `${Math.round(lead.confidenceScore * 100)}%` : "—"}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-emerald-500 transition-[width] duration-700 ease-out"
                style={{ width: `${lead.confidenceScore != null ? Math.round(lead.confidenceScore * 100) : 0}%` }}
              />
            </div>
          </div>

          <div
            data-tour-id="tour-recommended-actions"
            className="mt-4 border-t border-slate-200 pt-3 dark:border-slate-800"
          >
            <p className="text-xs uppercase tracking-wide text-slate-500">{dict.leadDetail.recommendedActionLabel}</p>
            <p className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">{actionLabel}</p>
          </div>

          {lead.intentAnalysis && (
            <p className="mt-3 border-t border-slate-200 pt-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
              {lead.intentAnalysis}
            </p>
          )}
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <h2 className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-200">{dict.followUp.cardTitle}</h2>
          <SalesWorkflowCard
            leadId={lead.id}
            currentSalesStatus={lead.salesStatus}
            currentNextAction={lead.nextAction}
            currentFollowUpAt={lead.followUpAt}
            dict={dict}
            sandboxMode
          />
        </Card>

        <Card>
          <h2 className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-200">{dict.leadDetail.notesTitle}</h2>
          <LeadNotes
            leadId={lead.id}
            notes={lead.notes.map((note) => ({
              id: note.id,
              body: note.body,
              createdAt: note.createdAt,
              authorName: note.authorName,
            }))}
            dict={dict}
            locale={locale}
            timeZone={MOCK_COMPANY_TIMEZONE}
            sandboxMode
          />
        </Card>

        <Card>
          <h2 className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-200">{dict.leadDetail.timelineTitle}</h2>
          <LeadTimeline entries={timelineEntries} dict={dict} locale={locale} timeZone={MOCK_COMPANY_TIMEZONE} />
        </Card>
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-slate-500">{label}</dt>
      <dd className="text-right text-slate-800 dark:text-slate-200">{value}</dd>
    </div>
  );
}
