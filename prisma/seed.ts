import { prisma } from "../lib/prisma";
import { hashPassword } from "../lib/auth/password";
import { DEMO_COMPANY_NAME } from "../lib/leads/demo-company";
import { ActivityType } from "../generated/prisma/client";

const DEMO_ADMIN_EMAIL = "demo@aisalesassistant.com";
const DEMO_ADMIN_PASSWORD = process.env.DEMO_PASSWORD ?? "DemoPass123!";

async function main() {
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
