"use server";

import { revalidatePath } from "next/cache";
import { requireAdminAction, requireSuperAdmin } from "../../../lib/auth/session";
import { prisma } from "../../../lib/prisma";
import { isTrialActive } from "../../../lib/subscriptions/trial";
import { getEmailDailyLimitForPlan, TRIAL_EMAIL_DAILY_LIMIT } from "../../../lib/subscriptions/email-limits";
import { getEmailUsageToday, sendBulkEmail } from "../../../lib/marketing/send-bulk-email";
import { wrapEmailBody, escapeHtml } from "../../../lib/email/signature";
import { bulkEmailSchema, parseRecipients, type EmailSenderLanguage } from "../../../lib/marketing/email-sender.schemas";
import { generateEmailWithAI } from "../../../lib/marketing/ai-email-generator";
import { createTemplateSchema, updateTemplateSchema, saveAsTemplateSchema } from "../../../lib/marketing/template.schemas";
import { templateOwnershipWhere } from "../../../lib/marketing/templates";
import { TemplateScope } from "../../../generated/prisma/client";
import type { SendBulkEmailState, GenerateEmailDraftErrorCode } from "./email-sender-state";
import type { TemplateFormState } from "./template-state";

export async function sendBulkEmailAction(_prevState: SendBulkEmailState, formData: FormData): Promise<SendBulkEmailState> {
  // Sending a campaign is Super Admin-only (Compose tab is hidden from Admins in the UI) —
  // enforced again here so the restriction holds even if this action is invoked directly.
  const session = await requireSuperAdmin();
  const companyId = session.user.companyId;

  const parsed = bulkEmailSchema.safeParse({
    subject: formData.get("subject"),
    language: formData.get("language"),
    message: formData.get("message"),
  });
  if (!parsed.success) {
    return { status: "error", errorCode: "VALIDATION_ERROR" };
  }

  const { valid: recipients } = parseRecipients(String(formData.get("recipients") ?? ""));
  if (recipients.length === 0) {
    return { status: "error", errorCode: "NO_VALID_RECIPIENTS" };
  }

  const company = await prisma.company.findUnique({
    where: { id: companyId },
    select: { subscriptionPlanCode: true, subscriptionStatus: true, trialEndsAt: true },
  });
  const trialActive = company ? isTrialActive(company) : false;
  const limit = trialActive ? TRIAL_EMAIL_DAILY_LIMIT : getEmailDailyLimitForPlan(company?.subscriptionPlanCode ?? "FREE");
  const usage = await getEmailUsageToday(companyId, limit);

  if (usage.limit !== null && usage.count + recipients.length > usage.limit) {
    return { status: "error", errorCode: "DAILY_LIMIT_REACHED" };
  }

  // Optional — only trusted once verified to belong to this viewer (SUPER_ADMIN -> a PLATFORM
  // template, everyone else -> one of their own company's templates), so a tampered hidden field
  // can never link a send to, or bump the usage counters of, another tenant's template.
  const rawTemplateId = String(formData.get("templateId") ?? "").trim();
  let templateId: string | undefined;
  if (rawTemplateId) {
    const owned = await prisma.emailTemplate.findFirst({
      where: templateOwnershipWhere({ role: session.user.role, companyId }, rawTemplateId),
      select: { id: true },
    });
    templateId = owned?.id;
  }

  const { subject, message } = parsed.data;
  // message is the admin's own free-text textarea input — escape first so any literal
  // "<"/">"/"&" the admin typed is displayed as-is instead of parsed as markup, then apply
  // the line-break transform (escaping leaves literal "\n" untouched, so order is safe).
  const html = wrapEmailBody(`<p>${escapeHtml(message).replace(/\n/g, "<br />")}</p>`);

  let result: { sent: number; failed: number };
  try {
    result = await sendBulkEmail({ companyId, userId: session.user.id, subject, recipients, html, templateId });
  } catch (err) {
    console.error("[marketing] Bulk email send failed:", err);
    return { status: "error", errorCode: "SEND_FAILED" };
  }

  if (templateId) {
    await prisma.emailTemplate.update({
      where: { id: templateId },
      data: {
        timesUsed: { increment: 1 },
        emailsSent: { increment: result.sent },
        emailsFailed: { increment: result.failed },
        lastUsedAt: new Date(),
      },
    });
  }

  revalidatePath("/dashboard/marketing");

  if (result.sent === 0) {
    return { status: "error", errorCode: "SEND_FAILED" };
  }

  return { status: "success", sent: result.sent, failed: result.failed };
}

export type GenerateEmailDraftResult =
  | { ok: true; message: string }
  | { ok: false; errorCode: GenerateEmailDraftErrorCode };

// Wires the "Generate with AI" button to the placeholder service in
// lib/marketing/ai-email-generator.ts. The placeholder always throws today — this action just
// keeps the request/response plumbing (auth check, error translation) in place so swapping in
// a real model call later doesn't touch the client component at all.
export async function generateEmailDraftAction(subject: string, language: EmailSenderLanguage): Promise<GenerateEmailDraftResult> {
  await requireSuperAdmin();
  try {
    const draft = await generateEmailWithAI({ subject, language });
    return { ok: true, message: draft };
  } catch (err) {
    console.error("[marketing] AI email generation failed:", err);
    return { ok: false, errorCode: "AI_GENERATION_UNAVAILABLE" };
  }
}

// SUPER_ADMIN's new templates join the shared PLATFORM set (become new built-ins for every
// company's next auto-copy); everyone else's join their own company's COMPANY set only.
export async function createTemplateAction(_prevState: TemplateFormState, formData: FormData): Promise<TemplateFormState> {
  const session = await requireSuperAdmin();

  const parsed = createTemplateSchema.safeParse({
    name: formData.get("name"),
    subject: formData.get("subject"),
    message: formData.get("message"),
    language: formData.get("language"),
    category: formData.get("category"),
  });
  if (!parsed.success) {
    return { status: "error", errorCode: "VALIDATION_ERROR" };
  }

  const isSuperAdmin = session.user.role === "SUPER_ADMIN";
  const template = await prisma.emailTemplate.create({
    data: {
      ...parsed.data,
      scope: isSuperAdmin ? TemplateScope.PLATFORM : TemplateScope.COMPANY,
      companyId: isSuperAdmin ? null : session.user.companyId,
      createdById: session.user.id,
      updatedById: session.user.id,
    },
  });

  revalidatePath("/dashboard/marketing");
  return { status: "success", templateId: template.id };
}

export async function updateTemplateAction(_prevState: TemplateFormState, formData: FormData): Promise<TemplateFormState> {
  const session = await requireSuperAdmin();

  const parsed = updateTemplateSchema.safeParse({
    id: formData.get("id"),
    name: formData.get("name"),
    subject: formData.get("subject"),
    message: formData.get("message"),
    language: formData.get("language"),
    category: formData.get("category"),
  });
  if (!parsed.success) {
    return { status: "error", errorCode: "VALIDATION_ERROR" };
  }

  const { id, ...fields } = parsed.data;
  const result = await prisma.emailTemplate.updateMany({
    where: templateOwnershipWhere({ role: session.user.role, companyId: session.user.companyId }, id),
    data: { ...fields, updatedById: session.user.id },
  });
  if (result.count === 0) {
    return { status: "error", errorCode: "TEMPLATE_NOT_FOUND" };
  }

  revalidatePath("/dashboard/marketing");
  return { status: "success", templateId: id };
}

export async function deleteTemplateAction(formData: FormData): Promise<void> {
  const session = await requireSuperAdmin();
  const templateId = String(formData.get("templateId") ?? "");
  if (!templateId) return;

  await prisma.emailTemplate.deleteMany({
    where: templateOwnershipWhere({ role: session.user.role, companyId: session.user.companyId }, templateId),
  });
  revalidatePath("/dashboard/marketing");
}

// EmailLog.companyId is always set (unlike EmailTemplate's PLATFORM/COMPANY split), so a plain
// companyId-scoped deleteMany is enough to stop a cross-tenant id from ever being deletable.
export async function deleteEmailLogAction(formData: FormData): Promise<void> {
  const session = await requireAdminAction();
  const logId = String(formData.get("logId") ?? "");
  if (!logId) return;

  await prisma.emailLog.deleteMany({
    where: { id: logId, companyId: session.user.companyId },
  });
  revalidatePath("/dashboard/marketing");
}

export async function duplicateTemplateAction(formData: FormData): Promise<void> {
  const session = await requireSuperAdmin();
  const templateId = String(formData.get("templateId") ?? "");
  if (!templateId) return;

  const source = await prisma.emailTemplate.findFirst({
    where: templateOwnershipWhere({ role: session.user.role, companyId: session.user.companyId }, templateId),
  });
  if (!source) return;

  await prisma.emailTemplate.create({
    data: {
      scope: source.scope,
      companyId: source.companyId,
      name: `${source.name} (Copy)`,
      subject: source.subject,
      message: source.message,
      language: source.language,
      category: source.category,
      createdById: session.user.id,
      updatedById: session.user.id,
    },
  });
  revalidatePath("/dashboard/marketing");
}

export async function toggleFavoriteTemplateAction(formData: FormData): Promise<void> {
  const session = await requireSuperAdmin();
  const templateId = String(formData.get("templateId") ?? "");
  const nextFavorite = formData.get("nextFavorite") === "true";
  if (!templateId) return;

  await prisma.emailTemplate.updateMany({
    where: templateOwnershipWhere({ role: session.user.role, companyId: session.user.companyId }, templateId),
    data: { isFavorite: nextFavorite },
  });
  revalidatePath("/dashboard/marketing");
}

export async function saveCurrentAsTemplateAction(_prevState: TemplateFormState, formData: FormData): Promise<TemplateFormState> {
  const session = await requireSuperAdmin();

  const parsed = saveAsTemplateSchema.safeParse({
    name: formData.get("name"),
    category: formData.get("category"),
    language: formData.get("language"),
    subject: formData.get("subject"),
    message: formData.get("message"),
  });
  if (!parsed.success) {
    return { status: "error", errorCode: "VALIDATION_ERROR" };
  }

  const isSuperAdmin = session.user.role === "SUPER_ADMIN";
  const template = await prisma.emailTemplate.create({
    data: {
      ...parsed.data,
      scope: isSuperAdmin ? TemplateScope.PLATFORM : TemplateScope.COMPANY,
      companyId: isSuperAdmin ? null : session.user.companyId,
      createdById: session.user.id,
      updatedById: session.user.id,
    },
  });

  revalidatePath("/dashboard/marketing");
  return { status: "success", templateId: template.id };
}
