import { ActivityType, Prisma, type Product } from "../../generated/prisma/client";
import { buildMarketAnalysis, calculateOpportunityScore, deriveConfidenceScore, deriveProductRecommendation, STRONG_OPPORTUNITY_THRESHOLD } from "./scoring";
import { notifyHighOpportunityProduct } from "../notifications/send";
import { emitTenantNotification } from "../tenant-notifications/emit";

// Every authenticated creation path should purge a company's onboarding sample products the
// moment its first real search lands, mirroring the old fork's purgeDemoLeadsIfNeeded.
export async function purgeDemoProductsIfNeeded(tx: Prisma.TransactionClient, companyId: string): Promise<void> {
  const demoCount = await tx.product.count({ where: { companyId, isDemo: true } });
  if (demoCount > 0) {
    await tx.product.deleteMany({ where: { companyId, isDemo: true } });
  }
}

export interface CreateProductInput {
  companyId: string;
  name: string;
  category: string;
  supplierCost: number | null;
  sellingPrice: number | null;
  competitionLevel: "LOW" | "MEDIUM" | "HIGH" | null;
  estimatedDemand: "LOW" | "MEDIUM" | "HIGH" | null;
  createdById?: string;
  purgeDemoProducts?: boolean;
}

// Shared create/score/log pipeline behind product creation (the "search a product/category"
// flow). Mirrors the old fork's createLeadRecord so a product looks the same (score, market
// analysis, activity log) no matter which page triggered the search.
export async function createProductRecord(tx: Prisma.TransactionClient, input: CreateProductInput): Promise<Product> {
  if (input.purgeDemoProducts) {
    await purgeDemoProductsIfNeeded(tx, input.companyId);
  }

  const { score, signals } = calculateOpportunityScore({
    category: input.category,
    supplierCost: input.supplierCost,
    sellingPrice: input.sellingPrice,
    competitionLevel: input.competitionLevel,
    estimatedDemand: input.estimatedDemand,
  });
  const productRecommendation = deriveProductRecommendation(score);
  const confidenceScore = deriveConfidenceScore(
    {
      category: input.category,
      supplierCost: input.supplierCost,
      sellingPrice: input.sellingPrice,
      competitionLevel: input.competitionLevel,
      estimatedDemand: input.estimatedDemand,
    },
    signals,
  );
  const marketAnalysis = buildMarketAnalysis(input.category, score, signals, confidenceScore);
  const marginPct = signals.marginPct !== null ? Math.round(signals.marginPct * 10000) / 100 : null;

  const createdProduct = await tx.product.create({
    data: {
      companyId: input.companyId,
      name: input.name,
      category: input.category,
      supplierCost: input.supplierCost,
      sellingPrice: input.sellingPrice,
      competitionLevel: input.competitionLevel,
      estimatedDemand: input.estimatedDemand,
      marginPct,
      opportunityScore: score,
      marketAnalysis,
      productRecommendation,
      confidenceScore,
      createdById: input.createdById ?? null,
    },
  });

  await tx.productAnalysis.create({
    data: { productId: createdProduct.id, score, reason: marketAnalysis },
  });

  for (const hit of signals.hits) {
    await tx.marketSignal.create({
      data: { productId: createdProduct.id, category: hit.category, weight: hit.weight, detail: hit.detail },
    });
  }

  await tx.activityLog.create({
    data: {
      companyId: input.companyId,
      productId: createdProduct.id,
      userId: input.createdById ?? null,
      type: ActivityType.PRODUCT_CREATED,
      message: `Product "${createdProduct.name}" was analyzed (score ${score}).`,
    },
  });

  return createdProduct;
}

// Post-create side effects — tenant "new product" notification and the high-opportunity alert
// fan-out (email/Slack/webhook/push) when the score clears the threshold. Deliberately called
// AFTER the creating transaction has committed (never from inside it), same as the old fork's
// notifyLeadCreated, since these do real network sends that shouldn't hold a DB transaction open.
export async function notifyProductCreated(product: Product): Promise<void> {
  if (!product.companyId) return;

  try {
    await emitTenantNotification({
      type: "PRODUCT_CREATED",
      companyId: product.companyId,
      productId: product.id,
      metadata: { productName: product.name, category: product.category },
    });
  } catch (err) {
    console.error("[products] Product-created notification failed:", err);
  }

  if (product.opportunityScore >= STRONG_OPPORTUNITY_THRESHOLD) {
    try {
      await notifyHighOpportunityProduct({
        id: product.id,
        name: product.name,
        category: product.category,
        opportunityScore: product.opportunityScore,
        companyId: product.companyId,
      });
    } catch (err) {
      console.error("[products] High-opportunity notification failed:", err);
    }
  }
}
