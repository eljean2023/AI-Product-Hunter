"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "../../../../lib/auth/session";
import { prisma } from "../../../../lib/prisma";
import { isTrialActive } from "../../../../lib/subscriptions/trial";
import { getEmailDailyLimitForPlan, TRIAL_EMAIL_DAILY_LIMIT } from "../../../../lib/subscriptions/email-limits";
import { getEmailUsageToday, sendBulkEmail } from "../../../../lib/marketing/send-bulk-email";
import { bulkEmailSchema, parseRecipients, type EmailSenderLanguage } from "../../../../lib/marketing/email-sender.schemas";
import { generateEmailWithAI } from "../../../../lib/marketing/ai-email-generator";
import type { SendBulkEmailState } from "./email-sender-state";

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

  const { subject, message } = parsed.data;
  const html = `<p>${message.replace(/\n/g, "<br />")}</p>`;

  let result: { sent: number; failed: number };
  try {
    result = await sendBulkEmail({ companyId, userId: session.user.id, subject, recipients, html });
  } catch (err) {
    console.error("[marketing] Bulk email send failed:", err);
    return { status: "error", errorMessage: "Some emails could not be sent. Check the email history." };
  }

  revalidatePath("/dashboard/marketing/email-sender");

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
