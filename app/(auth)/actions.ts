"use server";

import { redirect } from "next/navigation";
import { AuthError } from "next-auth";
import { prisma } from "../../lib/prisma";
import { signIn } from "../../lib/auth/auth";
import { hashPassword, generateResetToken, hashResetToken } from "../../lib/auth/password";
import { sendPasswordResetEmail, sendWelcomeEmail } from "../../lib/notifications/send";
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "../../lib/validation/auth.schemas";
import { ActivityType } from "../../generated/prisma/client";

export type AuthErrorCode =
  | "VALIDATION_ERROR"
  | "EMAIL_TAKEN"
  | "INVALID_CREDENTIALS"
  | "INVALID_TOKEN"
  | "GENERIC_ERROR";

export interface AuthActionState {
  status: "idle" | "error" | "success";
  errorCode?: AuthErrorCode;
}

export const INITIAL_AUTH_ACTION_STATE: AuthActionState = { status: "idle" };

export async function registerAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    companyName: formData.get("companyName"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return { status: "error", errorCode: "VALIDATION_ERROR" };
  }

  const { name, email, companyName, password } = parsed.data;

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    return { status: "error", errorCode: "EMAIL_TAKEN" };
  }

  const passwordHash = await hashPassword(password);

  try {
    await prisma.$transaction(async (tx) => {
      const company = await tx.company.create({ data: { name: companyName } });
      const user = await tx.user.create({
        data: { name, email, passwordHash, role: "ADMIN", companyId: company.id },
      });
      await tx.activityLog.create({
        data: {
          companyId: company.id,
          userId: user.id,
          type: ActivityType.USER_REGISTERED,
          message: `${user.name} created the ${company.name} workspace.`,
        },
      });
    });
  } catch (err) {
    console.error("[auth] Failed to register user:", err);
    return { status: "error", errorCode: "GENERIC_ERROR" };
  }

  const welcomeResult = await sendWelcomeEmail(email, name);
  if (!welcomeResult.ok) {
    console.error("[auth] Failed to send welcome email:", welcomeResult.error);
  }

  try {
    await signIn("credentials", { email, password, redirect: false });
  } catch (err) {
    if (err instanceof AuthError) {
      return { status: "error", errorCode: "GENERIC_ERROR" };
    }
    throw err;
  }

  redirect("/dashboard");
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
