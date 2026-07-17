import { prisma } from "../lib/prisma";
import { hashPassword } from "../lib/auth/password";
import { DEMO_COMPANY_NAME } from "../lib/products/demo-company";
import { calculateOpportunityScore, deriveConfidenceScore, deriveProductRecommendation, buildMarketAnalysis } from "../lib/products/scoring";
import { ActivityType, SubscriptionPlanCode } from "../generated/prisma/client";

const DEMO_ADMIN_EMAIL = "demo@aiproducthunter.com";
const DEMO_ADMIN_PASSWORD = process.env.DEMO_PASSWORD ?? "DemoPass123!";

// Starter/Professional prices match the values already live on the public pricing page;
// yearlyPrice defaults to ~2 months free. All editable afterward from Super Admin >
// Subscriptions > Plans.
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

// A handful of sample products for the seeded demo workspace, spanning strong/worth-testing/
// risky outcomes so the dashboard shows a realistic mix instead of all-green data.
const DEMO_PRODUCT_SEEDS: Array<{
  name: string;
  category: string;
  supplierCost: number;
  sellingPrice: number;
  competitionLevel: "LOW" | "MEDIUM" | "HIGH";
  estimatedDemand: "LOW" | "MEDIUM" | "HIGH";
}> = [
  { name: "Resistance Bands Set", category: "SportsOutdoors", supplierCost: 3.5, sellingPrice: 22.99, competitionLevel: "LOW", estimatedDemand: "HIGH" },
  { name: "Bluetooth Smartwatch", category: "Electronics", supplierCost: 15, sellingPrice: 49.99, competitionLevel: "MEDIUM", estimatedDemand: "HIGH" },
  { name: "Screen Protector 3-Pack", category: "Electronics", supplierCost: 0.8, sellingPrice: 4.99, competitionLevel: "HIGH", estimatedDemand: "MEDIUM" },
  { name: "Ceramic Plant Pot Set", category: "HomeGarden", supplierCost: 6, sellingPrice: 28.99, competitionLevel: "MEDIUM", estimatedDemand: "MEDIUM" },
  { name: "Pet Grooming Glove", category: "PetSupplies", supplierCost: 2, sellingPrice: 12.99, competitionLevel: "HIGH", estimatedDemand: "HIGH" },
];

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

    const existingProducts = await prisma.product.count({ where: { companyId: company.id } });
    if (existingProducts === 0) {
      for (const seed of DEMO_PRODUCT_SEEDS) {
        const { score, signals } = calculateOpportunityScore(seed);
        const productRecommendation = deriveProductRecommendation(score);
        const confidenceScore = deriveConfidenceScore(seed, signals);
        const marketAnalysis = buildMarketAnalysis(seed.category, score, signals, confidenceScore);
        const marginPct = signals.marginPct !== null ? Math.round(signals.marginPct * 10000) / 100 : null;

        const product = await prisma.product.create({
          data: {
            companyId: company.id,
            name: seed.name,
            category: seed.category,
            supplierCost: seed.supplierCost,
            sellingPrice: seed.sellingPrice,
            competitionLevel: seed.competitionLevel,
            estimatedDemand: seed.estimatedDemand,
            marginPct,
            opportunityScore: score,
            marketAnalysis,
            productRecommendation,
            confidenceScore,
            createdById: admin.id,
          },
        });

        await prisma.productAnalysis.create({
          data: { productId: product.id, score, reason: marketAnalysis },
        });

        for (const hit of signals.hits) {
          await prisma.marketSignal.create({
            data: { productId: product.id, category: hit.category, weight: hit.weight, detail: hit.detail },
          });
        }

        await prisma.activityLog.create({
          data: {
            companyId: company.id,
            productId: product.id,
            userId: admin.id,
            type: ActivityType.PRODUCT_CREATED,
            message: `Product "${product.name}" was analyzed (score ${score}).`,
          },
        });
      }
      console.log(`Seeded ${DEMO_PRODUCT_SEEDS.length} demo products.`);
    }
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
