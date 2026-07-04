import { prisma } from "../lib/prisma";
import { hashPassword } from "../lib/auth/password";
import { DEMO_COMPANY_NAME } from "../lib/leads/demo-company";
import { ActivityType, SubscriptionPlanCode } from "../generated/prisma/client";

const DEMO_ADMIN_EMAIL = "demo@aisalesassistant.com";
const DEMO_ADMIN_PASSWORD = process.env.DEMO_PASSWORD ?? "DemoPass123!";

// Starter/Professional prices match the values already live on the public pricing page
// (previously hardcoded into paypal.me links); yearlyPrice defaults to ~2 months free.
// All editable afterward from Super Admin > Subscriptions > Plans.
const DEFAULT_PLANS = [
  {
    code: SubscriptionPlanCode.FREE,
    name: "Free",
    monthlyPrice: 0,
    yearlyPrice: null,
    maxUsers: 1,
    smsEnabled: false,
    whatsappEnabled: false,
    apiEnabled: false,
  },
  {
    code: SubscriptionPlanCode.STARTER,
    name: "Starter",
    monthlyPrice: 99,
    yearlyPrice: 990,
    maxUsers: 5,
    smsEnabled: false,
    whatsappEnabled: false,
    apiEnabled: false,
  },
  {
    code: SubscriptionPlanCode.PROFESSIONAL,
    name: "Professional",
    monthlyPrice: 299,
    yearlyPrice: 2990,
    maxUsers: null,
    smsEnabled: true,
    whatsappEnabled: true,
    apiEnabled: true,
  },
] as const;

async function main() {
  for (const plan of DEFAULT_PLANS) {
    await prisma.subscriptionPlan.upsert({
      where: { code: plan.code },
      update: {},
      create: plan,
    });
  }
  console.log(`Seeded ${DEFAULT_PLANS.length} subscription plans.`);

  const company =
    (await prisma.company.findFirst({ where: { name: DEMO_COMPANY_NAME } })) ??
    (await prisma.company.create({ data: { name: DEMO_COMPANY_NAME, industry: "SaaS" } }));

  const existingAdmin = await prisma.user.findUnique({ where: { email: DEMO_ADMIN_EMAIL } });
  if (!existingAdmin) {
    const passwordHash = await hashPassword(DEMO_ADMIN_PASSWORD);
    const admin = await prisma.user.create({
      data: {
        name: "Demo Admin",
        email: DEMO_ADMIN_EMAIL,
        passwordHash,
        role: "ADMIN",
        companyId: company.id,
      },
    });
    await prisma.activityLog.create({
      data: {
        companyId: company.id,
        userId: admin.id,
        type: ActivityType.USER_REGISTERED,
        message: `${admin.name} created the ${company.name} workspace.`,
      },
    });
    console.log(`Seeded demo login: ${DEMO_ADMIN_EMAIL} / ${DEMO_ADMIN_PASSWORD}`);
  } else {
    console.log(`Demo admin already exists: ${DEMO_ADMIN_EMAIL}`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
