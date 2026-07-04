import { Prisma, UserRole } from "../../generated/prisma/client";

export interface ResolvedCustomer {
  userId: string;
  companyId: string;
  role: UserRole;
  selectedPlan: string | null;
}

interface ParsedCustomId {
  userId: string;
  companyId: string;
  selectedPlan: string;
  email: string;
}

// Reverse of lib/paypal/subscriptions.ts#buildCustomId — pipe-delimited to stay under
// PayPal's 127-character custom_id limit.
function parseCustomId(value: string | null | undefined): ParsedCustomId | null {
  if (!value) return null;
  const parts = value.split("|");
  if (parts.length !== 4) return null;
  const [userId, companyId, selectedPlan, email] = parts;
  if (!userId || !companyId || !selectedPlan || !email) return null;
  return { userId, companyId, selectedPlan, email };
}

// Resolution order per spec: custom_id/reference_id (userId/companyId/selectedPlan/email)
// take priority; payer email is only a last-resort fallback. Never fabricates a
// Company/User from a bare email — returns null so the caller can log and abort instead.
export async function resolveCustomerFromSubscriptionEvent(
  tx: Prisma.TransactionClient,
  params: { customId?: string | null; referenceId?: string | null; payerEmail?: string | null },
): Promise<ResolvedCustomer | null> {
  const parsed = parseCustomId(params.customId) ?? parseCustomId(params.referenceId);

  if (parsed) {
    const byId = await tx.user.findUnique({ where: { id: parsed.userId } });
    if (byId) {
      return { userId: byId.id, companyId: byId.companyId, role: byId.role, selectedPlan: parsed.selectedPlan };
    }

    const company = await tx.company.findUnique({ where: { id: parsed.companyId } });
    if (company) {
      const admin = await tx.user.findFirst({
        where: { companyId: company.id, role: { in: [UserRole.ADMIN, UserRole.SUPER_ADMIN] } },
        orderBy: { createdAt: "asc" },
      });
      if (admin) {
        return { userId: admin.id, companyId: admin.companyId, role: admin.role, selectedPlan: parsed.selectedPlan };
      }
    }

    const byParsedEmail = await tx.user.findUnique({ where: { email: parsed.email } });
    if (byParsedEmail) {
      return {
        userId: byParsedEmail.id,
        companyId: byParsedEmail.companyId,
        role: byParsedEmail.role,
        selectedPlan: parsed.selectedPlan,
      };
    }
  }

  if (params.payerEmail) {
    const byPayerEmail = await tx.user.findUnique({ where: { email: params.payerEmail } });
    if (byPayerEmail) {
      return {
        userId: byPayerEmail.id,
        companyId: byPayerEmail.companyId,
        role: byPayerEmail.role,
        selectedPlan: parsed?.selectedPlan ?? null,
      };
    }
  }

  return null;
}
