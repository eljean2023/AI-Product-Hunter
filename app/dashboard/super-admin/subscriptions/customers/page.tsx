import { prisma } from "../../../../../lib/prisma";
import { SubscriptionStatus } from "../../../../../generated/prisma/client";
import { getDefaultTrialDays } from "../../../../../lib/subscriptions/trial";
import { CustomersTable, type CustomerRow } from "./_components/customers-table";
import { TrialSettingsCard } from "./_components/trial-settings-card";

export default async function SubscriptionCustomersPage() {
  const [companies, defaultTrialDays, paidCompanyIdRows] = await Promise.all([
    prisma.company.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        // Earliest-created user of any role — new signups start as DEMO and only
        // become ADMIN after their first paid checkout, so filtering by role here
        // hid the owner (and email) for every trial/test company.
        users: {
          orderBy: { createdAt: "asc" },
          take: 1,
        },
      },
    }),
    getDefaultTrialDays(),
    // Companies with any recorded payment — used below so End Trial / Reset Trial can be
    // disabled for a customer who has ever paid, even after they've since canceled and
    // stripeSubscriptionId was cleared.
    prisma.subscriptionPayment.findMany({ select: { companyId: true }, distinct: ["companyId"] }),
  ]);
  const paidCompanyIds = new Set(paidCompanyIdRows.map((row) => row.companyId));

  const rows: CustomerRow[] = companies.map((company) => {
    const owner = company.users[0] ?? null;
    const hasActiveSubscription =
      company.subscriptionStatus === SubscriptionStatus.ACTIVE ||
      company.subscriptionStatus === SubscriptionStatus.PAST_DUE ||
      Boolean(company.stripeSubscriptionId);
    const hasBillingHistory = hasActiveSubscription || paidCompanyIds.has(company.id);

    return {
      id: company.id,
      name: company.name,
      email: owner?.email ?? null,
      planCode: company.subscriptionPlanCode,
      status: company.subscriptionStatus,
      currentPeriodEnd: company.currentPeriodEnd ? company.currentPeriodEnd.toISOString() : null,
      lastPaymentAt: company.lastPaymentAt ? company.lastPaymentAt.toISOString() : null,
      stripeSubscriptionId: company.stripeSubscriptionId,
      trialEndsAt: company.trialEndsAt ? company.trialEndsAt.toISOString() : null,
      isIncomplete: !owner,
      canDelete: !hasActiveSubscription,
      // Safeguard: disables End Trial / Reset Trial in the UI for any customer with an
      // active subscription or payment history (see hasBillingHistory in ../actions.ts).
      canRunTrialActions: !hasBillingHistory,
    };
  });

  return (
    <div className="space-y-6">
      <TrialSettingsCard defaultTrialDays={defaultTrialDays} />
      <CustomersTable rows={rows} />
    </div>
  );
}
