"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdminAction, requireSession } from "../../../../lib/auth/session";
import { prisma } from "../../../../lib/prisma";
import { getLocale } from "../../../../lib/locale/cookie";
import { addLeadNoteSchema, updateSalesWorkflowSchema } from "../../../../lib/leads/lead.schemas";
import { emitTenantNotification } from "../../../../lib/tenant-notifications/emit";
import { formatInTimeZone } from "../../../../lib/datetime/timezone";
import { ActivityType, LeadStatus, type NextActionType } from "../../../../generated/prisma/client";
import type { AddLeadNoteState } from "./lead-note-state";
import type { UpdateLeadStatusState } from "./lead-status-state";
import type { UpdateSalesWorkflowState } from "./sales-workflow-state";
import type { AssignLeadState } from "./assign-lead-state";

export async function addLeadNoteAction(
  leadId: string,
  _prevState: AddLeadNoteState,
  formData: FormData,
): Promise<AddLeadNoteState> {
  const session = await requireSession();

  // Tenant check: confirm this lead belongs to the caller's company before writing.
  const lead = await prisma.lead.findFirst({ where: { id: leadId, companyId: session.user.companyId } });
  if (!lead) {
    return { status: "error", errorMessage: "Lead not found." };
  }

  // A plain Member can only act on leads assigned to them — ADMIN/SUPER_ADMIN/DEMO (acting as
  // company owner) can note any company lead. The page already hides this form for a Member
  // viewing someone else's lead (getLeadById is viewer-scoped), so this only guards a stale
  // form/direct POST after reassignment.
  const isAdmin = session.user.role === "ADMIN" || session.user.role === "SUPER_ADMIN" || session.user.role === "DEMO";
  if (!isAdmin && lead.assignedToId !== session.user.id) {
    return { status: "error", errorMessage: "Lead not found." };
  }

  const parsed = addLeadNoteSchema.safeParse({ body: formData.get("body") });
  if (!parsed.success) {
    return { status: "error", errorMessage: parsed.error.issues[0]?.message ?? "Invalid note." };
  }

  await prisma.$transaction([
    prisma.leadNote.create({
      data: { leadId, authorId: session.user.id, body: parsed.data.body },
    }),
    prisma.activityLog.create({
      data: {
        companyId: session.user.companyId,
        leadId,
        userId: session.user.id,
        type: ActivityType.NOTE_ADDED,
        message: `${session.user.name} added a note.`,
      },
    }),
  ]);

  revalidatePath(`/dashboard/leads/${leadId}`);
  return { status: "success" };
}

export async function updateLeadStatusAction(
  leadId: string,
  _prevState: UpdateLeadStatusState,
  formData: FormData,
): Promise<UpdateLeadStatusState> {
  const session = await requireAdminAction();

  const lead = await prisma.lead.findFirst({ where: { id: leadId, companyId: session.user.companyId } });
  if (!lead) {
    return { status: "error", errorMessage: "Lead not found." };
  }

  const nextStatus = String(formData.get("status") ?? "");
  if (!Object.values(LeadStatus).includes(nextStatus as LeadStatus)) {
    return { status: "error", errorMessage: "Invalid status." };
  }

  await prisma.$transaction([
    prisma.lead.update({ where: { id: leadId }, data: { status: nextStatus as LeadStatus } }),
    prisma.activityLog.create({
      data: {
        companyId: session.user.companyId,
        leadId,
        userId: session.user.id,
        type: ActivityType.LEAD_STATUS_CHANGED,
        message: `${session.user.name} changed status to ${nextStatus}.`,
      },
    }),
  ]);

  await emitTenantNotification({
    type: "LEAD_STATUS_CHANGED",
    companyId: session.user.companyId,
    leadId,
    metadata: { leadName: lead.name, newStatus: nextStatus, changedBy: session.user.name },
  });

  revalidatePath(`/dashboard/leads/${leadId}`);
  revalidatePath("/dashboard/leads");
  return { status: "success" };
}

export async function updateSalesWorkflowAction(
  leadId: string,
  _prevState: UpdateSalesWorkflowState,
  formData: FormData,
): Promise<UpdateSalesWorkflowState> {
  const session = await requireSession();

  // Tenant check: confirm this lead belongs to the caller's company before writing. Company
  // timezone comes along for the ride — needed to render the follow-up time correctly in the
  // ActivityLog message below (never bake in a server-local/no-timezone-arg formatted string).
  const lead = await prisma.lead.findFirst({
    where: { id: leadId, companyId: session.user.companyId },
    include: { company: { select: { timezone: true } } },
  });
  if (!lead) {
    return { status: "error", errorMessage: "Lead not found." };
  }

  // Same Member-can-only-touch-their-own-leads boundary as addLeadNoteAction above.
  const isAdmin = session.user.role === "ADMIN" || session.user.role === "SUPER_ADMIN" || session.user.role === "DEMO";
  if (!isAdmin && lead.assignedToId !== session.user.id) {
    return { status: "error", errorMessage: "Lead not found." };
  }

  const parsed = updateSalesWorkflowSchema.safeParse({
    salesStatus: formData.get("salesStatus"),
    nextAction: formData.get("nextAction"),
    followUpAt: formData.get("followUpAt"),
  });
  if (!parsed.success) {
    return { status: "error", errorMessage: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  const { salesStatus, followUpAt } = parsed.data;
  const nextAction = (parsed.data.nextAction ?? null) as NextActionType | null;
  // `followUpAt` arrives as a UTC ISO string (converted client-side in sales-workflow-card.tsx
  // from the browser's own local time) — never a naive datetime-local string, so this always
  // resolves to the correct instant regardless of which timezone this server process is running in.
  const nextFollowUpAt = followUpAt ? new Date(followUpAt) : null;

  const salesStatusChanged = salesStatus !== lead.salesStatus;
  const followUpAtChanged = nextFollowUpAt?.getTime() !== lead.followUpAt?.getTime();
  const followUpChanged = nextAction !== lead.nextAction || followUpAtChanged;

  const locale = await getLocale();

  // Every change here is logged separately so the Lead Timeline reads as a clear progression
  // (e.g. "Attempted Contact" -> "Follow-up Scheduled" -> "Negotiating" -> "Won"), matching the
  // existing pattern where updateLeadStatusAction/addLeadNoteAction each write their own entry.
  const activityEntries: { type: ActivityType; message: string }[] = [];
  if (salesStatusChanged) {
    // Won/Lost get their own ActivityType (same message template) so the Team Performance
    // timeline/filter can show/count them distinctly instead of a generic "changed sales status".
    const statusChangeType =
      salesStatus === "WON"
        ? ActivityType.LEAD_WON
        : salesStatus === "LOST"
          ? ActivityType.LEAD_LOST
          : ActivityType.SALES_STATUS_CHANGED;
    activityEntries.push({
      type: statusChangeType,
      message: `${session.user.name} changed sales status to ${salesStatus}.`,
    });
  }
  if (followUpChanged) {
    activityEntries.push({
      type: ActivityType.FOLLOWUP_SCHEDULED,
      message: nextFollowUpAt
        ? `${session.user.name} scheduled a follow-up${nextAction ? ` (${nextAction})` : ""} for ${formatInTimeZone(nextFollowUpAt, lead.company?.timezone ?? "UTC", locale, { dateStyle: "medium", timeStyle: "short" })}.`
        : `${session.user.name} updated the next action to ${nextAction ?? "none"}.`,
    });
  }

  await prisma.$transaction([
    prisma.lead.update({
      where: { id: leadId },
      data: {
        salesStatus,
        nextAction,
        followUpAt: nextFollowUpAt,
        // Rescheduling re-arms exactly one future reminder email; leaving the time untouched
        // leaves any already-sent reminder's dedup marker alone (see the followup-reminders cron).
        followUpReminderSentAt: followUpAtChanged ? null : undefined,
      },
    }),
    ...activityEntries.map((entry) =>
      prisma.activityLog.create({
        data: {
          companyId: session.user.companyId,
          leadId,
          userId: session.user.id,
          type: entry.type,
          message: entry.message,
        },
      }),
    ),
  ]);

  revalidatePath(`/dashboard/leads/${leadId}`);
  revalidatePath("/dashboard/leads");
  revalidatePath("/dashboard");
  return { status: "success" };
}

export async function assignLeadAction(
  leadId: string,
  _prevState: AssignLeadState,
  formData: FormData,
): Promise<AssignLeadState> {
  const session = await requireAdminAction();

  const lead = await prisma.lead.findFirst({ where: { id: leadId, companyId: session.user.companyId } });
  if (!lead) {
    return { status: "error", errorMessage: "Lead not found." };
  }

  // Empty string ("Unassigned" option) unassigns the lead.
  const assignedToId = String(formData.get("assignedToId") ?? "") || null;

  let assignee: { id: string; name: string } | null = null;
  if (assignedToId) {
    assignee = await prisma.user.findFirst({
      where: { id: assignedToId, companyId: session.user.companyId, deactivatedAt: null },
      select: { id: true, name: true },
    });
    if (!assignee) {
      return { status: "error", errorMessage: "That team member is no longer active." };
    }
  }

  if (assignedToId === lead.assignedToId) {
    return { status: "success" };
  }

  // A real assignment (not an unassign) onto a lead that already had someone else assigned
  // is a reassignment — its own ActivityType so the Team Performance timeline/filter can
  // show/count it distinctly from a lead's first assignment.
  const wasAlreadyAssigned = lead.assignedToId !== null;
  const assignmentType = assignee
    ? wasAlreadyAssigned
      ? ActivityType.LEAD_REASSIGNED
      : ActivityType.LEAD_ASSIGNED
    : ActivityType.LEAD_ASSIGNED;

  await prisma.$transaction([
    prisma.lead.update({ where: { id: leadId }, data: { assignedToId } }),
    prisma.activityLog.create({
      data: {
        companyId: session.user.companyId,
        leadId,
        userId: session.user.id,
        type: assignmentType,
        message: assignee
          ? `${session.user.name} assigned lead to ${assignee.name}.`
          : `${session.user.name} unassigned the lead.`,
      },
    }),
  ]);

  // Only fires (and only targets the assignee) on a real assignment — unassigning notifies
  // no one, matching how admins already see unassigned leads company-wide on the dashboard.
  if (assignee) {
    await emitTenantNotification({
      type: "LEAD_ASSIGNED",
      companyId: session.user.companyId,
      leadId,
      userId: assignee.id,
      metadata: { leadName: lead.name, assignedBy: session.user.name },
    });
  }

  revalidatePath(`/dashboard/leads/${leadId}`);
  revalidatePath("/dashboard/leads");
  revalidatePath("/dashboard");
  return { status: "success" };
}

export async function deleteLeadAction(formData: FormData): Promise<void> {
  const session = await requireAdminAction();
  const leadId = String(formData.get("leadId") ?? "");
  if (!leadId) return;

  // deleteMany (not delete) so a cross-tenant id guess is a silent no-op instead of
  // throwing. Cascades notes/scoreHistory/activityLogs/notifications per schema onDelete: Cascade.
  await prisma.lead.deleteMany({ where: { id: leadId, companyId: session.user.companyId } });

  revalidatePath("/dashboard/leads");
  redirect("/dashboard/leads");
}
