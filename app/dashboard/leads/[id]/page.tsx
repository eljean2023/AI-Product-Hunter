import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireSession } from "../../../../lib/auth/session";
import { getLocale } from "../../../../lib/locale/cookie";
import { getDictionary } from "../../../../utils/languages";
import { getLeadById, HOT_LEAD_SCORE_THRESHOLD } from "../../../../lib/leads/queries";
import { Card } from "../../../../components/ui/card";
import { Badge } from "../../../../components/ui/badge";
import { HotLeadBadge } from "../../../../components/ui/hot-lead-badge";
import { LeadNotes } from "./_components/lead-notes";
import { LeadTimeline, type TimelineEntry } from "./_components/lead-timeline";

const STATUS_VARIANT: Record<string, "neutral" | "success" | "info"> = {
  PENDIENTE: "neutral",
  CALIFICADO: "info",
  CITA_AGENDADA: "success",
};

export default async function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireSession();
  const locale = await getLocale();
  const dict = getDictionary(locale);

  const lead = await getLeadById(session.user.companyId, id);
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

  const dateFormatter = new Intl.DateTimeFormat(locale === "es" ? "es-ES" : "en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  const intentLabel = lead.clientIntent
    ? (dict.leadDetail.intentLabels[lead.clientIntent as keyof typeof dict.leadDetail.intentLabels] ?? lead.clientIntent)
    : "—";
  const actionLabel = lead.recommendedAction
    ? (dict.leadDetail.actionLabels[lead.recommendedAction as keyof typeof dict.leadDetail.actionLabels] ??
      lead.recommendedAction)
    : "—";

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/leads"
        className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-300"
      >
        <ArrowLeft className="h-4 w-4" />
        {dict.leadDetail.backToLeads}
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">{lead.name}</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {lead.email} · {lead.phone}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {lead.leadScore >= HOT_LEAD_SCORE_THRESHOLD && <HotLeadBadge label={dict.common.hotLeadLabel} />}
          <Badge variant={STATUS_VARIANT[lead.status] ?? "neutral"}>{statusLabel[lead.status] ?? lead.status}</Badge>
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
            <InfoRow label={dict.leads.columns.date} value={dateFormatter.format(lead.createdAt)} />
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
          <dl className="space-y-2 text-sm">
            <InfoRow label={dict.dashboard.leadScoreLabel} value={String(lead.leadScore)} />
            <InfoRow label={dict.leadDetail.intentLabel} value={intentLabel} />
            <InfoRow label={dict.leadDetail.recommendedActionLabel} value={actionLabel} />
            <InfoRow
              label={dict.leadDetail.confidenceLabel}
              value={lead.confidenceScore != null ? `${Math.round(lead.confidenceScore * 100)}%` : "—"}
            />
          </dl>
          {lead.intentAnalysis && (
            <p className="mt-3 border-t border-slate-200 pt-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
              {lead.intentAnalysis}
            </p>
          )}
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-200">{dict.leadDetail.notesTitle}</h2>
          <LeadNotes
            leadId={lead.id}
            notes={lead.notes.map((note) => ({
              id: note.id,
              body: note.body,
              createdAt: note.createdAt,
              authorName: note.author.name,
            }))}
            dict={dict}
            locale={locale}
          />
        </Card>

        <Card>
          <h2 className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-200">{dict.leadDetail.timelineTitle}</h2>
          <LeadTimeline entries={timelineEntries} dict={dict} locale={locale} />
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
