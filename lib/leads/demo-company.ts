import { prisma } from "../prisma";

// Public marketing-site lead intake has no authenticated tenant to attach to, but every
// dashboard query filters by companyId — without a fallback tenant, publicly submitted
// leads would be created but never visible anywhere. This fixed company is that fallback,
// and doubles as the account sales can log into to show the live demo populating a real
// dashboard. Kept in sync with the name prisma/seed.ts uses to create the login for it.
export const DEMO_COMPANY_NAME = "AI Sales Assistant Demo";

export async function getOrCreateDemoCompany() {
  const existing = await prisma.company.findFirst({ where: { name: DEMO_COMPANY_NAME } });
  if (existing) return existing;

  return prisma.company.create({
    data: { name: DEMO_COMPANY_NAME, industry: "SaaS" },
  });
}
