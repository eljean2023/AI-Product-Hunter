"use server";

import { revalidatePath } from "next/cache";
import { requireSession, requireAdminAction } from "../../../lib/auth/session";
import { prisma } from "../../../lib/prisma";
import { getCompanyFeatureFlags } from "../../../lib/subscriptions/features";
import { isTrialActive } from "../../../lib/subscriptions/trial";
import { getProductUsage } from "../../../lib/products/queries";
import { createProductRecord, notifyProductCreated } from "../../../lib/products/create-product";
import { analyzeProductSchema } from "../../../lib/products/product.schemas";
import type { Product } from "../../../generated/prisma/client";
import type { AddProductState } from "./add-product-state";

async function assertProductAnalysisAllowed(companyId: string): Promise<string | null> {
  const flags = await getCompanyFeatureFlags(companyId);
  if (!flags.productDiscovery) {
    return "Your trial has ended. Upgrade to keep analyzing products.";
  }
  return null;
}

export async function analyzeProductAction(_prevState: AddProductState, formData: FormData): Promise<AddProductState> {
  const session = await requireSession();
  const companyId = session.user.companyId;

  const lockError = await assertProductAnalysisAllowed(companyId);
  if (lockError) {
    return { status: "error", errorMessage: lockError };
  }

  const parsed = analyzeProductSchema.safeParse({
    name: formData.get("name"),
    category: formData.get("category"),
    supplierCost: formData.get("supplierCost"),
    sellingPrice: formData.get("sellingPrice"),
    competitionLevel: formData.get("competitionLevel") || undefined,
    estimatedDemand: formData.get("estimatedDemand") || undefined,
  });

  if (!parsed.success) {
    return { status: "error", errorMessage: parsed.error.issues[0]?.message ?? "Invalid product." };
  }

  const data = parsed.data;

  const company = await prisma.company.findUnique({
    where: { id: companyId },
    select: { subscriptionPlanCode: true, subscriptionStatus: true, trialEndsAt: true },
  });
  const usage = await getProductUsage(companyId, company?.subscriptionPlanCode ?? "FREE", company ? isTrialActive(company) : false);
  if (usage.isAtLimit) {
    return {
      status: "error",
      errorMessage: `You have reached your plan limit (${usage.limit} products). Upgrade for unlimited products.`,
    };
  }

  let product: Product;
  try {
    product = await prisma.$transaction((tx) =>
      createProductRecord(tx, {
        companyId,
        name: data.name,
        category: data.category,
        supplierCost: data.supplierCost,
        sellingPrice: data.sellingPrice,
        competitionLevel: data.competitionLevel,
        estimatedDemand: data.estimatedDemand,
        createdById: session.user.id,
        purgeDemoProducts: true,
      }),
    );
  } catch (err) {
    console.error("[products] Failed to analyze product:", err);
    return { status: "error", errorMessage: "Failed to analyze this product. Please try again." };
  }

  await notifyProductCreated(product);

  revalidatePath("/dashboard/products");
  return { status: "success", productId: product.id };
}

// Row-level delete from the products list — same admin gate and tenant-scoped deleteMany as
// deleteProductAction (app/dashboard/products/[id]/actions.ts), but no redirect: the caller is
// already on /dashboard/products and revalidatePath alone refreshes the table in place.
export async function deleteProductFromListAction(formData: FormData): Promise<void> {
  const session = await requireAdminAction();
  const productId = String(formData.get("productId") ?? "");
  if (!productId) return;

  await prisma.product.deleteMany({ where: { id: productId, companyId: session.user.companyId } });

  revalidatePath("/dashboard/products");
}
