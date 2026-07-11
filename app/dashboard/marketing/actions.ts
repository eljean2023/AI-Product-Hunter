"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "../../../lib/auth/session";
import { prisma } from "../../../lib/prisma";
import { isTrialActive } from "../../../lib/subscriptions/trial";
import { getEmailDailyLimitForPlan, TRIAL_EMAIL_DAILY_LIMIT } from "../../../lib/subscriptions/email-limits";
import { getEmailUsageToday, sendBulkEmail } from "../../../lib/marketing/send-bulk-email";
import { wrapEmailBody } from "../../../lib/email/signature";
import { bulkEmailSchema, parseRecipients, type EmailSenderLanguage } from "../../../lib/marketing/email-sender.schemas";
import { generateEmailWithAI } from "../../../lib/marketing/ai-email-generator";
import { createTemplateSchema, updateTemplateSchema, saveAsTemplateSchema } from "../../../lib/marketing/template.schemas";
import { templateOwnershipWhere } from "../../../lib/marketing/templates";
import { TemplateScope } from "../../../generated/prisma/client";
import type { SendBulkEmailState } from "./email-sender-state";
import type { TemplateFormState } from "./template-state";

export async function sendBulkEmailAction(_prevState: SendBulkEmailState, formData: FormData): Promise<SendBulkEmailState> {
  const session = await requireAdmin();
  const companyId = session.user.companyId;

  const parsed = bulkEmailSchema.safeParse({
    subject: formData.get("subject"),
    language: formData.get("language"),
    message: formData.get("message"),
  });
  if (!parsed.success) {
    return { status: "error", errorMessage: parsed.error.issues[0]?.message ?? "Please check the form and try again." };
  }

  const { valid: recipients } = parseRecipients(String(formData.get("recipients") ?? ""));
  if (recipients.length === 0) {
    return { status: "error", errorMessage: "Add at least one valid recipient email." };
  }

  const company = await prisma.company.findUnique({
    where: { id: companyId },
    select: { subscriptionPlanCode: true, subscriptionStatus: true, trialEndsAt: true },
  });
  const trialActive = company ? isTrialActive(company) : false;
  const limit = trialActive ? TRIAL_EMAIL_DAILY_LIMIT : getEmailDailyLimitForPlan(company?.subscriptionPlanCode ?? "FREE");
  const usage = await getEmailUsageToday(companyId, limit);

  if (usage.limit !== null && usage.count + recipients.length > usage.limit) {
    return { status: "error", errorMessage: "Daily email limit reached. Upgrade your plan to send more emails." };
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
  const html = wrapEmailBody(`<p>${message.replace(/\n/g, "<br />")}</p>`);

  let result: { sent: number; failed: number };
  try {
    result = await sendBulkEmail({ companyId, userId: session.user.id, subject, recipients, html, templateId });
  } catch (err) {
    console.error("[marketing] Bulk email send failed:", err);
    return { status: "error", errorMessage: "Some emails could not be sent. Check the email history." };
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
    return { status: "error", errorMessage: "Some emails could not be sent. Check the email history." };
  }

  return { status: "success", sent: result.sent, failed: result.failed };
}

export interface GenerateEmailDraftResult {
  ok: boolean;
  message: string;
}

// Wires the "Generate with AI" button to the placeholder service in
// lib/marketing/ai-email-generator.ts. The placeholder always throws today — this action just
// keeps the request/response plumbing (auth check, error translation) in place so swapping in
// a real model call later doesn't touch the client component at all.
export async function generateEmailDraftAction(subject: string, language: EmailSenderLanguage): Promise<GenerateEmailDraftResult> {
  await requireAdmin();
  try {
    const draft = await generateEmailWithAI({ subject, language });
    return { ok: true, message: draft };
  } catch (err) {
    console.error("[marketing] AI email generation failed:", err);
    return { ok: false, message: "AI generation is coming soon. Please write your message manually for now." };
  }
}

// SUPER_ADMIN's new templates join the shared PLATFORM set (become new built-ins for every
// company's next auto-copy); everyone else's join their own company's COMPANY set only.
export async function createTemplateAction(_prevState: TemplateFormState, formData: FormData): Promise<TemplateFormState> {
  const session = await requireAdmin();

  const parsed = createTemplateSchema.safeParse({
    name: formData.get("name"),
    subject: formData.get("subject"),
    message: formData.get("message"),
    language: formData.get("language"),
    category: formData.get("category"),
  });
  if (!parsed.success) {
    return { status: "error", errorMessage: parsed.error.issues[0]?.message ?? "Please check the form and try again." };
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
  const session = await requireAdmin();

  const parsed = updateTemplateSchema.safeParse({
    id: formData.get("id"),
    name: formData.get("name"),
    subject: formData.get("subject"),
    message: formData.get("message"),
    language: formData.get("language"),
    category: formData.get("category"),
  });
  if (!parsed.success) {
    return { status: "error", errorMessage: parsed.error.issues[0]?.message ?? "Please check the form and try again." };
  }

  const { id, ...fields } = parsed.data;
  const result = await prisma.emailTemplate.updateMany({
    where: templateOwnershipWhere({ role: session.user.role, companyId: session.user.companyId }, id),
    data: { ...fields, updatedById: session.user.id },
  });
  if (result.count === 0) {
    return { status: "error", errorMessage: "Template not found." };
  }

  revalidatePath("/dashboard/marketing");
  return { status: "success", templateId: id };
}

export async function deleteTemplateAction(formData: FormData): Promise<void> {
  const session = await requireAdmin();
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
  const session = await requireAdmin();
  const logId = String(formData.get("logId") ?? "");
  if (!logId) return;

  await prisma.emailLog.deleteMany({
    where: { id: logId, companyId: session.user.companyId },
  });
  revalidatePath("/dashboard/marketing");
}

export async function duplicateTemplateAction(formData: FormData): Promise<void> {
  const session = await requireAdmin();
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
  const session = await requireAdmin();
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
  const session = await requireAdmin();

  const parsed = saveAsTemplateSchema.safeParse({
    name: formData.get("name"),
    category: formData.get("category"),
    language: formData.get("language"),
    subject: formData.get("subject"),
    message: formData.get("message"),
  });
  if (!parsed.success) {
    return { status: "error", errorMessage: parsed.error.issues[0]?.message ?? "Please check the form and try again." };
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
