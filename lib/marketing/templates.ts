import { prisma } from "../prisma";
import { TemplateScope, EmailLogStatus } from "../../generated/prisma/client";
import { DEFAULT_PLATFORM_TEMPLATES } from "./default-templates";

const TEMPLATE_ORDER_BY = [{ isFavorite: "desc" as const }, { updatedAt: "desc" as const }];
const TEMPLATE_INCLUDE = {
  createdBy: { select: { name: true } },
  updatedBy: { select: { name: true } },
} as const;

export type TemplateWithAuthors = Awaited<ReturnType<typeof getTemplatesForViewer>>[number];

// Ownership-scoped `where` clause reused by every template mutation (and by sendBulkEmailAction
// to validate a submitted templateId) so a cross-tenant id can never be read or written — mirrors
// the deleteMany({ where: { id, companyId } }) pattern used for leads (see
// app/dashboard/leads/[id]/actions.ts).
export function templateOwnershipWhere(viewer: { role: string; companyId: string }, templateId: string) {
  return viewer.role === "SUPER_ADMIN"
    ? { id: templateId, scope: TemplateScope.PLATFORM }
    : { id: templateId, scope: TemplateScope.COMPANY, companyId: viewer.companyId };
}

// Idempotent: seeds the two built-in SUPER_ADMIN templates once (matched by name within the
// PLATFORM scope), then leaves them alone — SUPER_ADMIN edits afterward are DB rows, not code.
export async function ensurePlatformTemplatesSeeded(): Promise<void> {
  // Cheap short-circuit for the steady state (every page load after the first) — once at least
  // as many PLATFORM rows exist as default templates, skip the per-name existence checks below.
  const platformCount = await prisma.emailTemplate.count({ where: { scope: TemplateScope.PLATFORM } });
  if (platformCount >= DEFAULT_PLATFORM_TEMPLATES.length) return;

  for (const template of DEFAULT_PLATFORM_TEMPLATES) {
    const existing = await prisma.emailTemplate.findFirst({
      where: { scope: TemplateScope.PLATFORM, name: template.name },
      select: { id: true },
    });
    if (existing) continue;
    await prisma.emailTemplate.create({
      data: {
        scope: TemplateScope.PLATFORM,
        name: template.name,
        subject: template.subject,
        message: template.message,
        language: template.language,
        category: template.category,
      },
    });
  }
}

// Copies the current PLATFORM templates into a company's own collection the first time that
// company has zero templates of its own — a one-time snapshot, not a live link, so editing a
// company's copy never touches another company's copy or the platform originals (requirement:
// "without affecting any other company").
export async function ensureCompanyTemplates(companyId: string): Promise<void> {
  const existingCount = await prisma.emailTemplate.count({ where: { companyId } });
  if (existingCount > 0) return;

  const platformTemplates = await prisma.emailTemplate.findMany({ where: { scope: TemplateScope.PLATFORM } });
  if (platformTemplates.length === 0) return;

  await prisma.emailTemplate.createMany({
    data: platformTemplates.map((template) => ({
      scope: TemplateScope.COMPANY,
      companyId,
      name: template.name,
      subject: template.subject,
      message: template.message,
      language: template.language,
      category: template.category,
    })),
  });
}

// SUPER_ADMIN manages the PLATFORM template set exclusively; every other admin manages only
// their own company's COMPANY-scope set — the two never mix (no company ever sees another
// company's templates, and non-super-admins never see PLATFORM rows).
export function getTemplatesForViewer(viewer: { role: string; companyId: string }) {
  if (viewer.role === "SUPER_ADMIN") {
    return prisma.emailTemplate.findMany({
      where: { scope: TemplateScope.PLATFORM },
      orderBy: TEMPLATE_ORDER_BY,
      include: TEMPLATE_INCLUDE,
    });
  }
  return prisma.emailTemplate.findMany({
    where: { scope: TemplateScope.COMPANY, companyId: viewer.companyId },
    orderBy: TEMPLATE_ORDER_BY,
    include: TEMPLATE_INCLUDE,
  });
}

export interface RecentActivityBucket {
  label: string;
  sent: number;
  failed: number;
  recipients: number;
  templatesUsed: string[];
}

export interface RecentActivityResult {
  buckets: RecentActivityBucket[];
}

function startOfDay(date: Date): Date {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function summarizeBucket(label: string, rows: { status: EmailLogStatus; template: { name: string } | null }[]): RecentActivityBucket {
  const sent = rows.filter((row) => row.status === EmailLogStatus.SENT).length;
  const failed = rows.filter((row) => row.status === EmailLogStatus.FAILED).length;
  const templatesUsed = Array.from(new Set(rows.map((row) => row.template?.name).filter((name): name is string => Boolean(name))));
  return { label, sent, failed, recipients: rows.length, templatesUsed };
}

// One query for the last 7 days, bucketed into Today/Yesterday/Last 7 Days in JS. The
// paginated "Email History" table (getEmailLogsPage, below) is a separate, unbounded query —
// this one only ever needs to power the three summary KPI cards.
export async function getRecentActivity(companyId: string): Promise<RecentActivityResult> {
  const now = new Date();
  const todayStart = startOfDay(now);
  const yesterdayStart = new Date(todayStart);
  yesterdayStart.setDate(yesterdayStart.getDate() - 1);
  const sevenDaysAgo = new Date(todayStart);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

  const logs = await prisma.emailLog.findMany({
    where: { companyId, createdAt: { gte: sevenDaysAgo } },
    select: { status: true, createdAt: true, template: { select: { name: true } } },
  });

  const todayRows = logs.filter((log) => log.createdAt >= todayStart);
  const yesterdayRows = logs.filter((log) => log.createdAt >= yesterdayStart && log.createdAt < todayStart);

  return {
    buckets: [
      summarizeBucket("Today", todayRows),
      summarizeBucket("Yesterday", yesterdayRows),
      summarizeBucket("Last 7 Days", logs),
    ],
  };
}

export interface EmailLogRow {
  id: string;
  recipient: string;
  subject: string;
  status: EmailLogStatus;
  error: string | null;
  sentAt: Date | null;
  deliveredAt: Date | null;
  openedAt: Date | null;
  clickedAt: Date | null;
  bouncedAt: Date | null;
  createdAt: Date;
  templateName: string | null;
}

export interface EmailLogsPageResult {
  logs: EmailLogRow[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

const EMAIL_LOG_PAGE_SIZE = 10;

// Paginated Email History list (Dashboard > Marketing) — unbounded by date, unlike
// getRecentActivity's 7-day KPI buckets, so older sends stay reachable/deletable. Mirrors the
// skip/take + count shape of getLeadsPage in lib/leads/queries.ts.
export async function getEmailLogsPage(companyId: string, page: number): Promise<EmailLogsPageResult> {
  const currentPage = Math.max(1, page);
  const where = { companyId };

  const [logs, totalCount] = await Promise.all([
    prisma.emailLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (currentPage - 1) * EMAIL_LOG_PAGE_SIZE,
      take: EMAIL_LOG_PAGE_SIZE,
      include: { template: { select: { name: true } } },
    }),
    prisma.emailLog.count({ where }),
  ]);

  return {
    logs: logs.map((log) => ({
      id: log.id,
      recipient: log.recipient,
      subject: log.subject,
      status: log.status,
      error: log.error,
      sentAt: log.sentAt,
      deliveredAt: log.deliveredAt,
      openedAt: log.openedAt,
      clickedAt: log.clickedAt,
      bouncedAt: log.bouncedAt,
      createdAt: log.createdAt,
      templateName: log.template?.name ?? null,
    })),
    totalCount,
    page: currentPage,
    pageSize: EMAIL_LOG_PAGE_SIZE,
    totalPages: Math.max(1, Math.ceil(totalCount / EMAIL_LOG_PAGE_SIZE)),
  };
}

// Single groupBy instead of two counts — powers the Overview section's "Emails Sent This Month" /
// "Successful" / "Failed" KPIs for a given range without an extra round trip.
export async function getEmailUsageForRange(companyId: string, from: Date): Promise<{ sent: number; failed: number }> {
  const rows = await prisma.emailLog.groupBy({
    by: ["status"],
    where: { companyId, createdAt: { gte: from } },
    _count: { _all: true },
  });
  const sent = rows.find((row) => row.status === EmailLogStatus.SENT)?._count._all ?? 0;
  const failed = rows.find((row) => row.status === EmailLogStatus.FAILED)?._count._all ?? 0;
  return { sent, failed };
}
