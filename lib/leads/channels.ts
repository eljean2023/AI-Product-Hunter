import { randomBytes } from "crypto";
import { prisma } from "../prisma";
import { LeadChannelType, type LeadChannel } from "../../generated/prisma/client";

const TOKEN_BYTES = 20;

function generateChannelToken(): string {
  return randomBytes(TOKEN_BYTES).toString("hex");
}

// Lazily provisions the two public lead-intake channels a company can use (embeddable website
// form, generic webhook) the first time Settings is loaded, instead of requiring an explicit
// "create" step. Idempotent: safe to call on every page load.
export async function getOrCreateLeadChannels(
  companyId: string,
): Promise<{ embedForm: LeadChannel; webhook: LeadChannel }> {
  const [embedForm, webhook] = await Promise.all([
    prisma.leadChannel.upsert({
      where: { companyId_type: { companyId, type: LeadChannelType.EMBED_FORM } },
      update: {},
      create: { companyId, type: LeadChannelType.EMBED_FORM, token: generateChannelToken() },
    }),
    prisma.leadChannel.upsert({
      where: { companyId_type: { companyId, type: LeadChannelType.WEBHOOK } },
      update: {},
      create: { companyId, type: LeadChannelType.WEBHOOK, token: generateChannelToken() },
    }),
  ]);

  return { embedForm, webhook };
}

export async function regenerateLeadChannelToken(companyId: string, type: LeadChannelType): Promise<LeadChannel> {
  return prisma.leadChannel.update({
    where: { companyId_type: { companyId, type } },
    data: { token: generateChannelToken() },
  });
}
