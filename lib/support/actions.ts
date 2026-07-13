"use server";

import { requireSession } from "../auth/session";
import { prisma } from "../prisma";
import { submitSupportRequestSchema } from "./support.schemas";
import { sendSupportRequestConfirmation, sendSupportRequestNotification } from "../notifications/send";
import type { SupportRequestState } from "./support-request-state";

export async function submitSupportRequestAction(
  _prevState: SupportRequestState,
  formData: FormData,
): Promise<SupportRequestState> {
  const session = await requireSession();

  const parsed = submitSupportRequestSchema.safeParse({
    subject: formData.get("subject"),
    message: formData.get("message"),
  });
  if (!parsed.success) {
    return { status: "error", errorMessage: parsed.error.issues[0]?.message ?? "Invalid input." };
  }
  const { subject, message } = parsed.data;

  const company = await prisma.company.findUnique({ where: { id: session.user.companyId }, select: { name: true } });

  // The internal notification reaching SUPPORT_EMAIL is the critical path — the confirmation
  // back to the customer is a nice-to-have that shouldn't block a "success" response on its own.
  const [notifyResult] = await Promise.all([
    sendSupportRequestNotification(session.user.name, session.user.email, company?.name ?? "—", subject, message),
    sendSupportRequestConfirmation(session.user.email, session.user.name, subject, message),
  ]);

  if (!notifyResult.ok) {
    return { status: "error", errorMessage: "We couldn't send your request. Please try again in a moment." };
  }

  return { status: "success" };
}
