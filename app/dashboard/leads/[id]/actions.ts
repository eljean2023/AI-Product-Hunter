"use server";

import { revalidatePath } from "next/cache";
import { requireSession } from "../../../../lib/auth/session";
import { prisma } from "../../../../lib/prisma";
import { addLeadNoteSchema } from "../../../../lib/leads/lead.schemas";
import { ActivityType } from "../../../../generated/prisma/client";

export interface AddLeadNoteState {
  status: "idle" | "error" | "success";
  errorMessage?: string;
}

export const INITIAL_ADD_NOTE_STATE: AddLeadNoteState = { status: "idle" };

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
