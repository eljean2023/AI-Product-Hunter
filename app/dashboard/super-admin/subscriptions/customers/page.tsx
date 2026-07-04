import { prisma } from "../../../../../lib/prisma";
import { UserRole } from "../../../../../generated/prisma/client";
import { CustomersTable, type CustomerRow } from "./_components/customers-table";

export default async function SubscriptionCustomersPage() {
  const companies = await prisma.company.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      users: {
        where: { role: { in: [UserRole.ADMIN, UserRole.SUPER_ADMIN] } },
        orderBy: { createdAt: "asc" },
        take: 1,
      },
    },
  });

  const rows: CustomerRow[] = companies.map((company) => ({
    id: company.id,
    name: company.name,
    email: company.users[0]?.email ?? "—",
    planCode: company.subscriptionPlanCode,
    status: company.subscriptionStatus,
    currentPeriodEnd: company.currentPeriodEnd ? company.currentPeriodEnd.toISOString() : null,
    lastPaymentAt: company.lastPaymentAt ? company.lastPaymentAt.toISOString() : null,
    paypalSubscriptionId: company.paypalSubscriptionId,
  }));

  return <CustomersTable rows={rows} />;
}
