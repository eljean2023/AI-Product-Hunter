"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { AuthError } from "next-auth";
import { prisma } from "../../lib/prisma";
import { signIn } from "../../lib/auth/auth";
import { RateLimitedSignInError } from "../../lib/auth/credentials";
import { hashPassword, generateResetToken, hashResetToken } from "../../lib/auth/password";
import { sendPasswordResetEmail, sendWelcomeEmail } from "../../lib/notifications/send";
import { checkRateLimit, getClientIp } from "../../lib/leads/rate-limit";
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "../../lib/validation/auth.schemas";
import { ActivityType } from "../../generated/prisma/client";
import { buildIntentAnalysis, calculateLeadScore, deriveAiAnalysis, deriveLeadStatus } from "../../lib/leads/scoring";
import { getNextAvailableHourInTimeZone, isValidTimeZone } from "../../lib/datetime/timezone";
import { addDays, getDefaultTrialDays } from "../../lib/subscriptions/trial";
import { emitPlatformEvent } from "../../lib/platform-events/emit";
import { resolveRequestCurrency } from "../../lib/currency/detectCurrency";
import type { AuthActionState } from "./auth-state";

const DAY_MS = 24 * 60 * 60 * 1000;

// Five sample leads seeded for every new workspace so the dashboard shows an active
// pipeline from day one instead of an empty state. Each is flagged isDemo: true and gets
// purged automatically the moment the company's first live lead arrives (see
// app/api/v1/sales/assistant/route.ts). Scores/status are derived from the same scoring
// pipeline real leads go through, so the seeded data matches what a real lead would look
// like for its niche and message.
const DEMO_LEAD_SEEDS: Array<{
  name: string;
  email: string;
  phone: string;
  nicho: string;
  companyName: string;
  message: string;
  daysAgo: number;
}> = [
  {
    name: "Morgan Ellis",
    email: "morgan.ellis@example.com",
    phone: "+15550101001",
    nicho: "Clinica",
    companyName: "Example Wellness Clinic",
    message: "Looking for a way to manage patient inquiries from our website.",
    daysAgo: 9,
  },
  {
    name: "Taylor Brooks",
    email: "taylor.brooks@example.com",
    phone: "+15550101002",
    nicho: "BienesRaices",
    companyName: "Example Realty Group",
    message: "We're interested in a demo for our listing inquiries.",
    daysAgo: 6,
  },
  {
    name: "Jordan Lee",
    email: "jordan.lee@example.com",
    phone: "+15550101003",
    nicho: "Seguros",
    companyName: "Example Insurance Co.",
    message: "Just browsing options for lead automation right now.",
    daysAgo: 12,
  },
  {
    name: "Casey Ramirez",
    email: "casey.ramirez@example.com",
    phone: "+15550101004",
    nicho: "Abogados",
    companyName: "Example Law Partners",
    message: "This is urgent — we're ready to buy and need this set up today.",
    daysAgo: 2,
  },
  {
    name: "Riley Chen",
    email: "riley.chen@example.com",
    phone: "+15550101005",
    nicho: "Autos",
    companyName: "Example Auto Group",
    message: "Can you send a quote for the dealership plan?",
    daysAgo: 4,
  },
];

export async function registerAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const ip = getClientIp(await headers());
  const rateLimit = checkRateLimit(`register:${ip}`);
  if (!rateLimit.allowed) {
    return { status: "error", errorCode: "RATE_LIMITED" };
  }

  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    companyName: formData.get("companyName"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? "form");
      (fieldErrors[field] ??= []).push(issue.message);
    }
    return {
      status: "error",
      errorCode: "VALIDATION_ERROR",
      fieldErrors,
      values: {
        name: String(formData.get("name") ?? ""),
        email: String(formData.get("email") ?? ""),
        companyName: String(formData.get("companyName") ?? ""),
      },
    };
  }

  const { name, email, companyName, password } = parsed.data;
  const requestedPlan = String(formData.get("plan") ?? "");
  const validPlan = ["STARTER", "PROFESSIONAL"].includes(requestedPlan) ? requestedPlan : null;
  // Carries the currency the visitor was quoted on the landing/register pages through to the
  // billing page (see redirect below), so it survives to the "Choose Plan" link there instead
  // of being re-detected (and potentially landing on a different currency) from scratch.
  const currency = await resolveRequestCurrency(String(formData.get("currency") ?? ""));
  // Browser-detected via Intl.DateTimeFormat().resolvedOptions().timeZone (see the hidden
  // field in register-form.tsx) — always correct since it's read client-side, unlike anything
  // the server could infer. Falls back to UTC for a bogus/spoofed/missing value rather than
  // persisting garbage; editable later in Settings if the detected zone is wrong.
  const requestedTimezone = String(formData.get("timezone") ?? "");
  const timezone = isValidTimeZone(requestedTimezone) ? requestedTimezone : "UTC";

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    return { status: "error", errorCode: "EMAIL_TAKEN" };
  }

  const passwordHash = await hashPassword(password);
  const trialEndsAt = addDays(new Date(), await getDefaultTrialDays());

  let registeredCompany: { id: string; name: string } | undefined;

  try {
    await prisma.$transaction(async (tx) => {
      const company = await tx.company.create({ data: { name: companyName, trialEndsAt, timezone } });
      registeredCompany = company;
      const user = await tx.user.create({
        data: { name, email, passwordHash, role: "DEMO", companyId: company.id },
      });
      await tx.activityLog.create({
        data: {
          companyId: company.id,
          userId: user.id,
          type: ActivityType.USER_REGISTERED,
          message: `${user.name} created the ${company.name} workspace.`,
          metadata: validPlan ? { requestedPlan: validPlan } : undefined,
        },
      });

      const now = Date.now();
      for (const seed of DEMO_LEAD_SEEDS) {
        const { score, matchedKeywords } = calculateLeadScore(seed.nicho, seed.message);
        const status = deriveLeadStatus(score);
        const { clientIntent, recommendedAction, confidenceScore } = deriveAiAnalysis(status, matchedKeywords);
        const intentAnalysis = buildIntentAnalysis(seed.nicho, score, matchedKeywords);
        const createdAt = new Date(now - seed.daysAgo * DAY_MS);
        const scheduledDate = status === "CITA_AGENDADA" ? getNextAvailableHourInTimeZone(createdAt, timezone) : null;

        const demoLead = await tx.lead.create({
          data: {
            companyId: company.id,
            isDemo: true,
            name: seed.name,
            email: seed.email,
            phone: seed.phone,
            nicho: seed.nicho,
            companyName: seed.companyName,
            message: seed.message,
            leadScore: score,
            intentAnalysis,
            clientIntent,
            recommendedAction,
            confidenceScore,
            status,
            scheduledDate,
            createdAt,
          },
        });

        await tx.leadScore.create({
          data: { leadId: demoLead.id, score, status, reason: intentAnalysis, createdAt },
        });

        await tx.activityLog.create({
          data: {
            companyId: company.id,
            leadId: demoLead.id,
            type: ActivityType.LEAD_CREATED,
            message: `Lead "${demoLead.name}" submitted the public intake form.`,
            createdAt,
          },
        });
      }
    });
  } catch (err) {
    console.error("[auth] Failed to register user:", err);
    return { status: "error", errorCode: "GENERIC_ERROR" };
  }

  // Emitted after the transaction has committed — never from inside it — so a rolled-back
  // registration can never have already recorded/pushed a platform event for it.
  if (registeredCompany) {
    await emitPlatformEvent({
      type: "COMPANY_REGISTERED",
      companyId: registeredCompany.id,
      metadata: { companyName: registeredCompany.name },
    });
    await emitPlatformEvent({
      type: "USER_REGISTERED",
      companyId: registeredCompany.id,
      metadata: { email },
    });
    await emitPlatformEvent({
      type: "TRIAL_STARTED",
      companyId: registeredCompany.id,
      metadata: { companyName: registeredCompany.name },
    });
  }

  const welcomeResult = await sendWelcomeEmail(email, name);
  if (!welcomeResult.ok) {
    console.error("[auth] Failed to send welcome email:", welcomeResult.error);
  }

  try {
    await signIn("credentials", { email, password, redirect: false });
  } catch (err) {
    if (err instanceof RateLimitedSignInError) {
      return { status: "error", errorCode: "RATE_LIMITED" };
    }
    if (err instanceof AuthError) {
      return { status: "error", errorCode: "GENERIC_ERROR" };
    }
    throw err;
  }

  redirect(`/dashboard/billing?currency=${currency}`);
}

export async function loginAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { status: "error", errorCode: "VALIDATION_ERROR" };
  }

  try {
    await signIn("credentials", { ...parsed.data, redirect: false });
  } catch (err) {
    // Rate limiting itself lives in authorize() (lib/auth/auth.ts) so it also covers a
    // direct POST to /api/auth/callback/credentials, not just this action — checked first
    // since RateLimitedSignInError is a subclass of AuthError.
    if (err instanceof RateLimitedSignInError) {
      return { status: "error", errorCode: "RATE_LIMITED" };
    }
    if (err instanceof AuthError) {
      return { status: "error", errorCode: "INVALID_CREDENTIALS" };
    }
    throw err;
  }

  redirect("/dashboard");
}

export async function requestPasswordResetAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const ip = getClientIp(await headers());
  const rateLimit = checkRateLimit(`forgot-password:${ip}`);
  if (!rateLimit.allowed) {
    return { status: "error", errorCode: "RATE_LIMITED" };
  }

  const parsed = forgotPasswordSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) {
    return { status: "error", errorCode: "VALIDATION_ERROR" };
  }

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (user) {
    const { token, tokenHash, expiresAt } = generateResetToken();
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordResetTokenHash: tokenHash, passwordResetExpiresAt: expiresAt },
    });

    const resetUrl = `${process.env.NEXTAUTH_URL ?? "http://localhost:3000"}/reset-password?token=${token}`;
    const result = await sendPasswordResetEmail(user.email, resetUrl);
    if (!result.ok) {
      console.error("[auth] Failed to send password reset email:", result.error);
    }
  }

  // Always report success, whether or not the email exists, to avoid user enumeration.
  return { status: "success" };
}

export async function resetPasswordAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = resetPasswordSchema.safeParse({
    token: formData.get("token"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return { status: "error", errorCode: "VALIDATION_ERROR" };
  }

  const tokenHash = hashResetToken(parsed.data.token);
  const user = await prisma.user.findFirst({
    where: {
      passwordResetTokenHash: tokenHash,
      passwordResetExpiresAt: { gt: new Date() },
    },
  });

  if (!user) {
    return { status: "error", errorCode: "INVALID_TOKEN" };
  }

  const passwordHash = await hashPassword(parsed.data.password);
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash, passwordResetTokenHash: null, passwordResetExpiresAt: null },
  });

  return { status: "success" };
}
