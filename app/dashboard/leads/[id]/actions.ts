"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, requireSession } from "../../../../lib/auth/session";
import { prisma } from "../../../../lib/prisma";
import { addLeadNoteSchema } from "../../../../lib/leads/lead.schemas";
import { emitTenantNotification } from "../../../../lib/tenant-notifications/emit";
import { ActivityType, LeadStatus } from "../../../../generated/prisma/client";
import type { AddLeadNoteState } from "./lead-note-state";
import type { UpdateLeadStatusState } from "./lead-status-state";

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
  const session = await requireAdmin();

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

export async function deleteLeadAction(formData: FormData): Promise<void> {
  const session = await requireAdmin();
  const leadId = String(formData.get("leadId") ?? "");
  if (!leadId) return;

  // deleteMany (not delete) so a cross-tenant id guess is a silent no-op instead of
  // throwing. Cascades notes/scoreHistory/activityLogs/notifications per schema onDelete: Cascade.
  await prisma.lead.deleteMany({ where: { id: leadId, companyId: session.user.companyId } });

  revalidatePath("/dashboard/leads");
  redirect("/dashboard/leads");
}
