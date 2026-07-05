import { Prisma, UserRole } from "../../generated/prisma/client";

export interface ResolvedCustomer {
  userId: string;
  companyId: string;
  role: UserRole;
  selectedPlan: string | null;
}

interface StripeMetadata {
  userId?: string;
  companyId?: string;
  selectedPlan?: string;
}

// Stripe metadata has none of PayPal's 127-char custom_id limit, so identifiers are passed
// as a real object (see lib/stripe/subscriptions.ts createCheckoutSession) instead of being
// pipe-packed. Resolution order mirrors the old PayPal fallback chain: metadata userId, then
// the target company's earliest admin, then the Stripe Customer id as a last resort. Never
// fabricates a Company/User from a bare id — returns null so the caller can log and abort.
export async function resolveCustomerFromSubscription(
  tx: Prisma.TransactionClient,
  params: { metadata?: StripeMetadata | null; stripeCustomerId?: string | null },
): Promise<ResolvedCustomer | null> {
  const metadata = params.metadata ?? null;

  if (metadata?.userId) {
    const byId = await tx.user.findUnique({ where: { id: metadata.userId } });
    if (byId) {
      return { userId: byId.id, companyId: byId.companyId, role: byId.role, selectedPlan: metadata.selectedPlan ?? null };
    }
  }

  if (metadata?.companyId) {
    const company = await tx.company.findUnique({ where: { id: metadata.companyId } });
    if (company) {
      const admin = await tx.user.findFirst({
        where: { companyId: company.id, role: { in: [UserRole.ADMIN, UserRole.SUPER_ADMIN] } },
        orderBy: { createdAt: "asc" },
      });
      if (admin) {
        return { userId: admin.id, companyId: admin.companyId, role: admin.role, selectedPlan: metadata.selectedPlan ?? null };
      }
    }
  }

  if (params.stripeCustomerId) {
    const company = await tx.company.findFirst({ where: { stripeCustomerId: params.stripeCustomerId } });
    if (company) {
      const admin = await tx.user.findFirst({
        where: { companyId: company.id, role: { in: [UserRole.ADMIN, UserRole.SUPER_ADMIN] } },
        orderBy: { createdAt: "asc" },
      });
      if (admin) {
        return { userId: admin.id, companyId: admin.companyId, role: admin.role, selectedPlan: metadata?.selectedPlan ?? null };
      }
    }
  }

  return null;
}
