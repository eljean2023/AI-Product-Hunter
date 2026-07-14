"use server";

import { revalidatePath } from "next/cache";
import { requireAdminAction } from "../../../lib/auth/session";
import { getCompanyFeatureFlags } from "../../../lib/subscriptions/features";
import { regenerateLeadChannelToken } from "../../../lib/leads/channels";
import { LeadChannelType } from "../../../generated/prisma/client";

export async function regenerateLeadChannelTokenAction(formData: FormData): Promise<void> {
  const session = await requireAdminAction();
  const type = String(formData.get("type") ?? "");
  if (type !== LeadChannelType.EMBED_FORM && type !== LeadChannelType.WEBHOOK) return;

  const flags = await getCompanyFeatureFlags(session.user.companyId);
  if (!flags.leadManagement) return;

  await regenerateLeadChannelToken(session.user.companyId, type);
  revalidatePath("/dashboard/settings");
}
