"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdminAction, requireSession } from "../../../../lib/auth/session";
import { prisma } from "../../../../lib/prisma";
import { addProductNoteSchema, updateEvaluationSchema } from "../../../../lib/products/product.schemas";
import { emitTenantNotification } from "../../../../lib/tenant-notifications/emit";
import { ActivityType, EvaluationStatus } from "../../../../generated/prisma/client";
import type { AddProductNoteState } from "./product-note-state";
import type { UpdateEvaluationState } from "./evaluation-state";

export async function addProductNoteAction(
  productId: string,
  _prevState: AddProductNoteState,
  formData: FormData,
): Promise<AddProductNoteState> {
  const session = await requireSession();

  const product = await prisma.product.findFirst({ where: { id: productId, companyId: session.user.companyId } });
  if (!product) {
    return { status: "error", errorMessage: "Product not found." };
  }

  // A plain Member can only act on products they analyzed themselves — ADMIN/SUPER_ADMIN/DEMO
  // (acting as company owner) can note any company product.
  const isAdmin = session.user.role === "ADMIN" || session.user.role === "SUPER_ADMIN" || session.user.role === "DEMO";
  if (!isAdmin && product.createdById !== session.user.id) {
    return { status: "error", errorMessage: "Product not found." };
  }

  const parsed = addProductNoteSchema.safeParse({ body: formData.get("body") });
  if (!parsed.success) {
    return { status: "error", errorMessage: parsed.error.issues[0]?.message ?? "Invalid note." };
  }

  await prisma.$transaction([
    prisma.productNote.create({
      data: { productId, authorId: session.user.id, body: parsed.data.body },
    }),
    prisma.activityLog.create({
      data: {
        companyId: session.user.companyId,
        productId,
        userId: session.user.id,
        type: ActivityType.NOTE_ADDED,
        message: `${session.user.name} added a note.`,
      },
    }),
  ]);

  revalidatePath(`/dashboard/products/${productId}`);
  return { status: "success" };
}

export async function updateEvaluationAction(
  productId: string,
  _prevState: UpdateEvaluationState,
  formData: FormData,
): Promise<UpdateEvaluationState> {
  const session = await requireSession();

  const product = await prisma.product.findFirst({ where: { id: productId, companyId: session.user.companyId } });
  if (!product) {
    return { status: "error", errorMessage: "Product not found." };
  }

  const isAdmin = session.user.role === "ADMIN" || session.user.role === "SUPER_ADMIN" || session.user.role === "DEMO";
  if (!isAdmin && product.createdById !== session.user.id) {
    return { status: "error", errorMessage: "Product not found." };
  }

  const parsed = updateEvaluationSchema.safeParse({
    evaluationStatus: formData.get("evaluationStatus"),
    nextStep: formData.get("nextStep"),
    reviewAt: formData.get("reviewAt"),
  });
  if (!parsed.success) {
    return { status: "error", errorMessage: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  const { evaluationStatus, nextStep, reviewAt } = parsed.data;
  const nextReviewAt = reviewAt ? new Date(reviewAt) : null;
  const statusChanged = evaluationStatus !== product.evaluationStatus;

  const activityEntries: { type: ActivityType; message: string }[] = [];
  if (statusChanged) {
    const statusChangeType =
      evaluationStatus === "VALIDATED"
        ? ActivityType.PRODUCT_VALIDATED
        : evaluationStatus === "REJECTED"
          ? ActivityType.PRODUCT_REJECTED
          : ActivityType.PRODUCT_STATUS_CHANGED;
    activityEntries.push({
      type: statusChangeType,
      message: `${session.user.name} changed status to ${evaluationStatus}.`,
    });
  }

  await prisma.$transaction([
    prisma.product.update({
      where: { id: productId },
      data: {
        evaluationStatus: evaluationStatus as EvaluationStatus,
        nextStep: nextStep ?? null,
        reviewAt: nextReviewAt,
      },
    }),
    ...activityEntries.map((entry) =>
      prisma.activityLog.create({
        data: {
          companyId: session.user.companyId,
          productId,
          userId: session.user.id,
          type: entry.type,
          message: entry.message,
        },
      }),
    ),
  ]);

  if (statusChanged) {
    await emitTenantNotification({
      type: "PRODUCT_STATUS_CHANGED",
      companyId: session.user.companyId,
      productId,
      metadata: { productName: product.name, newStatus: evaluationStatus, changedBy: session.user.name },
    });
  }

  revalidatePath(`/dashboard/products/${productId}`);
  revalidatePath("/dashboard/products");
  revalidatePath("/dashboard");
  return { status: "success" };
}

export async function deleteProductAction(formData: FormData): Promise<void> {
  const session = await requireAdminAction();
  const productId = String(formData.get("productId") ?? "");
  if (!productId) return;

  // deleteMany (not delete) so a cross-tenant id guess is a silent no-op instead of
  // throwing. Cascades notes/analyses/marketSignals/activityLogs/notifications per schema onDelete: Cascade.
  await prisma.product.deleteMany({ where: { id: productId, companyId: session.user.companyId } });

  revalidatePath("/dashboard/products");
  redirect("/dashboard/products");
}
