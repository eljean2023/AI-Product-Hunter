"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { AuthError } from "next-auth";
import { prisma } from "../../lib/prisma";
import { signIn } from "../../lib/auth/auth";
import { RateLimitedSignInError } from "../../lib/auth/credentials";
import { hashPassword, generateResetToken, hashResetToken } from "../../lib/auth/password";
import { sendPasswordResetEmail, sendWelcomeEmail } from "../../lib/notifications/send";
import { checkRateLimit, getClientIp } from "../../lib/rate-limit";
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "../../lib/validation/auth.schemas";
import { ActivityType } from "../../generated/prisma/client";
import { buildMarketAnalysis, calculateOpportunityScore, deriveConfidenceScore, deriveProductRecommendation } from "../../lib/products/scoring";
import { isValidTimeZone } from "../../lib/datetime/timezone";
import { addDays, getDefaultTrialDays } from "../../lib/subscriptions/trial";
import { emitPlatformEvent } from "../../lib/platform-events/emit";
import { resolveRequestCurrency } from "../../lib/currency/detectCurrency";
import type { AuthActionState } from "./auth-state";

const DAY_MS = 24 * 60 * 60 * 1000;

// Five sample products seeded for every new workspace so the dashboard shows real opportunity
// data from day one instead of an empty state. Each is flagged isDemo: true and gets purged
// automatically the moment the company's first real analysis lands (see
// lib/products/create-product.ts's purgeDemoProductsIfNeeded). Scores are derived from the same
// scoring pipeline real products go through, so the seeded data matches what a real search
// would produce for its inputs.
const DEMO_PRODUCT_SEEDS: Array<{
  name: string;
  category: string;
  supplierCost: number;
  sellingPrice: number;
  competitionLevel: "LOW" | "MEDIUM" | "HIGH";
  estimatedDemand: "LOW" | "MEDIUM" | "HIGH";
  daysAgo: number;
}> = [
  {
    name: "Yoga Mat Premium",
    category: "SportsOutdoors",
    supplierCost: 4,
    sellingPrice: 24.99,
    competitionLevel: "LOW",
    estimatedDemand: "HIGH",
    daysAgo: 9,
  },
  {
    name: "Wireless Earbuds Pro",
    category: "Electronics",
    supplierCost: 8.5,
    sellingPrice: 29.99,
    competitionLevel: "MEDIUM",
    estimatedDemand: "HIGH",
    daysAgo: 6,
  },
  {
    name: "Generic Phone Case",
    category: "Electronics",
    supplierCost: 1.5,
    sellingPrice: 6.99,
    competitionLevel: "HIGH",
    estimatedDemand: "MEDIUM",
    daysAgo: 12,
  },
  {
    name: "Kitchen Knife Set",
    category: "HomeGarden",
    supplierCost: 12,
    sellingPrice: 45,
    competitionLevel: "MEDIUM",
    estimatedDemand: "MEDIUM",
    daysAgo: 2,
  },
  {
    name: "LED Strip Lights",
    category: "HomeGarden",
    supplierCost: 3,
    sellingPrice: 15.99,
    competitionLevel: "HIGH",
    estimatedDemand: "HIGH",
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
      for (const seed of DEMO_PRODUCT_SEEDS) {
        const { score, signals } = calculateOpportunityScore({
          category: seed.category,
          supplierCost: seed.supplierCost,
          sellingPrice: seed.sellingPrice,
          competitionLevel: seed.competitionLevel,
          estimatedDemand: seed.estimatedDemand,
        });
        const productRecommendation = deriveProductRecommendation(score);
        const confidenceScore = deriveConfidenceScore(
          {
            category: seed.category,
            supplierCost: seed.supplierCost,
            sellingPrice: seed.sellingPrice,
            competitionLevel: seed.competitionLevel,
            estimatedDemand: seed.estimatedDemand,
          },
          signals,
        );
        const marketAnalysis = buildMarketAnalysis(seed.category, score, signals, confidenceScore);
        const marginPct = signals.marginPct !== null ? Math.round(signals.marginPct * 10000) / 100 : null;
        const createdAt = new Date(now - seed.daysAgo * DAY_MS);

        const demoProduct = await tx.product.create({
          data: {
            companyId: company.id,
            isDemo: true,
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
            createdById: user.id,
            createdAt,
          },
        });

        await tx.productAnalysis.create({
          data: { productId: demoProduct.id, score, reason: marketAnalysis, createdAt },
        });

        for (const hit of signals.hits) {
          await tx.marketSignal.create({
            data: { productId: demoProduct.id, category: hit.category, weight: hit.weight, detail: hit.detail, createdAt },
          });
        }

        await tx.activityLog.create({
          data: {
            companyId: company.id,
            productId: demoProduct.id,
            type: ActivityType.PRODUCT_CREATED,
            message: `Product "${demoProduct.name}" was analyzed (score ${score}).`,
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

  redirect("/dashboard/products");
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
