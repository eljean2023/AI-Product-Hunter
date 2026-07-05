import { prisma } from "../../../../../lib/prisma";
import { UserRole } from "../../../../../generated/prisma/client";
import { getDefaultTrialDays } from "../../../../../lib/subscriptions/trial";
import { CustomersTable, type CustomerRow } from "./_components/customers-table";
import { TrialSettingsCard } from "./_components/trial-settings-card";

export default async function SubscriptionCustomersPage() {
  const [companies, defaultTrialDays] = await Promise.all([
    prisma.company.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        users: {
          where: { role: { in: [UserRole.ADMIN, UserRole.SUPER_ADMIN] } },
          orderBy: { createdAt: "asc" },
          take: 1,
        },
      },
    }),
    getDefaultTrialDays(),
  ]);

  const rows: CustomerRow[] = companies.map((company) => ({
    id: company.id,
    name: company.name,
    email: company.users[0]?.email ?? "—",
    planCode: company.subscriptionPlanCode,
    status: company.subscriptionStatus,
    currentPeriodEnd: company.currentPeriodEnd ? company.currentPeriodEnd.toISOString() : null,
    lastPaymentAt: company.lastPaymentAt ? company.lastPaymentAt.toISOString() : null,
    stripeSubscriptionId: company.stripeSubscriptionId,
    trialEndsAt: company.trialEndsAt ? company.trialEndsAt.toISOString() : null,
  }));

  return (
    <div className="space-y-6">
      <TrialSettingsCard defaultTrialDays={defaultTrialDays} />
      <CustomersTable rows={rows} />
    </div>
  );
}
